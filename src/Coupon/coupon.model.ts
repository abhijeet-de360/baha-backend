import mongoose, { Document, Schema } from "mongoose";

export interface ICoupon extends Document {
  code: string;
  discountType: "percentage" | "fixed" | "free-shipping";
  discountValue: number;
  minOrderSpend: number;
  maxCapDiscount?: number;
  totalUsageLimit?: number;
  limitPerCustomer: number;
  customerType: "all" | "new" | "old";
  startDate: Date;
  endDate: Date;
  status: "active" | "inactive" | "deleted";
  description?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const CouponSchema = new Schema<ICoupon>(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },
    discountType: {
      type: String,
      enum: ["percentage", "fixed", "free-shipping"],
      required: true,
      default: "percentage",
    },
    discountValue: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    minOrderSpend: {
      type: Number,
      default: 0,
      min: 0,
    },
    maxCapDiscount: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalUsageLimit: {
      type: Number,
      default: 0,
      min: 0,
    },
    limitPerCustomer: {
      type: Number,
      default: 1,
      min: 1,
    },
    customerType: {
      type: String,
      enum: ["all", "new", "old"],
      default: "all",
    },
    startDate: {
      type: Date,
      required: true,
      default: Date.now,
    },
    endDate: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: ["active", "inactive", "deleted"],
      default: "active",
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { timestamps: true }
);

CouponSchema.pre("save", function () {
  if (this.status !== "deleted" && this.status !== "inactive") {
    if (this.endDate && new Date(this.endDate) < new Date()) {
      this.status = "inactive";
    }
  }
});

export const Coupon = mongoose.model<ICoupon>("Coupon", CouponSchema);