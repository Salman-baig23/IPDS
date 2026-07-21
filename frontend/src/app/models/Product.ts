
import mongoose, { Schema, models } from "mongoose";

const productSchema = new Schema(
  {
    name: { type: String, required: true },
    price: { type: String },
    imageUrl: { type: String },
    link: { type: String, unique: true }, 
    vendor: { type: String },
    category: { type: String, index: true }, 
    avgRating: { type: Number },
    page: { type: Number, default: 1 }
  },
  { timestamps: true, strict: false }
);

const Product = models.Product || mongoose.model("Product", productSchema);
export default Product;