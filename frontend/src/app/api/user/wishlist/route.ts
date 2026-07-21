import { NextResponse } from "next/server";
import mongoose from "mongoose";
import Wishlist from "@/models/Wishlist"; 


const connectDB = async () => {
  if (mongoose.connections[0].readyState) return;
  await mongoose.connect(process.env.MONGODB_URI!);
};


export async function POST(req: Request) {
  try {
    await connectDB();
    const { userId, product } = await req.json();

    if (!userId || !product) {
      return NextResponse.json({ success: false, message: "Missing Data" });
    }

   
    let wishlist = await Wishlist.findOne({ userId });

    if (!wishlist) {
     
      wishlist = new Wishlist({ userId, products: [] });
    }

 
    const existingIndex = wishlist.products.findIndex(
      (p: any) => p.link === product.link || (p.title === product.title && p.source === product.source)
    );

    let isWishlisted = false;

    if (existingIndex > -1) {
    
      wishlist.products.splice(existingIndex, 1);
      isWishlisted = false;
    } else {
     
      wishlist.products.push({
        productId: product._id || `scraped-${Date.now()}`,
        title: product.title,
        price: product.price,
        image: product.image,
        source: product.source,
        link: product.link,
      });
      isWishlisted = true;
    }

    await wishlist.save();

    return NextResponse.json({ success: true, isWishlisted, message: isWishlisted ? "Added" : "Removed" });

  } catch (error) {
    console.error("Wishlist Error:", error);
    return NextResponse.json({ success: false, error: "Server Error" });
  }
}


export async function GET(req: Request) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");
    const checkLink = searchParams.get("checkLink"); 

    if (!userId) return NextResponse.json({ success: false });

    const wishlist = await Wishlist.findOne({ userId });

    if (!wishlist) return NextResponse.json({ success: true, products: [], isWishlisted: false });

 
    if (checkLink) {
        const exists = wishlist.products.some((p: any) => p.link === checkLink);
        return NextResponse.json({ success: true, isWishlisted: exists });
    }

  
    return NextResponse.json({ success: true, products: wishlist.products });

  } catch (error) {
    return NextResponse.json({ success: false });
  }
}