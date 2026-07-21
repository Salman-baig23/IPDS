import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Product from "@/models/Product";

export async function GET(req: Request) {
    try {
        await connectDB();
        
      
        const { searchParams } = new URL(req.url);
        const idsString = searchParams.get("ids");

        if (!idsString) {
            return NextResponse.json({ success: false, message: "No IDs provided" }, { status: 400 });
        }

        const ids = idsString.split(",");

       
        const products = await Product.find({
            _id: { $in: ids }
        }).lean();

        return NextResponse.json({ success: true, products });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}