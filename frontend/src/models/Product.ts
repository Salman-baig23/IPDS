import mongoose from "mongoose";

const ProductSchema = new mongoose.Schema(
  {
    title: { type: String, default: "No Title" }, 
    price: { type: Number, default: 0 }, 

    originalPrice: { type: Number, default: 0 }, 
    image: { type: String, default: "" }, 
    link: { type: String, unique: true, sparse: true }, 
    source: { type: String, default: "unknown" }, 
    
   
    category: { 
      type: [String], 
      default: [], 
      index: true 
    },
    
    
    views: { type: Number, default: 0 },
    
  
    priceHistory: [
      { 
        price: Number, 
        date: { type: Date, default: Date.now } 
      }
    ],

    scrapedAt: { type: Date, default: Date.now },

  
    comparison: [
      {
        source: { type: String, required: true }, 
        title: { type: String }, 
        price: { type: Number, required: true }, 
        link: { type: String, required: true }, 
        image: { type: String }, 
        lastUpdated: { type: Date, default: Date.now }
      }
    ],

    
    realReviews: [
      {
       text: { type: String, required: false, default: "" },
        author: { type: String, default: "Anonymous" }, 
        sentiment: { type: String, default: "neutral" }, 
        images: { type: [String], default: [] }, 
        likes: { type: [String], default: [] }, 
        userComments: [
          {
            userId: { type: String }, 
            userName: { type: String, default: "User" }, 
            userImage: { type: String, default: "" }, 
            commentText:{ type: String, default: "" },
        
            commentImages: { type: [String], default: [] }, 
            createdAt: { type: Date, default: Date.now },
            likes: { type: [String], default: [] }, 
            replies: [
                {
                    _id: { type: mongoose.Schema.Types.ObjectId, default: () => new mongoose.Types.ObjectId() },
                    userId: String, 
                    userName: { type: String, default: "User" },
                    userImage: { type: String, default: "" }, 
                    text: String,   
                    likes: { type: [String], default: [] }, 
                    createdAt: { type: Date, default: Date.now }
                }
            ]
          }
        ]
      }
    ],

   
    sentimentSummary: {
      positive_points: { type: [String], default: [] },
      negative_points: { type: [String], default: [] }, 
      overall_score: { type: Number, default: 0 },      
     
      summary_text: { type: String, default: "" }
    },

    isShow: { type: Boolean, default: false }
  },
  { timestamps: true }
);


ProductSchema.index({ source: 1, title: 1 }); 
ProductSchema.index({ price: 1 });           


ProductSchema.index({ title: "text", category: "text" });

const Product = mongoose.models.Product || mongoose.model("Product", ProductSchema);
export default Product;