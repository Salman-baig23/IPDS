import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

import connectDB from "@/lib/db";
import User from "@/models/User";


export const dynamic = 'force-dynamic';

export async function PUT(req: Request) {
    try {
        await connectDB();
        const session = await getServerSession(authOptions);
        if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

        const body = await req.json();
        const { firstName, lastName, gender, image } = body;

        const updatedUser = await User.findOneAndUpdate(
            { email: session.user?.email },
            { firstName, lastName, gender, image },
            { new: true }
        );

        return NextResponse.json({ message: "Success", user: updatedUser });
    } catch (error: any) {
        return NextResponse.json({ message: error.message }, { status: 500 });
    }
}