import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import SearchLog from "@/models/SearchLog";

export async function POST(req: Request) {
    try {
        await connectDB();
        const { query } = await req.json();
        const term = query?.toLowerCase().trim();

        if (!term || term.length < 2) return NextResponse.json({ success: false });

       
        await SearchLog.findOneAndUpdate(
            { keyword: term },
            { 
                $inc: { count: 1 }, 
                $set: { lastSearched: new Date() } 
            },
            { upsert: true, new: true }
        );

        return NextResponse.json({ success: true });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}