import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { freshModelInDev } from "./define";

const CategorySchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    nameBn: { type: String, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    image: { type: String },
    description: { type: String },
    sortOrder: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export type CategoryDoc = InferSchemaType<typeof CategorySchema>;
freshModelInDev("Category");
export const Category: Model<CategoryDoc> = models.Category || model<CategoryDoc>("Category", CategorySchema);
