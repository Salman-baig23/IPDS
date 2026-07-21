import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import connectDB from "@/lib/db";
import User from "@/models/User";
import bcrypt from "bcryptjs";

export async function PUT(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) return NextResponse.json({ message: "Not Authorized" }, { status: 401 });

        const { oldPassword, newPassword } = await req.json();

       
        if (!oldPassword || !newPassword) {
            return NextResponse.json({ message: "Both fields are required" }, { status: 400 });
        }

      
      
        const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;

        if (!strongPasswordRegex.test(newPassword)) {
            return NextResponse.json({ 
                message: "Password is too weak!(It must contain at least 8 characters, including 1 uppercase letter, 1 number, and 1 special character)" 
            }, { status: 400 });
        }

        await connectDB();

        const user = await User.findOne({ email: session.user?.email }).select("+password");
        if (!user) return NextResponse.json({ message: "User not found" }, { status: 404 });

        if (!user.password) {
            return NextResponse.json({ message: "Google accounts cannot change password" }, { status: 400 });
        }

        const isMatch = await bcrypt.compare(oldPassword, user.password);
        if (!isMatch) return NextResponse.json({ message: "Current password is wrong" }, { status: 400 });

        user.password = await bcrypt.hash(newPassword, 10);
        await user.save();

        return NextResponse.json({ message: "Password updated successfully!" });

    } catch (error: any) {
        return NextResponse.json({ message: error.message }, { status: 500 });
    }
}