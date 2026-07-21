import mongoose from 'mongoose';

const SearchLogSchema = new mongoose.Schema({
  
    keyword: { 
        type: String, 
        required: true, 
        unique: true, 
        lowercase: true, 
        trim: true,
        index: true 
    },
   
    count: { 
        type: Number, 
        default: 1 
    },
   
    lastSearched: { 
        type: Date, 
        default: Date.now 
    }
}, { timestamps: true });


SearchLogSchema.index({ keyword: 1, count: -1 });

export default mongoose.models.SearchLog || mongoose.model('SearchLog', SearchLogSchema);