import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Product from "@/models/Product";

export async function POST(req: Request) {
    try {
        await connectDB();
        const { productId } = await req.json();

        if (!productId) {
            return NextResponse.json({ success: false, message: "Product ID is required" }, { status: 400 });
        }

        const product = await Product.findById(productId);

        if (!product) {
            return NextResponse.json({ success: false, message: "Product not found" }, { status: 404 });
        }

        if (!product.realReviews || product.realReviews.length === 0) {
            return NextResponse.json({ success: false, message: "No reviews found for this product" }, { status: 400 });
        }

        const reviewTexts = product.realReviews.map((r: any) => r.text);

        const baseUrl = process.env.PYTHON_SERVER || "http://127.0.0.1:5000";
        
        const pythonResponse = await fetch(`${baseUrl}/analyze`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ reviews: reviewTexts }),
        });

        const aiResult = await pythonResponse.json();

        if (aiResult.success) {
           
            product.sentimentSummary = {
                overall_score: aiResult.summary.overall_score,
                summary_text: aiResult.summary.summary_text, 
                positive_points: aiResult.summary.pros || [],
                negative_points: aiResult.summary.cons || [] 
            };
            
            await product.save();

            return NextResponse.json({ 
                success: true, 
                message: "IPDS Analysis Complete & Saved", 
                summary: product.sentimentSummary 
            });
        }

        return NextResponse.json({ success: false, message: "AI Service failed" }, { status: 500 });

    } catch (error: any) {
        console.error("AI Analysis Route Error:", error);
        return NextResponse.json({ success: false, message: error.message }, { status: 500 });
    }
}