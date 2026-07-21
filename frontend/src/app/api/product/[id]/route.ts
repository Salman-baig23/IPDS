import { NextResponse, NextRequest } from "next/server";
import connectDB from "@/lib/db";
import Product from "@/models/Product";
import mongoose from "mongoose"; 
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        await connectDB();

 
        const { id } = await params;

        console.log("🔍 Finding Product ID:", id);

     
        if (id === "details") {
            return NextResponse.json({ success: false, message: "Invalid endpoint usage" }, { status: 400 });
        }

    
        if (!mongoose.Types.ObjectId.isValid(id)) {
            console.log("⚠️ Invalid MongoDB ID format. Returning 404.");
            return NextResponse.json({ success: false, message: "Invalid ID format" }, { status: 404 });
        }

        const product = await Product.findById(id);

        if (!product) {
            return NextResponse.json({ success: false, message: "Product not found in DB" }, { status: 404 });
        }

        return NextResponse.json({ success: true, product });

    } catch (error: any) {
        console.error("❌ API Error:", error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}