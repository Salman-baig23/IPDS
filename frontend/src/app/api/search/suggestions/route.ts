import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Product from "@/models/Product";
import SearchLog from "@/models/SearchLog"; 

export async function GET(req: Request) {
    try {
        await connectDB();
        const { searchParams } = new URL(req.url);
        const query = searchParams.get("q");

        if (!query || query.length < 1) return NextResponse.json({ suggestions: [] });

      
        const trendingLogs = await SearchLog.find({
            keyword: { $regex: `^${query}`, $options: "i" }
        })
        .sort({ count: -1 }) 
        .limit(6);

        
        const products = await Product.find({
            title: { $regex: `^${query}`, $options: "i" }
        })
        .select("title")
        .limit(10); 

      
        const combined = [
            ...trendingLogs.map(log => log.keyword),
            ...products.map(p => p.title)
        ];

       
        const suggestions = Array.from(new Set(combined)).slice(0, 10);
        
        return NextResponse.json({ success: true, suggestions });
    } catch (error) {
        console.error("Suggestion API Error:", error);
        return NextResponse.json({ success: false, suggestions: [] });
    }
}