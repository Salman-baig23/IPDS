import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Product from "@/models/Product";

export const dynamic = "force-dynamic";

export async function GET() {
    try {
        await connectDB();

        // 🎯 MongoDB Query: Ek jhatkay mein "Product" naam ki saari items saaf
        const result = await Product.deleteMany({ title: "Product" });

        console.log(`🧹 DATABASE CLEANUP: Deleted ${result.deletedCount} items.`);

        return NextResponse.json({
            success: true,
            message: "Database successfully sanitized! Kachra saaf ho gaya hai.",
            deletedCount: result.deletedCount
        });

    } catch (error: any) {
        return NextResponse.json({ 
            success: false, 
            error: error.message 
        }, { status: 500 });
    }
}