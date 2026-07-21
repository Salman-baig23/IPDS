import mongoose from "mongoose";

const UserEventSchema = new mongoose.Schema({
  userId: { 
      type: String, 
      required: true,
      index: true 
  },
  productId: { 
      type: String, 
      required: true 
  },
  actionType: { 
      type: String, 
      enum: ['view', 'wishlist', 'search', 'click'], 
      required: true 
  },
  timestamp: { 
      type: Date, 
      default: Date.now 
  }
});


export default mongoose.models.UserEvent || mongoose.model("UserEvent", UserEventSchema);