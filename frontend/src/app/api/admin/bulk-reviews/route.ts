import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Product from "@/models/Product";


let isSyncStopped = false;

export async function POST(req: Request) {
    try {
        await connectDB();
        const body = await req.json();
        
     
        if (body.action === "stop") {
            isSyncStopped = true;
            return NextResponse.json({ success: true, message: "Stop signal received" });
        }

        const { count = 20 } = body;
        isSyncStopped = false; 

      
        let products = await Product.find({
            $or: [
                { realReviews: { $exists: false } },
                { realReviews: { $size: 0 } }
            ]
        }).limit(100); 

        if (products.length === 0) {
            return NextResponse.json({ success: false, message: "No products need syncing!" });
        }

       
        products = products.sort(() => Math.random() - 0.5).slice(0, count);

        
        const results = [];
        const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000';

        for (const product of products) {
           
            if (isSyncStopped) {
                console.log("🛑 Backend Sync Stopped by User");
                break; 
            }

            try {
                const res = await fetch(`${baseUrl}/api/save-reviews`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ 
                        url: product.link, 
                        vendor: product.source, 
                        productId: product._id 
                    })
                });
                const data = await res.json();
                results.push({ success: data.success });
            } catch (e) {
                results.push({ success: false });
            }
        }

        return NextResponse.json({ 
            success: true, 
            syncedCount: results.filter(r => r.success).length,
            stoppedEarly: isSyncStopped 
        });

    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message });
    }
}