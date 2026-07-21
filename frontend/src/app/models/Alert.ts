import mongoose, { Schema, models } from "mongoose";

const alertSchema = new Schema(
  {
    name: { type: String, required: true },
    link: { type: String, required: true, unique: true }, 
    targetPrice: { type: Number, required: true }, 
    currentPrice: { type: Number, default: 0 }, 
    imageUrl: { type: String },
    status: { type: String, default: "active" } 
  },
  { timestamps: true }
);

const Alert = models.Alert || mongoose.model("Alert", alertSchema);
export default Alert;