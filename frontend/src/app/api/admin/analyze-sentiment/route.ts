import { NextResponse } from "next/server";

export async function POST(req: Request) {
    const { productId, reviews } = await req.json();

    const mlRes = await fetch("http://localhost:5001/analyze-reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reviews })
    });

    const mlData = await mlRes.json();

    if (mlData.success) {
      
        return NextResponse.json({ success: true, analysis: mlData.analysis });
    }

    return NextResponse.json({ success: false });
}