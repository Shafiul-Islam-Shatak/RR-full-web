import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const CouponSchema = new Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    type: { type: String, enum: ["percent", "fixed"], required: true },
    value: { type: Number, required: true, min: 0 },
    minOrder: { type: Number, default: 0 },
    /** Cap for percent coupons. 0 = no cap. */
    maxDiscount: { type: Number, default: 0 },
    /** 0 = unlimited. */
    usageLimit: { type: Number, default: 0 },
    used: { type: Number, default: 0 },
    expiresAt: { type: Date },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export type CouponDoc = InferSchemaType<typeof CouponSchema>;
export const Coupon: Model<CouponDoc> = models.Coupon || model<CouponDoc>("Coupon", CouponSchema);
