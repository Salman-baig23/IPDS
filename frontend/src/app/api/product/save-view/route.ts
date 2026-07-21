import { NextResponse, NextRequest } from "next/server";
import connectDB from "@/lib/db";
import Product from "@/models/Product";
import User from "@/models/User"; 

export async function POST(req: NextRequest) {
    try {
        await connectDB();
        const { title, price, image, link, source, userId } = await req.json();

        if (!link || !title) {
            return NextResponse.json({ success: false, message: "Link and Title are required" });
        }

        
        let product = await Product.findOne({ link: link });

        if (product) {
            product.views += 1;
            const lastPrice = product.priceHistory[product.priceHistory.length - 1]?.price;
            
            
            if (lastPrice !== price) {
                product.priceHistory.push({ price: price, date: new Date() });
                product.price = price;
            }
            await product.save();
        } else {
            product = await Product.create({
                title, 
                price, 
                image, 
                link, 
                source,
                views: 1,
                priceHistory: [{ price: price, date: new Date() }]
            });
        }

        
        if (userId && userId !== "null") {
          
            await User.findByIdAndUpdate(userId, {
                $pull: { viewedProducts: { link: link } }
            });

            await User.findByIdAndUpdate(userId, {
                $addToSet: { searchHistory: product._id }, 
                $push: { 
                    viewedProducts: {
                        $each: [{
                            productId: product._id,
                            title: title,
                            price: price,
                            image: image,
                            source: source,
                            link: link,
                            viewedAt: new Date()
                        }],
                        $position: 0, 
                        $slice: 20    
                    }
                }
            });
        }

        return NextResponse.json({ 
            success: true, 
            message: "View tracked successfully (Unique & Sorted)" 
        });

    } catch (error: any) {
        console.error("History Tracking Error:", error);
        return NextResponse.json({ success: false, error: error.message });
    }
}