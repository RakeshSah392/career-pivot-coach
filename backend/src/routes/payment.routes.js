import { Router } from "express";
import crypto from "node:crypto";
import Razorpay from "razorpay";
import PaymentOrder from "../models/PaymentOrder.js";
import {
  authenticate,
  requireVerifiedEmail,
  requireOwnership,
} from "../middleware/auth.js";

const router = Router();

// Server-side source of truth for prices (NEVER trust a price sent from the browser!)
const PLAN_CATALOG = {
  pro_monthly: { name: "Career Pivot Pro (Monthly)", amountInPaise: 19900 },   // ₹199
  pro_lifetime: { name: "Career Pivot Pro (Lifetime)", amountInPaise: 49900 }, // ₹499
};

const getRazorpayClient = () => {
  const key_id = process.env.RAZORPAY_KEY_ID;
  const key_secret = process.env.RAZORPAY_KEY_SECRET;
  if (!key_id || !key_secret) {
    const err = new Error("Razorpay API keys are not configured on the server.");
    err.statusCode = 500;
    throw err;
  }
  return new Razorpay({ key_id, key_secret });
};

// 1. Create a Razorpay Order
router.post(
  "/:email/create-order",
  authenticate,
  requireVerifiedEmail,
  requireOwnership,
  async (req, res, next) => {
    try {
      const email = req.params.email.toLowerCase();
      const { planId } = req.body;
      const plan = PLAN_CATALOG[planId];

      if (!plan) {
        return res.status(400).json({ success: false, message: "Invalid planId." });
      }

      const razorpay = getRazorpayClient();
      const order = await razorpay.orders.create({
        amount: plan.amountInPaise,
        currency: "INR",
        receipt: `rcpt_${Date.now()}`,
        notes: { candidateEmail: email, planId },
      });

      await PaymentOrder.create({
        candidateEmail: email,
        planId,
        amountInPaise: plan.amountInPaise,
        currency: order.currency,
        razorpayOrderId: order.id,
        status: "created",
      });

      res.status(201).json({
        success: true,
        data: {
          orderId: order.id,
          amount: order.amount,
          currency: order.currency,
          planName: plan.name,
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

// 2. Verify Razorpay Payment Signature (HMAC-SHA256)
router.post(
  "/:email/verify",
  authenticate,
  requireVerifiedEmail,
  requireOwnership,
  async (req, res, next) => {
    try {
      const email = req.params.email.toLowerCase();
      const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

      if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
        return res.status(400).json({
          success: false,
          message: "Missing Razorpay payment verification fields.",
        });
      }

      // Compute expected HMAC-SHA256 signature using your private KEY_SECRET
      const body = `${razorpay_order_id}|${razorpay_payment_id}`;
      const expectedSignature = crypto
        .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
        .update(body)
        .digest("hex");

      const isValid =
        expectedSignature.length === razorpay_signature.length &&
        crypto.timingSafeEqual(
          Buffer.from(expectedSignature, "utf8"),
          Buffer.from(razorpay_signature, "utf8")
        );

      if (!isValid) {
        await PaymentOrder.findOneAndUpdate(
          { razorpayOrderId: razorpay_order_id, candidateEmail: email },
          { status: "failed" }
        );
        return res.status(400).json({
          success: false,
          message: "Invalid payment signature. Verification failed.",
        });
      }

      const updatedOrder = await PaymentOrder.findOneAndUpdate(
        { razorpayOrderId: razorpay_order_id, candidateEmail: email },
        {
          razorpayPaymentId: razorpay_payment_id,
          razorpaySignature: razorpay_signature,
          status: "paid",
          paidAt: new Date(),
        },
        { new: true }
      );

      res.json({
        success: true,
        message: "Payment verified successfully!",
        data: updatedOrder,
      });
    } catch (err) {
      next(err);
    }
  }
);

// 3. Get Candidate Payment History / Pro Status
router.get(
  "/:email/history",
  authenticate,
  requireVerifiedEmail,
  requireOwnership,
  async (req, res, next) => {
    try {
      const email = req.params.email.toLowerCase();
      const orders = await PaymentOrder.find({ candidateEmail: email })
        .sort({ createdAt: -1 })
        .limit(20);
      const isPro = orders.some((o) => o.status === "paid");

      res.json({ success: true, data: { isPro, orders } });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  "/:email/mark-failed",
  authenticate,
  requireVerifiedEmail,
  requireOwnership,
  async (req, res, next) => {
    try {
      const email = req.params.email.toLowerCase();
      const { razorpay_order_id } = req.body;
      if (!razorpay_order_id) {
        return res.status(400).json({ success: false, message: "Missing razorpay_order_id." });
      }
      await PaymentOrder.findOneAndUpdate(
        { razorpayOrderId: razorpay_order_id, candidateEmail: email, status: "created" },
        { status: "failed" }
      );
      res.json({ success: true });
    } catch (err) {
      next(err);
    }
  }
);


// 5. Razorpay Server-to-Server Webhook (payment.captured & payment.failed)
router.post("/webhook", async (req, res, next) => {
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
    const signature = req.headers["x-razorpay-signature"];

    if (!webhookSecret || !signature || !req.rawBody) {
      return res.status(400).json({ success: false, message: "Missing webhook signature or secret." });
    }

    const expectedSignature = crypto
      .createHmac("sha256", webhookSecret)
      .update(req.rawBody)
      .digest("hex");

    const isValid =
      expectedSignature.length === signature.length &&
      crypto.timingSafeEqual(
        Buffer.from(expectedSignature, "utf8"),
        Buffer.from(signature, "utf8")
      );

    if (!isValid) {
      return res.status(400).json({ success: false, message: "Invalid webhook signature." });
    }

    const event = req.body?.event;
    const paymentEntity = req.body?.payload?.payment?.entity;
    const orderId = paymentEntity?.order_id;
    const paymentId = paymentEntity?.id;

    if (orderId) {
      if (event === "payment.captured") {
        await PaymentOrder.findOneAndUpdate(
          { razorpayOrderId: orderId },
          { status: "paid", razorpayPaymentId: paymentId, paidAt: new Date() }
        );
      } else if (event === "payment.failed") {
        await PaymentOrder.findOneAndUpdate(
          { razorpayOrderId: orderId, status: "created" },
          { status: "failed", razorpayPaymentId: paymentId }
        );
      }
    }

    res.json({ status: "ok" });
  } catch (err) {
    next(err);
  }
});

export default router;