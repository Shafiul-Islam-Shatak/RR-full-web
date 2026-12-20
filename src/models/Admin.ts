import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { freshModelInDev } from "./define";

const AdminSchema = new Schema(
  {
    name: { type: String, default: "Admin" },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
  },
  { timestamps: true }
);

export type AdminDoc = InferSchemaType<typeof AdminSchema>;
freshModelInDev("Admin");
export const Admin: Model<AdminDoc> = models.Admin || model<AdminDoc>("Admin", AdminSchema);
