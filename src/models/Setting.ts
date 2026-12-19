import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

/** Single document holding store-wide settings, editable from Admin → Settings. */
const SettingSchema = new Schema(
  {
    key: { type: String, default: "store", unique: true },
    storeName: { type: String, default: "Ruper Rahossho" },
    tagline: { type: String, default: "রূপের রহস্য — Authentic skincare & cosmetics" },
    phone: { type: String, default: "" },
    whatsapp: { type: String, default: "" },
    email: { type: String, default: "" },
    address: { type: String, default: "Dhaka, Bangladesh" },
    facebookUrl: { type: String, default: "https://www.facebook.com/RuperRahossho" },
    instagramUrl: { type: String, default: "" },
    announcement: { type: String, default: "Cash on delivery all over Bangladesh · 100% authentic products" },
    deliveryDhaka: { type: Number, default: 70 },
    deliveryOutside: { type: Number, default: 130 },
    /** Order subtotal at or above this gets free delivery. 0 = off. */
    freeDeliveryMin: { type: Number, default: 0 },
    codEnabled: { type: Boolean, default: true },
    bkashEnabled: { type: Boolean, default: true },
    bkashNumber: { type: String, default: "" },
    nagadEnabled: { type: Boolean, default: true },
    nagadNumber: { type: String, default: "" },
  },
  { timestamps: true }
);

export type SettingDoc = InferSchemaType<typeof SettingSchema>;
export const Setting: Model<SettingDoc> = models.Setting || model<SettingDoc>("Setting", SettingSchema);
