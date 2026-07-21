import { NextResponse, NextRequest } from "next/server";
import connectDB from "@/lib/db";
import Product from "@/models/Product";

export async function POST(req: NextRequest) {
    try {
        await connectDB();
        
      
        const { productId, category } = await req.json();

        if (!productId || !Array.isArray(category)) {
            return NextResponse.json({ success: false, error: "Invalid Data" }, { status: 400 });
        }

        const isShow = category.length > 0;

        const updatedProduct = await Product.findByIdAndUpdate(
            productId,
            { 
                category: category, 
                isShow: isShow 
            }, 
            { new: true }
        );

        if (!updatedProduct) {
            return NextResponse.json({ success: false, error: "Product not found" }, { status: 404 });
        }

        return NextResponse.json({ success: true, product: updatedProduct });

    } catch (error: any) {
        console.error("Update Category Error:", error.message);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}