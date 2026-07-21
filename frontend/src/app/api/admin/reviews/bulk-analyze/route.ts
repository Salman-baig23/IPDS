import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Product from "@/models/Product";

export async function POST(req: Request) {
    try {
        await connectDB();
        
        const targets = await Product.find({
            "realReviews.0": { $exists: true },
            $or: [
                { sentimentSummary: { $exists: false } },
                { "sentimentSummary.overall_score": 0 }
            ]
        }).limit(500);

        if (targets.length === 0) {
            return NextResponse.json({ success: true, message: "No pending products found." });
        }

        let processed = 0;
        // 🔥 URL from .env
        const baseUrl = process.env.PYTHON_SERVER || "http://127.0.0.1:5000";

        for (const product of targets) {
            const reviewTexts = product.realReviews.map((r: any) => r.text);

            try {
              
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
                    processed++;
                }
            } catch (innerError) {
                console.error(`Failed for product ${product._id}`);
            }
        }

        return NextResponse.json({ 
            success: true, 
            message: `Bulk Analysis Finished. Processed: ${processed}`,
            totalProcessed: processed 
        });

    } catch (error: any) {
        return NextResponse.json({ success: false, message: error.message }, { status: 500 });
    }
}