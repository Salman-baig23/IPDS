import { NextResponse } from "next/server";

export const maxDuration = 60; 
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
    try {
        const { reviews } = await req.json();

        if (!reviews || reviews.length === 0) {
            return NextResponse.json({ success: false, message: "No reviews to analyze" });
        }

      
        const baseUrl = process.env.PYTHON_SERVER || "http://127.0.0.1:5000";

        const mlRes = await fetch(`${baseUrl}/analyze-reviews`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ reviews: reviews }) 
        });

       
        const rawText = await mlRes.text(); 

        if (!mlRes.ok) {
            
            console.error("🔥 Python Raw Error Response:", rawText.substring(0, 1000)); 
            throw new Error(`Python Error: ${mlRes.status}`);
        }

       
        const mlData = JSON.parse(rawText);

        return NextResponse.json({ 
            success: true, 
            summary: mlData.summary,   
            analysis: mlData.summary    
        });

    } catch (error: any) {
        console.error("Live Analysis Error:", error.message);
        return NextResponse.json({ success: false, message: error.message });
    }
}