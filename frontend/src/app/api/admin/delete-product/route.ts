import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Product from "@/models/Product";

export async function DELETE(req: NextRequest) {
    try {
        await connectDB();
        const { searchParams } = new URL(req.url);
        const id = searchParams.get('id');

        if (!id) return NextResponse.json({ success: false, error: "ID missing" });

        await Product.findByIdAndDelete(id);
        
        return NextResponse.json({ success: true, message: "Product deleted from DB" });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message });
    }
}