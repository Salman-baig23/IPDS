import { NextResponse } from "next/server";
import mongoose from "mongoose";
import Product from "@/models/Product";

const connectDB = async () => {
    if (mongoose.connection.readyState < 1) {
        await mongoose.connect(process.env.MONGODB_URI as string);
    }
};


export async function PATCH(req: Request) {
    try {
        await connectDB();
        const { productId, newDiscount } = await req.json();

        const product = await Product.findById(productId);
        if (!product) return NextResponse.json({ success: false, message: "Product not found" });

        const basePrice = product.originalPrice > 0 ? product.originalPrice : product.price;
        const discountedPrice = Math.round(basePrice * (1 - newDiscount / 100));

        await Product.findByIdAndUpdate(productId, {
            originalPrice: basePrice,
            price: discountedPrice
        });

        return NextResponse.json({ success: true, message: "Price updated!" });
    } catch (e) { return NextResponse.json({ success: false, message: "Update failed" }); }
}


export async function DELETE(req: Request) {
    try {
        await connectDB();
        const { searchParams } = new URL(req.url);
        const productId = searchParams.get('id');

        const product = await Product.findById(productId);
        if (!product || !product.originalPrice) return NextResponse.json({ success: false, message: "No deal to reset" });

        await Product.findByIdAndUpdate(productId, {
            price: product.originalPrice,
            originalPrice: 0
        });

        return NextResponse.json({ success: true, message: "Deal removed!" });
    } catch (e) { return NextResponse.json({ success: false, message: "Reset failed" }); }
}