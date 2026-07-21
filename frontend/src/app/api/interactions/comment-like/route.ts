import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Product from "@/models/Product";

export async function POST(req: Request) {
    try {
        await connectDB();
        
      
        const { productId, reviewId, commentId, userId } = await req.json();

        if (!productId || !reviewId || !commentId || !userId) {
            return NextResponse.json({ success: false, error: "Missing Data" }, { status: 400 });
        }

        const product = await Product.findById(productId);
        if (!product) return NextResponse.json({ success: false, error: "Product not found" });

      
        const review = product.realReviews.id(reviewId);
        if (!review) return NextResponse.json({ success: false, error: "Review not found" });

      
        const comment = review.userComments.id(commentId);
        if (!comment) return NextResponse.json({ success: false, error: "Comment not found" });

        const index = comment.likes.indexOf(userId);

        if (index === -1) {
            comment.likes.push(userId); 
        } else {
            comment.likes.splice(index, 1); 
        }

    
        await product.save();

     
        return NextResponse.json({ success: true, likes: comment.likes });

    } catch (error: any) {
        console.error("Comment Like API Error:", error.message);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}