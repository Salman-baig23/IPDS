import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Product from "@/models/Product";
import mongoose from "mongoose";

export async function POST(req: Request) {
    try {
        await connectDB();
        const { productId, reviewId, commentText, userId, userName, userImage, commentImages, productData } = await req.json();

        if (!userId) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

     
        let product = await Product.findOne({
            $or: [
                { link: productData?.link },
                { _id: mongoose.Types.ObjectId.isValid(productId) ? productId : new mongoose.Types.ObjectId() }
            ]
        });

        
        let newProductId = null;
        if (!product && productData) {
            product = new Product({
                title: productData.title,
                price: productData.price,
                image: productData.image,
                source: productData.source,
                link: productData.link,
                category: productData.category || [],
                realReviews: [] 
            });
            await product.save();
            newProductId = product._id;
        }

        if (!product) return NextResponse.json({ success: false, error: "Product not found" }, { status: 404 });

        
        if (!reviewId || reviewId.toString().startsWith('idx-')) {
            const newReview = {
                _id: new mongoose.Types.ObjectId(),
                author: userName || "Verified User",
                text: commentText || "",
                images: commentImages || [],
                likes: [],
                userComments: [],
                createdAt: new Date()
            };
            product.realReviews.unshift(newReview);
            await product.save();
            return NextResponse.json({ success: true, newReview, newProductId });
        } 

        const review = product.realReviews.id(reviewId);
        if (!review) return NextResponse.json({ success: false, error: "Review not found" }, { status: 404 });

        const newComment = {
            _id: new mongoose.Types.ObjectId(),
            userId, userName, userImage, commentText, commentImages,
            likes: [], replies: [], createdAt: new Date()
        };
        review.userComments.push(newComment);
        await product.save();
        return NextResponse.json({ success: true, newComment, newProductId });

    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}