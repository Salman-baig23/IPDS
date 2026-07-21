import mongoose from "mongoose";

const WishlistSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    unique: true, 
  },
  products: [
    {
      productId: String, 
      title: String,
      price: Number,
      image: String,
      source: String,
      link: String,
      addedAt: {
        type: Date,
        default: Date.now,
      },
    },
  ],
});

export default mongoose.models.Wishlist || mongoose.model("Wishlist", WishlistSchema);