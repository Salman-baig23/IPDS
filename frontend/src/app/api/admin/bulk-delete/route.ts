import { NextResponse, NextRequest } from "next/server";
import connectDB from "@/lib/db";
import Product from "@/models/Product";

// 🚀 YE RAHI MAGIC LINE: API ko strictly on-demand (dynamic) banati hai
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
    try {
        await connectDB();
        const { type } = await req.json();

        let deleteQuery = {};

        
        if (type === 'price') {
            deleteQuery = { 
                $or: [
                    { price: 0 }, 
                    { price: { $exists: false } }, 
                    { price: null }
                ] 
            };
        } 
       
        else if (type === 'image') {
            deleteQuery = { 
                $or: [
                    { image: "" }, 
                    { image: null }, 
                    { image: "undefined" }, 
                    { image: "/placeholder.png" },
                    { image: { $regex: /^data:image/i } }, 
                    { image: { $regex: /fa_9e47c1|no-image|img-coming-soon|default-product|white-placeholder/i } } 
                ] 
            };
        } 
     
        else if (type === 'link') {
            deleteQuery = { 
                $or: [
                    { link: "" }, 
                    { link: null }, 
                    { link: "undefined" },
                    { link: { $not: /^http/ } }
                ] 
            };
        } 
        else {
            return NextResponse.json({ success: false, message: "Invalid delete type" }, { status: 400 });
        }

        
        const result = await Product.deleteMany(deleteQuery);

        console.log(`🔥 Bulk Delete: Removed ${result.deletedCount} items of type ${type}`);

        return NextResponse.json({ 
            success: true, 
            deletedCount: result.deletedCount,
            message: `${result.deletedCount} items cleaned based on schema defaults.`
        });

    } catch (error: any) {
        console.error("Bulk Delete API Error:", error);
        return NextResponse.json({ success: false, message: error.message }, { status: 500 });
    }
}