import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { freshModelInDev } from "./define";
import { DELIVERY_AREAS, ORDER_STATUSES, PAYMENT_METHODS, PAYMENT_STATUSES } from "@/lib/constants";

const OrderItemSchema = new Schema(
  {
    product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    name: { type: String, required: true },
    slug: { type: String, required: true },
    image: String,
    size: String,
    variantId: { type: Schema.Types.ObjectId }, // set when the product has variants
    variant: String, // e.g. "M / Blue" — kept as text so old orders stay readable
    price: { type: Number, required: true },
    qty: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const OrderSchema = new Schema(
  {
    orderNo: { type: String, required: true, unique: true },
    customer: {
      name: { type: String, required: true, trim: true },
      phone: { type: String, required: true, index: true },
      email: { type: String, trim: true },
      address: { type: String, required: true, trim: true },
      area: { type: String, enum: DELIVERY_AREAS, required: true },
      note: { type: String, trim: true },
    },
    items: { type: [OrderItemSchema], required: true },
    subtotal: { type: Number, required: true },
    deliveryCharge: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    couponCode: String,
    total: { type: Number, required: true },
    payment: {
      method: { type: String, enum: PAYMENT_METHODS, required: true },
      status: { type: String, enum: PAYMENT_STATUSES, default: "unpaid" },
      trxId: { type: String, trim: true },
      senderNumber: { type: String, trim: true },
    },
    status: { type: String, enum: ORDER_STATUSES, default: "pending", index: true },
    history: [
      {
        _id: false,
        status: { type: String, enum: ORDER_STATUSES },
        note: String,
        at: { type: Date, default: Date.now },
      },
    ],
    adminNote: String,
    stockRestored: { type: Boolean, default: false },
  },
  { timestamps: true }
);

OrderSchema.index({ createdAt: -1 });

export type OrderDoc = InferSchemaType<typeof OrderSchema>;
freshModelInDev("Order");
export const Order: Model<OrderDoc> = models.Order || model<OrderDoc>("Order", OrderSchema);
