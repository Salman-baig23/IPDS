export const dynamic = "force-dynamic"; // 🎯 CACHE FINISHED: Ab har request par fresh check hoga!

import { NextResponse } from "next/server";
import Product from "@/models/Product";
import connectDB from "../../../../lib/db";

export async function GET(req: Request) {
    try {
        await connectDB();

        const { searchParams } = new URL(req.url);
        const isCronRotation = searchParams.get('rotate') === 'true';

        if (isCronRotation) {
            // 1. Pehle purani saari deals ko bulkWrite se clean aur reset karo
            const productsToReset = await Product.find({ originalPrice: { $gt: 0 } }).lean();
            if (productsToReset.length > 0) {
                const resetOps = productsToReset.map((product) => ({
                    updateOne: {
                        filter: { _id: product._id },
                        update: { $set: { price: product.originalPrice, originalPrice: 0 } }
                    }
                }));
                await Product.bulkWrite(resetOps);
            }

            // 2. SIMPLIFIED SAMPLING: Pool se seedha koi bhi 6 valid products uthao (Zero failure rate)
            const randomProducts = await Product.aggregate([
                { $match: { price: { $gt: 0 } } }, 
                { $sample: { size: 6 } }
            ]);

            console.log(`🎰 Selected ${randomProducts.length} products for temporary deals.`);

            // 3. Un selected items par discount laga kar database update karo
            for (const product of randomProducts) {
                const basePrice = Number(product.price);
                if (!basePrice || isNaN(basePrice)) continue;

                const randomDiscount = Math.floor(Math.random() * (40 - 15 + 1)) + 15; // 15% to 40%
                const discountedPrice = Math.round(basePrice * (1 - randomDiscount / 100));

                await Product.findByIdAndUpdate(product._id, {
                    originalPrice: basePrice,
                    price: discountedPrice
                });
            }
            
            return NextResponse.json({ success: true, message: "Deals generated successfully!" });
        }

        // 4. Normal page load par database se direct discounted products find karo
        const validDeals = await Product.find({ originalPrice: { $gt: 0 } }).lean();

        return NextResponse.json({ 
            success: true, 
            products: validDeals,
            count: validDeals.length 
        });

    } catch (error: any) {
        console.error("Deals API Error:", error.message);
        return NextResponse.json({ 
            success: false, 
            error: "Internal Server Error",
            details: error.message 
        }, { status: 500 });
    }
}