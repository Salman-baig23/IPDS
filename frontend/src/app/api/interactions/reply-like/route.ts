import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Product from "@/models/Product";

export async function POST(req: Request) {
    try {
        await connectDB();
        const { productId, reviewId, commentId, replyId, userId } = await req.json();

        if (!productId || !reviewId || !commentId || !replyId || !userId) {
            return NextResponse.json({ success: false, error: "Missing Data" });
        }

        const product = await Product.findById(productId);
        if (!product) return NextResponse.json({ success: false, error: "Product not found" });

        const review = product.realReviews.id(reviewId);
        if (!review) return NextResponse.json({ success: false, error: "Review not found" });

        const comment = review.userComments.id(commentId);
        if (!comment) return NextResponse.json({ success: false, error: "Comment not found" });

       
        const reply = comment.replies.id(replyId);
        if (!reply) return NextResponse.json({ success: false, error: "Reply not found" });

       
        const index = reply.likes.indexOf(userId);
        if (index === -1) {
            reply.likes.push(userId);
        } else {
            reply.likes.splice(index, 1); 
        }

        await product.save();

        return NextResponse.json({ success: true, likes: reply.likes });

    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}