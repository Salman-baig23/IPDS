import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Product from "@/models/Product"; 

export async function GET() {
    try {
        await connectDB();
        
      
        await Product.collection.createIndex({ title: "text", category: "text" });
        
        return NextResponse.json({ message: "✅ Success! Text Index Created." });
    } catch (error: any) {
        return NextResponse.json({ error: error.message });
    }
}