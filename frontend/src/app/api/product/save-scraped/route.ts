import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Product from "@/models/Product";

export async function POST(req: Request) {
    try {
        await connectDB();
        const { productData } = await req.json();

        if (!productData?.link) return NextResponse.json({ success: false }, { status: 400 });

       
        let product = await Product.findOne({ link: productData.link });

        if (!product) {
            product = await Product.create({
                title: productData.title,
                price: productData.price,
                image: productData.image,
                source: productData.source,
                link: productData.link,
                category: productData.category || [],
                realReviews: []
            });
        }

        return NextResponse.json({ success: true, productId: product._id });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}