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
        const category = searchParams.get("category") || "";
        const page = parseInt(searchParams.get("page") || "1");
        const limit = 12;
        const skip = (page - 1) * limit;

        await connectDB();

        const objectId = (id && mongoose.Types.ObjectId.isValid(id)) ? new mongoose.Types.ObjectId(id) : null;

       
      
        
        const pipeline: any[] = [
          
            {
                $match: {
                    _id: { $ne: objectId },
                    $or: [
                        { $text: { $search: title } },
                        { category: { $regex: category, $options: "i" } } 
                    ]
                }
            },
            
      
            {
                $addFields: {
                    searchScore: { $meta: "textScore" }
                }
            },

            
            {
                $setWindowFields: {
                    partitionBy: "$source",
                    sortBy: { searchScore: -1, views: -1 }, 
                    output: {
                        rankInSource: { $rank: {} } 
                    }
                }
            },

       
            {
                $sort: { 
                    rankInSource: 1,
                    searchScore: -1  
                }
            },

     
            { $skip: skip },
            { $limit: limit },

           
            {
                $project: {
                    rankInSource: 0,
                    searchScore: 0
                }
            }
        ];

        const products = await Product.aggregate(pipeline);

       
        if (products.length === 0 && page === 1) {
        
            const fallback = await Product.aggregate([
                { $match: { category: category, _id: { $ne: objectId } } },
                { $sort: { views: -1 } },
                { $limit: limit }
            ]);
            return NextResponse.json({ success: true, products: fallback });
        }

   
        const uniqueProducts = products.filter((p: any) => 
            p.title.trim().toLowerCase() !== title.trim().toLowerCase()
        );

        return NextResponse.json({ success: true, products: uniqueProducts });

    } catch (error: any) {
        console.error("Window Function API Error:", error);
        
        return NextResponse.json({ success: false, error: "Database version issue or query error" });
    }
}