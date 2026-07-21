import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import User from "@/models/User";

export async function GET(req: Request) {
    try {
        await connectDB();
        const url = new URL(req.url);
        const userId = url.searchParams.get("userId");

        if (!userId) return NextResponse.json({ success: false, message: "User ID required" }, { status: 400 });

        const user = await User.findById(userId).select("viewedProducts").lean();

        if (!user) return NextResponse.json({ success: false, message: "User not found" }, { status: 404 });

        return NextResponse.json({ success: true, user });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}