import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Product from "@/models/Product";
import User from "@/models/User"; 
import Wishlist from "@/models/Wishlist"; 
import { sendPriceDropEmail } from "@/lib/mailer";

export async function GET(req: Request) {
    try {
        await connectDB();
        
       
        const discountedProducts = await Product.find({
            $expr: { $lt: ["$price", "$originalPrice"] }
        }).lean();

        if (discountedProducts.length === 0) {
            return NextResponse.json({ message: "No price drops found today." });
        }

        let emailsSent = 0;

      
        for (const product of discountedProducts) {
            const prodIdStr = String(product._id);

       
            const usersFromEmbedded = await User.find({ 
                "wishlist.productId": prodIdStr 
            }).lean();

          
            const standaloneWishlists = await Wishlist.find({
                "products.productId": prodIdStr
            }).lean();
            
         
            const standaloneUserIds = standaloneWishlists.map(w => w.userId);
            const usersFromStandalone = await User.find({
                _id: { $in: standaloneUserIds }
            }).lean();

           
            const allInterestedUsers = [...usersFromEmbedded, ...usersFromStandalone];
            const uniqueUsers = Array.from(new Map(allInterestedUsers.map(u => [u.email, u])).values());

            for (const user of uniqueUsers) {
                const productUrl = `${process.env.NEXT_PUBLIC_BASE_URL}/product/details?id=${product._id}`;
                
            
                const userName = user.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : "Valued User";

                await sendPriceDropEmail(
                    user.email,
                    userName,
                    product.title,
                    product.originalPrice,
                    product.price,
                    productUrl
                );
                emailsSent++;
            }
        }

        return NextResponse.json({ 
            success: true, 
            message: `Cron job completed. Sent ${emailsSent} alerts.`,
            productsChecked: discountedProducts.length
        });

    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}