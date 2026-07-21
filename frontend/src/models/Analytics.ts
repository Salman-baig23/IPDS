import mongoose from 'mongoose';

const AnalyticsSchema = new mongoose.Schema({
    type: { type: String, enum: ['visit', 'search'], required: true },
    timestamp: { type: Date, default: Date.now }
});

export default mongoose.models.Analytics || mongoose.model('Analytics', AnalyticsSchema);