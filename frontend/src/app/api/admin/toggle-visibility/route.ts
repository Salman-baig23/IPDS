import { NextResponse, NextRequest } from "next/server";
import connectDB from "@/lib/db";
import Product from "@/models/Product";

export async function POST(req: NextRequest) {
    try {
        await connectDB();
        const { productId, isShow } = await req.json();

        await Product.findByIdAndUpdate(productId, { isShow: isShow });

        return NextResponse.json({ success: true });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message });
    }
}