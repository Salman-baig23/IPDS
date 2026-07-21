import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Product from "@/models/Product";
import mongoose from "mongoose";

export async function POST(req: Request) {
    try {
        await connectDB();
        const { productId, reviewId, userId, productData } = await req.json();

        let product = await Product.findOne({
            $or: [
                { link: productData?.link },
                { _id: mongoose.Types.ObjectId.isValid(productId) ? productId : new mongoose.Types.ObjectId() }
            ]
        });

        if (!product && productData) {
            product = new Product({ ...productData, realReviews: [] });
            await product.save();
        }

        if (!product) return NextResponse.json({ success: false }, { status: 404 });

        
        let review = product.realReviews.id(reviewId);
        if (!review) {
            review = product.realReviews.find((r: any) => r._id?.toString() === reviewId);
        }

        if (!review) return NextResponse.json({ success: false }, { status: 404 });

        const index = review.likes.indexOf(userId);
        if (index === -1) review.likes.push(userId);
        else review.likes.splice(index, 1);

        await product.save();
        return NextResponse.json({ success: true, likes: review.likes });
    } catch (e) { return NextResponse.json({ success: false }, { status: 500 }); }
}