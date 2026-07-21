import { NextResponse, NextRequest } from "next/server";
import connectDB from "@/lib/db";
import Product from "@/models/Product";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
    try {
        await connectDB();

        const { searchParams } = new URL(request.url);
        const search = searchParams.get("search");

      
        const limit = parseInt(searchParams.get("limit") || "5000"); 

        const query: any = {}; 

        if (search) {
            query.title = { $regex: search, $options: "i" };
        }

    
        const products = await Product.find(query)
            .sort({ 
                isAdminBestSeller: -1, 
                isAdminTrending: -1, 
                isAdminNewArrival: -1, 
                views: -1, 
                createdAt: -1 
            }) 
            .limit(limit);

        const total = await Product.countDocuments(query);

        return NextResponse.json({ 
            success: true, 
            products,
            total 
        });

    } catch (error: any) {
        console.error("Admin API Error:", error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}