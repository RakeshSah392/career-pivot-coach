import React, { useEffect, useState, useCallback } from "react";
import { CreditCard, CheckCircle2, Sparkles, ShieldCheck, Download } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { paymentApi } from "../api/client.js";
import { Card, Button, Badge, Alert } from "../components/UI.jsx";

const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

const PLANS = [
  {
    id: "pro_monthly",
    name: "Pro Monthly",
    priceLabel: "₹199 / month",
    features: [
      "Unlimited AI Mock Interviews",
      "5-Dimension Hire Rubric Reports",
      "Priority AI Grading",
    ],
  },
  {
    id: "pro_lifetime",
    name: "Pro Lifetime",
    priceLabel: "₹499 one-time",
    features: [
      "Everything in Pro Monthly",
      "Lifetime Access & Updates",
      "Full Billing Receipt History",
    ],
  },
];

export const PricingPage = () => {
  const { user, candidate } = useAuth();
  const email = user?.email || candidate?.email || "";

  const [isPro, setIsPro] = useState(false);
  const [orders, setOrders] = useState([]);
  const [loadingPlan, setLoadingPlan] = useState(null);
  const [statusMsg, setStatusMsg] = useState(null);

  const fetchHistory = useCallback(async () => {
    if (!email) return;
    try {
      const res = await paymentApi.getHistory(email);
      setIsPro(Boolean(res?.data?.isPro));
      setOrders(res?.data?.orders || []);
    } catch {
      // ignore initial load error
    }
  }, [email]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const handleCheckout = async (planId) => {
    setStatusMsg(null);
    setLoadingPlan(planId);

    try {
      const loaded = await loadRazorpayScript();
      if (!loaded) {
        setStatusMsg({
          type: "error",
          text: "Failed to load Razorpay Checkout SDK.",
        });
        return;
      }

      // Step 1: Create Order on Backend
      const orderRes = await paymentApi.createOrder(email, planId);
      const { orderId, amount, currency, planName } = orderRes.data;

      // Step 2: Open Razorpay Checkout Modal
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount,
        currency,
        name: "Career Pivot Coach",
        description: planName,
        order_id: orderId,
        prefill: {
          name: candidate?.fullName || user?.displayName || "Candidate",
          email,
        },
        theme: { color: "#4f46e5" },
        handler: async (response) => {
          // Step 3: Verify HMAC-SHA256 Signature on Backend
          try {
            await paymentApi.verifyPayment(email, response);
            setStatusMsg({
              type: "success",
              text: "Payment verified! Your Pro plan is now active.",
            });
            await fetchHistory();
          } catch (err) {
            setStatusMsg({
              type: "error",
              text: err.message || "Payment verification failed.",
            });
          }
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", async (resp) => {
        try {
          await paymentApi.markFailed(email, orderId);
          await fetchHistory();
        } catch {
          // ignore
        }
        setStatusMsg({
          type: "error",
          text: resp?.error?.description || "Payment failed or was cancelled.",
        });
      });
      rzp.open();
    } catch (err) {
      setStatusMsg({
        type: "error",
        text: err.message || "Unable to start checkout.",
      });
    } finally {
      setLoadingPlan(null);
    }
  };
  // handle download slip

  const handleDownloadSlip = (order) => {
    const isPaid = order.status === "paid";
    const amountInr = (order.amountInPaise / 100).toFixed(2);
    const dateStr = new Date(
      order.paidAt || order.updatedAt || order.createdAt,
    ).toLocaleString();
    const planLabel =
      order.planId === "pro_lifetime" ? "Pro Lifetime" : "Pro Monthly";

    const slipHtml = `
      <!doctype html>
      <html>
        <head>
          <title>Payment Slip - ${order.razorpayOrderId}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 32px; color: #0f172a; max-width: 640px; margin: auto; }
            .box { border: 1px solid #cbd5e1; border-radius: 12px; padding: 24px; }
            .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #e2e8f0; padding-bottom: 16px; margin-bottom: 16px; }
            .badge { padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: bold; color: #fff; background: ${isPaid ? "#10b981" : "#ef4444"}; }
            .row { display: flex; justify-content: space-between; padding: 8px 0; font-size: 14px; border-bottom: 1px dashed #e2e8f0; }
            .total { font-size: 18px; font-weight: bold; padding-top: 12px; }
            .note { margin-top: 20px; font-size: 12px; color: #64748b; }
          </style>
        </head>
        <body>
          <div class="box">
            <div class="header">
              <div>
                <h2 style="margin:0;">Career Pivot Coach</h2>
                <p style="margin:4px 0 0;font-size:12px;color:#64748b;">Official Payment Receipt / Slip</p>
              </div>
              <span class="badge">${isPaid ? "PAID" : "PAYMENT FAILED"}</span>
            </div>
            <div class="row"><span>Candidate</span><strong>${candidate?.fullName || "Candidate"} (${order.candidateEmail})</strong></div>
            <div class="row"><span>Plan</span><strong>${planLabel}</strong></div>
            <div class="row"><span>Razorpay Order ID</span><span>${order.razorpayOrderId}</span></div>
            <div class="row"><span>Razorpay Payment ID</span><span>${order.razorpayPaymentId || "N/A"}</span></div>
            <div class="row"><span>Date & Time</span><span>${dateStr}</span></div>
            <div class="row total"><span>Total Amount</span><span>INR ₹${amountInr}</span></div>
            <p class="note">${
              isPaid
                ? "Thank you! Your payment was verified via Razorpay HMAC-SHA256 signature."
                : "This transaction was not completed. No amount was captured."
            }</p>
          </div>
          <script>window.onload = () => window.print();</script>
        </body>
      </html>
    `;

    const win = window.open("", "_blank", "width=720,height=650");
    if (win) {
      win.document.write(slipHtml);
      win.document.close();
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-4 space-y-6 animate-fade-in-up">
      <div className="flex items-center justify-between pb-4 border-b border-slate-200/75 dark:border-white/[0.08]">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <CreditCard className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            <span className="liquid-gradient-text">Upgrade to Pro</span> (Razorpay)
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Secure checkout powered by Razorpay with backend HMAC-SHA256
            verification.
          </p>
        </div>
        {isPro && <Badge variant="success">Pro Active</Badge>}
      </div>

      {statusMsg && (
        <Alert variant={statusMsg.type === "success" ? "success" : "error"}>
          {statusMsg.text}
        </Alert>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {PLANS.map((plan) => (
          <Card key={plan.id} hover className="flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  {plan.name}
                </h2>
                <Sparkles className="w-4 h-4 text-indigo-500" />
              </div>
              <p className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400 mb-4">
                {plan.priceLabel}
              </p>
              <ul className="space-y-2 mb-6 text-xs text-slate-700 dark:text-slate-300">
                {plan.features.map((feat) => (
                  <li key={feat} className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Button
              variant="primary"
              className="w-full"
              isLoading={loadingPlan === plan.id}
              onClick={() => handleCheckout(plan.id)}
            >
              Pay with Razorpay
            </Button>
          </Card>
        ))}
      </div>

      {orders.length > 0 && (
        <Card>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            Payment History
          </h3>
          <div className="space-y-2 text-xs">
            {orders.map((o) => (
              <div
                key={o._id}
                className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
              >
                <div>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {o.planId}
                  </span>
                  <span className="ml-2 text-slate-500">
                    Order: {o.razorpayOrderId}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-bold">
                    ₹{(o.amountInPaise / 100).toFixed(0)}
                  </span>
                  <Badge
                    variant={
                      o.status === "paid"
                        ? "success"
                        : o.status === "failed"
                          ? "danger"
                          : "warning"
                    }
                  >
                    {o.status}
                  </Badge>

                  {(o.status === "paid" || o.status === "failed") && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDownloadSlip(o)}
                      title="Print or Save as PDF"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Slip
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
};
