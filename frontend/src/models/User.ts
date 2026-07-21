import mongoose from "mongoose";

const UserSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: [true, "First name is required"],
    trim: true,
  },
  lastName: {
    type: String,
    required: [true, "Last name is required"],
    trim: true,
  },
  gender: {
    type: String,
    enum: ["male", "female", "other", "Not Specified"], 
    default: "Not Specified"
  },
  email: {
    type: String,
    required: [true, "Email is required"],
    unique: true,
    lowercase: true,
    trim: true,
    match: [
      /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
      "Please provide a valid email address",
    ],
  },
  password: {
    type: String,
    required: function(): boolean {
      // @ts-ignore
      return this.provider === 'credentials';
    },
    select: false,
  },
  role: {
    type: String,
    default: "user",
    enum: ["user", "admin", "primary_admin"],
  },
  provider: {
    type: String,
    default: "credentials",
  },
  image: {
    type: String, 
  },


  searchHistory: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product"
    }
  ],
  searchedQueries: [
    {
      query: { type: String, trim: true },
      timestamp: { type: Date, default: Date.now }
    }
  ],

 
  wishlist: [
    {
      productId: { type: String },
      title: { type: String },
      price: { type: Number },
      image: { type: String },
      source: { type: String },
      link: { type: String },
      addedAt: { type: Date, default: Date.now }
    }
  ],
  viewedProducts: [
    {
      productId: { type: String },
      title: { type: String },
      price: { type: Number },
      image: { type: String },
      source: { type: String },
      link: { type: String },
      viewedAt: { type: Date, default: Date.now }
    }
  ],

  
  phoneNumber: {
    type: String,
    unique: true,
    sparse: true,
    trim: true,
  },
  
  isPhoneVerified: {
    type: Boolean,
    default: false,
  },
  tempPhoneNumber: {
    type: String, 
    trim: true,
  },
  
  otpCode: {
    type: String, 
  },
  otpExpires: {
    type: Date, 
  },

  passwordResetCode: {
    type: String,
  },
  passwordResetExpires: {
    type: Date,
  },

  
  otpAttempts: { 
    type: Number, 
    default: 0,
    select: false 
  },
  lockUntil: { 
    type: Date,
    select: false 
  },

  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.models.User || mongoose.model("User", UserSchema);