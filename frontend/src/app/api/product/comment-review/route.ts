import { NextResponse } from "next/server";
import connectDB from "../../../../lib/db";
import Product from "@/models/Product";

export async function POST(req: Request) {
    try {
       
        const { productId, reviewId, commentText, userId, userName, userImage, commentImages } = await req.json();

        if (!productId || !reviewId || !commentText) {
            return NextResponse.json({ success: false, error: "Data missing" }, { status: 400 });
        }

        await connectDB();
     
        const result = await Product.updateOne(
            { _id: productId, "realReviews._id": reviewId },
            { 
                $push: { 
                    "realReviews.$.userComments": { 
                       
                        userId: userId,
                        userName: userName,
                        userImage: userImage,
                        commentImages: commentImages || [], 
                        
                        
                        commentText: commentText,
                        createdAt: new Date()
                    } 
                } 
            }
        );

        if (result.matchedCount === 0) {
            return NextResponse.json({ success: false, error: "Review not found" }, { status: 404 });
        }

        
        return NextResponse.json({ 
            success: true, 
            newComment: { 
                userId, 
                userName, 
                userImage, 
                commentText, 
                commentImages: commentImages || [], 
                createdAt: new Date() 
            } 
        });
        
    } catch (error: any) {
        console.error("Comment API Error:", error.message);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}