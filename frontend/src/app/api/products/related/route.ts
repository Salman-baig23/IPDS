import { NextResponse, NextRequest } from "next/server";
import connectDB from "@/lib/db";
import Product from "@/models/Product"; 
import mongoose from "mongoose";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        
        const id = searchParams.get("id");
        const title = searchParams.get("title") || "";
        const page = parseInt(searchParams.get("page") || "1");
        const limit = 8; 
        const skip = (page - 1) * limit; 

        await connectDB();

        const objectId = (id && mongoose.Types.ObjectId.isValid(id)) ? new mongoose.Types.ObjectId(id) : null;

     
        const products = await Product.aggregate([
            {
                $match: {
                    _id: { $ne: objectId },
                  
                    $or: [
                        { $text: { $search: title } },
                    
                        { category: { $regex: searchParams.get("category") || "xyz", $options: "i" } }
                    ]
                }
            },
            {
            
                $addFields: { 
                    score: { $meta: "textScore" },
                  
                    finalSort: { 
                        $add: [
                            { $ifNull: [{ $meta: "textScore" }, 0] }, 
                            { $multiply: ["$views", 0.001] } 
                        ] 
                    }
                }
            },
            {
              
                $sort: { finalSort: -1, _id: 1 } 
            },
            { $skip: skip },  
            { $limit: limit } 
        ]);

     
        const uniqueProducts = products.filter((p: any) => 
            p.title.trim().toLowerCase() !== title.trim().toLowerCase()
        );

        return NextResponse.json({ 
            success: true, 
            products: uniqueProducts,
            hasMore: products.length === limit 
        });

    } catch (error: any) {
        console.error("Related API Error:", error);
        return NextResponse.json({ success: false, products: [] });
    }
}