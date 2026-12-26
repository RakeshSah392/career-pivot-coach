import mongoose from "mongoose";

const PaymentOrderSchema = new mongoose.Schema(
  {
    candidateEmail: {
      type: String,
      required: true,
      lowercase: true,
      index: true,
    },
    planId: {
      type: String,
      enum: ["pro_monthly", "pro_lifetime"],
      required: true,
    },
    // Razorpay ALWAYS uses the smallest currency unit (paise for INR: ₹499 = 49900)
    amountInPaise: {
      type: Number,
      required: true,
      min: 100, // Minimum ₹1 (100 paise)
    },
    currency: {
      type: String,
      default: "INR",
    },
    razorpayOrderId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    razorpayPaymentId: {
      type: String,
      default: null,
    },
    razorpaySignature: {
      type: String,
      default: null,
    },
    status: {
      type: String,
      enum: ["created", "paid", "failed"],
      default: "created",
    },
    paidAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

export default mongoose.model("PaymentOrder", PaymentOrderSchema);