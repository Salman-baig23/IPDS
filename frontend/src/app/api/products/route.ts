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

        await connectDB();

     
      
        
        const stopWords = [
            "the", "a", "an", "with", "for", "of", "in", "on", "at", "to", "from", "by", 
            "original", "new", "latest", "sale", "off", "deal", "limited", "edition", 
            "mobile", "phone", "smart", "watch", "laptop", "men", "women", "kids",
            "black", "white", "blue", "red", "gold", "silver", "gb", "tb", "ram", "rom",
            "daraz", "ebay", "flipkart", "amazon", "price", "update"
        ];

        const getCoreKeyword = (str: string) => {
            if (!str) return "";
        
            const words = str.toLowerCase().replace(/[^a-z0-9\s]/g, "").split(/\s+/);
            
    
            const meaningfulWords = words.filter(w => w.length > 2 && !stopWords.includes(w));
            
          
            return meaningfulWords.slice(0, 2).join(" "); 
        };

        const coreKeyword = getCoreKeyword(title);

       
        const objectId = (id && mongoose.Types.ObjectId.isValid(id)) ? new mongoose.Types.ObjectId(id) : null;

       
        
        let pipeline: any[] = [
            {
                $match: {
               
                    _id: { $ne: objectId },
                  
                    title: { $ne: title },
                    
                 
                    $or: [
                        { category: { $regex: category || "xyz", $options: "i" } },
                        { title: { $regex: coreKeyword || "xyz", $options: "i" } }
                    ]
                }
            },
         
            { $sample: { size: 12 } }
        ];

        let products = await Product.aggregate(pipeline);

       
     
        
        if (products.length < 4) {
            const fallbackProducts = await Product.aggregate([
                { 
                    $match: { 
                        _id: { $ne: objectId }, 
                       
                        ...(category ? { category: { $regex: category, $options: "i" } } : {})
                    } 
                },
                { $sort: { views: -1 } }, 
                { $limit: 10 }
            ]);

           
            products = [...products, ...fallbackProducts];
        }

       
        
        const uniqueProducts = [];
        const seenIds = new Set();
        
        
        if (id) seenIds.add(id);

        for (const prod of products) {
       
            if (!seenIds.has(prod._id.toString())) {
              
                if (prod.title.toLowerCase().trim() !== title.toLowerCase().trim()) {
                    uniqueProducts.push(prod);
                    seenIds.add(prod._id.toString());
                }
            }
        }

   
        return NextResponse.json({ success: true, products: uniqueProducts.slice(0, 12) });

    } catch (error: any) {
        console.error("Related API Error:", error);
       
        return NextResponse.json({ success: false, products: [] });
    }
}