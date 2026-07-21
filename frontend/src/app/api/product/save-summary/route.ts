import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db'; 
import Product from '@/models/Product'; 

export async function POST(req: Request) {
    try {
        const { productId, summary } = await req.json();

        if (!productId || !summary) {
            return NextResponse.json({ success: false, message: 'Missing required data' }, { status: 400 });
        }

        await dbConnect();

       
        const updatedProduct = await Product.findByIdAndUpdate(
            productId,
            { sentimentSummary: summary },
            { new: true } 
        );

        if (!updatedProduct) {
            return NextResponse.json({ success: false, message: 'Product not found' }, { status: 404 });
        }

        return NextResponse.json({ success: true, message: 'AI Summary successfully saved to database' });
        
    } catch (error) {
        console.error('Error saving AI summary:', error);
        return NextResponse.json({ success: false, message: 'Internal Server Error' }, { status: 500 });
    }
}