import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db'; 
import Cart from '@/models/Cart';


export async function GET(req: Request) {
  await dbConnect();
  const { searchParams } = new URL(req.url);
  

  const userId = searchParams.get('userId') || "guest_user"; 

  try {
    const cart = await Cart.findOne({ userId });
    
   
    return NextResponse.json({ 
      items: cart ? cart.items : [] 
    }, { status: 200 });
    
  } catch (err) {
    console.error("GET Cart Error:", err);
    return NextResponse.json({ error: "Fetch failed", items: [] }, { status: 500 });
  }
}


export async function POST(req: Request) {
  await dbConnect();
  try {
    const body = await req.json();
    const { userId, items } = body;

    const targetId = userId || "guest_user";

    if (!items) {
      return NextResponse.json({ error: "Items array is required" }, { status: 400 });
    }

    const sanitizedItems = items.map((item: any) => ({
      id: item.id,
      name: item.name,
      price: item.price,
      image: item.image,
      source: item.source,
      quantity: item.quantity,
      link: item.link || ""
    }));

 
    const cart = await Cart.findOneAndUpdate(
      { userId: targetId },
      { items: sanitizedItems }, 
      { upsert: true, new: true }
    );

    return NextResponse.json({ 
      message: "Cart synced successfully", 
      cart 
    }, { status: 200 });

  } catch (err) {
    console.error("POST Sync Error:", err);
    return NextResponse.json({ error: "Sync failed" }, { status: 500 });
  }
}