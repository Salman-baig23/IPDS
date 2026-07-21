import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Product from "@/models/Product";
import SearchLog from "@/models/SearchLog";

export async function DELETE() {
    try {
        await connectDB();
   
        await Promise.all([
            Product.deleteMany({}),
            SearchLog.deleteMany({})
        ]);

        return NextResponse.json({ success: true, message: "Database cleared successfully!" });
    } catch (error) {
        return NextResponse.json({ success: false, message: "Failed to clear database." }, { status: 500 });
    }
}