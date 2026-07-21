import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Product from "@/models/Product";

export const dynamic = "force-dynamic";

export async function GET() {
    try {
        await connectDB();

    
        const badImageQuery = { 
            $or: [
                { image: "" }, 
                { image: null }, 
                { image: "undefined" },
                { image: "/placeholder.png" },
                { image: { $regex: /^data:image/i } }, 
                { image: { $regex: /fa_9e47c1|no-image|img-coming-soon|default-product/i } } 
            ] 
        };

        const badQuery = {
            $or: [
                { price: 0 }, { price: null },
                ...badImageQuery.$or,
                { link: "" }, { link: null }, { link: "undefined" }, { link: { $not: /^http/ } }
            ]
        };

        const stats = {
            total: await Product.countDocuments({}),
            zeroPrice: await Product.countDocuments({ $or: [{ price: 0 }, { price: null }] }),
            missingPic: await Product.countDocuments(badImageQuery),
            missingLink: await Product.countDocuments({ $or: [{ link: "" }, { link: null }, { link: "undefined" }, { link: { $not: /^http/ } }] }),
        };

        const problematicItems = await Product.find(badQuery).select("title price image link source").limit(100);

        return NextResponse.json({ success: true, stats, products: problematicItems });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message });
    }
}