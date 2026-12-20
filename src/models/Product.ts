import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { freshModelInDev } from "./define";

// Optional variants, e.g. options [{ name: "Size", values: ["S","M"] }, { name: "Color", values: ["Blue","Pink"] }]
// and one variant per combination. When variants exist, the product's own price/comparePrice/stock
// are kept in sync as summaries (lowest price, total stock) so listing, sorting and "sold out" still work.
const OptionSchema = new Schema(
  { name: { type: String, required: true, trim: true }, values: { type: [String], default: [] } },
  { _id: false }
);
const VariantSchema = new Schema({
  options: { type: [String], default: [] }, // one value per option, same order as product.options
  price: { type: Number, required: true, min: 0 },
  comparePrice: { type: Number, min: 0 },
  stock: { type: Number, default: 0, min: 0 },
  sku: { type: String, trim: true },
  image: { type: String },
});

const ProductSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    nameBn: { type: String, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    category: { type: Schema.Types.ObjectId, ref: "Category", index: true },
    brand: { type: String, trim: true },
    size: { type: String, trim: true },
    sku: { type: String, trim: true },
    price: { type: Number, required: true, min: 0 },
    comparePrice: { type: Number, min: 0 },
    stock: { type: Number, default: 0, min: 0 },
    images: { type: [String], default: [] },
    options: { type: [OptionSchema], default: [] },
    variants: { type: [VariantSchema], default: [] },
    shortDescription: { type: String },
    description: { type: String },
    howToUse: { type: String },
    ingredients: { type: String },
    videoUrl: { type: String }, // YouTube link shown on the product page
    skinTypes: { type: [String], default: [] },
    tags: { type: [String], default: [] },
    featured: { type: Boolean, default: false, index: true },
    active: { type: Boolean, default: true, index: true },
    sold: { type: Number, default: 0 },
  },
  { timestamps: true }
);

ProductSchema.index({ name: "text", brand: "text", tags: "text", nameBn: "text" });

export type ProductDoc = InferSchemaType<typeof ProductSchema>;
freshModelInDev("Product");
export const Product: Model<ProductDoc> = models.Product || model<ProductDoc>("Product", ProductSchema);
