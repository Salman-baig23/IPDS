import mongoose from 'mongoose';

const CartSchema = new mongoose.Schema({
  userId: { type: String, required: true, unique: true }, 
  items: [
    {
      id: { type: String, required: true },
      name: { type: String, required: true },
      price: { type: Number, required: true },
      image: { type: String, required: true },
      source: { type: String }, 
      link: { type: String, default: "" },
      quantity: { type: Number, required: true, default: 1 },
    }
  ],
}, { timestamps: true });

export default mongoose.models.Cart || mongoose.model('Cart', CartSchema);