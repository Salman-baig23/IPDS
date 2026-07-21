import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import User from "@/models/User";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth"; 

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const { newPhoneNumber, isSecurityCheck } = await req.json();
    await connectDB();

    const currentUser = await User.findOne({ email: session.user.email });

    const normalize = (phone: string) => phone?.replace(/\D/g, "") || "";

    if (!isSecurityCheck && newPhoneNumber) {
        const normalizedNew = normalize(newPhoneNumber);
        const normalizedOld = normalize(currentUser?.phoneNumber || "");

        if (normalizedOld === normalizedNew) {
            return NextResponse.json({ 
                message: "This number is already linked to your account. Please enter a different number." 
            }, { status: 400 });
        }
    }

    let targetNumber = newPhoneNumber;
    let updateData: any = {};

    if (isSecurityCheck && currentUser?.phoneNumber) {
        targetNumber = currentUser.phoneNumber;
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        updateData = {
            otpCode: otp,
            otpExpires: new Date(Date.now() + 10 * 60 * 1000)
        };
    } else {
     
        const normalizedNewForSearch = normalize(newPhoneNumber);
        const existingUser = await User.findOne({ 
            phoneNumber: { $regex: new RegExp(normalizedNewForSearch) } 
        });

        if (existingUser) {
          return NextResponse.json({ message: "This phone number is already linked to another account." }, { status: 400 });
        }

        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        updateData = {
            tempPhoneNumber: newPhoneNumber,
            otpCode: otp,
            otpExpires: new Date(Date.now() + 10 * 60 * 1000)
        };
    }

    await User.findOneAndUpdate({ email: session.user.email }, updateData);

    console.log("========================================");
    console.log(`📱 ${isSecurityCheck ? 'SECURITY' : 'UPDATE'} REQUEST`);
    console.log(`📞 Target: ${targetNumber}`);
    console.log(`🔐 OTP: ${updateData.otpCode}`);
    console.log("========================================");

    return NextResponse.json({ success: true, message: "OTP sent successfully" });

  } catch (error) {
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}