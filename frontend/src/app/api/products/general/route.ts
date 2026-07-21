import { NextResponse, NextRequest } from "next/server";
import connectDB from "@/lib/db";
import Product from "@/models/Product"; 
import SearchLog from "@/models/SearchLog";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        
        const type = searchParams.get("type"); 
        const page = parseInt(searchParams.get("page") || "1");
        const limit = 100; 

        await connectDB();

        let matchStage: any = {};
        let mode = "RANDOM";

      
        if (type === "trending") {
          
            const topSearches = await SearchLog.find().sort({ count: -1 }).limit(10);
            
            if (topSearches.length > 0) {
                const keywords = topSearches.map(log => log.keyword);
            
                matchStage = {
                    $or: keywords.map(k => ({ 
                        title: { $regex: k, $options: "i" } 
                    }))
                };
                mode = "REAL_TRENDING_KEYWORDS";
            } else {
             
                matchStage = { views: { $gt: 0 } }; 
                mode = "TRENDING_BY_VIEWS";
            }
        }
      
        else if (type === "best-selling") {
            matchStage = { 
                $or: [
                    { rating: { $gte: 4 } }, 
                    { rating: { $gte: "4" } } 
                ]
            };
            mode = "BEST_SELLING_ATTEMPT";
        } 
   
        else if (type === "new-in") {
            matchStage = {}; 
            mode = "NEW_IN";
        }

       
        const count = await Product.countDocuments(matchStage);

        console.log(`------------------------------------------------`);
        console.log(`🔍 Request Type: ${type}`);
        console.log(`📊 Products Found matching criteria: ${count}`);

    
        if (count === 0 && (type === "best-selling" || type === "trending")) {
            console.log("⚠️ NO SPECIFIC DATA FOUND!");
            console.log("🔄 Switching to RANDOM mode to fill the page.");
            matchStage = {};
            mode = "FALLBACK_RANDOM";
        } else if (type === "best-selling") {
            console.log("✅ SUCCESS: Serving REAL Best Selling Products.");
            mode = "REAL_BEST_SELLING";
        }

    
        const products = await Product.aggregate([
            { $match: matchStage },       
            { $sample: { size: limit } }  
        ]);

        console.log(`🚀 Mode Used: ${mode}`);
        console.log(`📦 Products Returned: ${products.length}`);
        console.log(`------------------------------------------------`);

        const FAKE_TOTAL_PAGES = 20; 

        return NextResponse.json({ 
            success: true, 
            products: products,
            currentPage: page,
            totalPages: FAKE_TOTAL_PAGES,
            debugMode: mode 
        });

    } catch (error: any) {
        console.error("API Error:", error);
        return NextResponse.json({ success: false, error: error.message });
    }
}