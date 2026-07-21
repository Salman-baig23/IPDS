import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Product from "@/models/Product";
import mongoose from "mongoose";

export async function POST(req: Request) {
    try {
        await connectDB();
        
      
        const { productId, reviewId, commentId, replyText, userId, userName, userImage } = await req.json();

        if (!productId || !reviewId || !commentId || !replyText || !userId) {
            return NextResponse.json({ success: false, error: "Missing Data" });
        }

        const product = await Product.findById(productId);
        if (!product) return NextResponse.json({ success: false, error: "Product not found" });

        const review = product.realReviews.id(reviewId);
        if (!review) return NextResponse.json({ success: false, error: "Review not found" });

        const comment = review.userComments.id(commentId);
        if (!comment) return NextResponse.json({ success: false, error: "Comment not found" });

        const newReply = {
            _id: new mongoose.Types.ObjectId(),
            userId: userId,
            userName: userName || "Anonymous",
            userImage: userImage || "",
            text: replyText,
            likes: [],
            createdAt: new Date()
        };

        comment.replies.push(newReply);
        await product.save();

        return NextResponse.json({ success: true, newReply });

    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}