import { NextResponse, NextRequest } from "next/server";
import connectDB from "@/lib/db";
import Product from "@/models/Product";
import User from "@/models/User";
import SearchLog from "@/models/SearchLog";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
    try {
        console.log("🚀 Home API Hit (Efficient Randomized)!");
        await connectDB();
        
        const { searchParams } = new URL(req.url);
        const userId = searchParams.get("userId");

     
        const [newIn, bestSelling, topKeywords] = await Promise.all([
            Product.aggregate([{ $sample: { size: 10 } }]),
            Product.aggregate([
                { $match: { views: { $gt: 0 } } },
                { $sample: { size: 10 } }
            ]),
            SearchLog.find().sort({ count: -1 }).limit(5).lean()
        ]);

       
        const keywordArray = topKeywords.map(k => k.keyword);
        const trending = await Product.find({
            $or: [
                { title: { $in: keywordArray.map(k => new RegExp(k, 'i')) } },
                { category: { $in: keywordArray.map(k => new RegExp(k, 'i')) } }
            ]
        }).limit(10).lean();

        let forYou = [];
        if (userId && userId !== "null" && userId !== "undefined") {
           
            const user = await User.findById(userId).select("searchHistory").lean();
            
            if (user && user.searchHistory && user.searchHistory.length > 0) {
               
                const historyProducts = await Product.find({ 
                    _id: { $in: user.searchHistory } 
                }).select("category").lean();

                const categories = [...new Set(historyProducts.map((p: any) => p.category))];

                forYou = await Product.aggregate([
                    { 
                        $match: { 
                            category: { $in: categories },
                            _id: { $nin: user.searchHistory }
                        } 
                    },
                    { $sample: { size: 12 } }
                ]);
            }
        }

      
        if (!forYou || forYou.length < 4) {
            const fallbackData = await Product.aggregate([{ $sample: { size: 10 } }]);
            const combined = [...forYou, ...fallbackData];
          
            forYou = Array.from(new Map(combined.map(item => [item._id.toString(), item])).values()).slice(0, 10);
        }

        return NextResponse.json({
            success: true,
            data: { newIn, bestSelling, trending, forYou }
        });

    } catch (error: any) {
        console.error("❌ Home API Error:", error.message);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}