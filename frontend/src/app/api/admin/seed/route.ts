import { NextResponse } from "next/server";
import connectDB from "@/lib/db"; 
import Product from "@/models/Product";

export async function GET() {
    try {
        console.log("🛠️ Seeding Started (Bulk Mode)...");
        await connectDB();

        const products = await Product.find({}, '_id'); 
        console.log(`📦 Found ${products.length} products. Preparing bulk update...`);

        if (products.length === 0) {
            return NextResponse.json({ success: false, message: "No products found." });
        }

     
        const bulkOps = products.map(product => ({
            updateOne: {
                filter: { _id: product._id },
                update: {
                    $set: {
                        views: Math.floor(Math.random() * 5000) + 10,
                        isAdminBestSeller: Math.random() > 0.9,
                        isAdminTrending: Math.random() > 0.95,
                        isAdminNewArrival: Math.random() > 0.8
                    }
                }
            }
        }));

       
        console.log("⏳ Sending bulk data to MongoDB Atlas...");
        const result = await Product.bulkWrite(bulkOps);

        console.log("🚀 Bulk Update Finished!");
        return NextResponse.json({ 
            success: true, 
            message: `Successfully updated ${result.modifiedCount} products in one go!` 
        });

    } catch (error: any) {
        console.error("❌ BULK SEEDING ERROR:", error.message);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}