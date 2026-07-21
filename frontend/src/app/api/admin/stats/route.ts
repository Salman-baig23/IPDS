import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import User from "@/models/User";
import SearchLog from "@/models/SearchLog";

export async function GET() {
    try {
        await connectDB();

        const [totalUsers, totalSearchesData, topKeywords] = await Promise.all([
            User.countDocuments(),
            SearchLog.aggregate([{ $group: { _id: null, total: { $sum: "$count" } } }]),
            SearchLog.find().sort({ count: -1 }).limit(5).lean() 
        ]);

        const totalUsage = totalSearchesData.length > 0 ? totalSearchesData[0].total : 0;

        return NextResponse.json({
            success: true,
            stats: {
                totalUsers,
                totalUsage,
                topKeywords 
            }
        });
    } catch (error) {
        return NextResponse.json({ success: false });
    }
}