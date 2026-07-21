import { NextResponse } from "next/server";
import mongoose from "mongoose";
import Product from "@/models/Product";


export async function POST(req: Request) {
    try {
        if (mongoose.connection.readyState < 1) await mongoose.connect(process.env.MONGODB_URI as string);
        const { discountPercent, limit } = await req.json();

       
        const products = await Product.find({ 
            $or: [{ originalPrice: 0 }, { originalPrice: { $exists: false } }] 
        }).limit(limit || 8);

        const updatePromises = products.map(async (p) => {
            return Product.findByIdAndUpdate(p._id, {
                originalPrice: p.price,
                price: Math.round(p.price * (1 - discountPercent / 100))
            });
        });
        await Promise.all(updatePromises);
        return NextResponse.json({ success: true, message: `${products.length} New Deals Activated!` });
    } catch (e) { return NextResponse.json({ success: false, message: "Error!" }); }
}


export async function DELETE() {
    try {
        if (mongoose.connection.readyState < 1) await mongoose.connect(process.env.MONGODB_URI as string);
        
      
        const productsToReset = await Product.find({ originalPrice: { $gt: 0 } });
        
        const resetPromises = productsToReset.map(async (p) => {
            return Product.findByIdAndUpdate(p._id, {
                price: p.originalPrice, 
                originalPrice: 0       
            });
        });

        await Promise.all(resetPromises);
        return NextResponse.json({ success: true, message: "All prices reset to original!" });
    } catch (e) { return NextResponse.json({ success: false, message: "Reset failed!" }); }
}