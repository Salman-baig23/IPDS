export const dynamic = "force-dynamic"; 
export const revalidate = 0; // Cache mukammal khatam

import { NextResponse } from "next/server";
import Product from "@/models/Product";
import connectDB from "../../../../lib/db"; // Path check kar lein agar different ho to

export async function GET(req: Request) {
    try {
        await connectDB();

        const { searchParams } = new URL(req.url);
        const isCronRotation = searchParams.get('rotate') === 'true';

        if (isCronRotation) {
            // 1. BULK RESET: Purani saari deals ko bulkWrite se safely zero error ke sath reset karo
            const productsToReset = await Product.find({ originalPrice: { $gt: 0 } }).lean();
            
            if (productsToReset.length > 0) {
                const resetOps = productsToReset.map((product) => ({
                    updateOne: {
                        filter: { _id: product._id },
                        update: { 
                            $set: { 
                                price: product.originalPrice, 
                                originalPrice: 0 
                            } 
                        }
                    }
                }));
                await Product.bulkWrite(resetOps);
            }

            // 2. RANDOM SAMPLING: Pool se seedha koi bhi 6 valid products uthao
            const randomProducts = await Product.aggregate([
                { $match: { price: { $gt: 0 }, originalPrice: { $in: [0, null] } } }, 
                { $sample: { size: 6 } }
            ]);

            // 3. BULK UPDATE: Nayi temporary discounts ko bina kisi query error ke single batch mein save karo
            if (randomProducts.length > 0) {
                const updateOps = randomProducts.map((product) => {
                    const basePrice = Number(product.price);
                    const randomDiscount = Math.floor(Math.random() * (40 - 15 + 1)) + 15; // 15% to 40%
                    const discountedPrice = Math.round(basePrice * (1 - randomDiscount / 100));

                    return {
                        updateOne: {
                            filter: { _id: product._id },
                            update: {
                                $set: {
                                    originalPrice: basePrice,
                                    price: discountedPrice
                                }
                            }
                        }
                    };
                });
                await Product.bulkWrite(updateOps);
            }
            
            console.log(`🎰 Successfully generated ${randomProducts.length} diverse deals via BulkWrite.`);
            return NextResponse.json({ success: true, message: "Deals generated successfully!" });
        }

        // 4. Normal request par frontend ke liye live discounted products nikalna
        const validDeals = await Product.find({ originalPrice: { $gt: 0 } }).lean();

        return NextResponse.json({ 
            success: true, 
            products: validDeals,
            count: validDeals.length 
        });

    } catch (error: any) {
        console.error("❌ Deals API Core Error:", error.message);
        return NextResponse.json({ 
            success: false, 
            error: "Internal Server Error",
            details: error.message 
        }, { status: 500 });
    }
}