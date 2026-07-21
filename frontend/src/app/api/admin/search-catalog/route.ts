import { NextResponse } from "next/server";
import mongoose from "mongoose";
import Product from "@/models/Product";

export async function GET(req: Request) {
    try {
        if (mongoose.connection.readyState < 1) {
            await mongoose.connect(process.env.MONGODB_URI as string);
        }

        const { searchParams } = new URL(req.url);
        const query = searchParams.get('q');

        if (!query) return NextResponse.json({ success: true, products: [] });

     
        const products = await Product.find({
            title: { $regex: query, $options: 'i' }
        }).limit(5).lean();

        return NextResponse.json({ success: true, products });
    } catch (error) {
        return NextResponse.json({ success: false, error: "Search failed" });
    }
}