export const dynamic = "force-dynamic"; 

import { NextResponse, NextRequest } from "next/server";
import connectDB from "@/lib/db";
import User from "@/models/User";
import { getToken } from "next-auth/jwt"; 
import bcrypt from "bcryptjs";


async function getAdminSession(req: NextRequest) {
    try {
        const token = await getToken({ 
            req, 
            secret: process.env.NEXTAUTH_SECRET 
        });

      
        if (token && !token.role) {
            await connectDB();
            const dbUser = await User.findOne({ email: token.email }).select("role").lean();
            if (dbUser) token.role = dbUser.role;
        }

        console.log("🔍 API Security Check - Role:", token?.role);

        if (token && (token.role === "admin" || token.role === "primary_admin")) {
            return { user: token }; 
        }
        return null;
    } catch (err) {
        console.error("❌ Auth Helper Error:", err);
        return null;
    }
}


export async function GET(request: NextRequest) {
    try {
        await connectDB();
        const session = await getAdminSession(request);

        if (!session) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }

        const users = await User.find({}).sort({ createdAt: -1 }).lean();
        return NextResponse.json({ success: true, users });
    } catch (error: any) {
        return NextResponse.json({ success: false, message: "Server Error" }, { status: 500 });
    }
}


export async function PATCH(request: NextRequest) {
    try {
        await connectDB();
        const session = await getAdminSession(request);
        if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

        const body = await request.json().catch(() => null);
        if (!body) return NextResponse.json({ message: "Invalid JSON" }, { status: 400 });

        const { userId, newRole, newPassword } = body;

       
        if (session.user.id === userId) return NextResponse.json({ message: "Self-change forbidden" }, { status: 400 });

        const updateData: any = {};

        if (newRole) {
            const targetUser = await User.findById(userId);
           
            const currentUserRole = session.user.role;

          
            if (targetUser?.role === "primary_admin" && currentUserRole !== "primary_admin") {
                return NextResponse.json({ message: "Cannot modify Super Admin" }, { status: 403 });
            }
            if (newRole === "primary_admin" && currentUserRole !== "primary_admin") {
                return NextResponse.json({ message: "Only Super Admin can promote" }, { status: 403 });
            }
            updateData.role = newRole;
        }

        if (newPassword) {
            updateData.password = await bcrypt.hash(newPassword, 10);
        }

        await User.findByIdAndUpdate(userId, updateData);
        return NextResponse.json({ success: true, message: "Updated successfully" });
    } catch (error: any) {
        return NextResponse.json({ success: false, message: error.message }, { status: 500 });
    }
}


export async function DELETE(request: NextRequest) {
    try {
        await connectDB();
        const session = await getAdminSession(request);
        if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

        const { userId } = await request.json().catch(() => ({}));
        const targetUser = await User.findById(userId);
        
    
        if (targetUser?.role === "primary_admin" && session.user.role !== "primary_admin") {
            return NextResponse.json({ message: "Cannot delete Super Admin" }, { status: 403 });
        }

        await User.findByIdAndDelete(userId);
        return NextResponse.json({ success: true });
    } catch (error: any) {
        return NextResponse.json({ success: false }, { status: 500 });
    }
}