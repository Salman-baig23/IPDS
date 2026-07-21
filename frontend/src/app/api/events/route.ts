import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import UserEvent from "@/models/UserEvent";
import axios from "axios";

export async function POST(req: Request) {
    try {
        await connectDB();
        const { userId, productId, actionType } = await req.json();

    
        const event = await UserEvent.create({ userId, productId, actionType });

   
        try {
            await axios.post(`${process.env.PYTHON_SERVER}/api/train`, {
                userId,
                productId,
                actionType
            });
        } catch (mlErr) {
            console.log("ML Service not responding, but event saved locally.");
        }

        return NextResponse.json({ success: true, event });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}