import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import User from "@/models/User";

export async function POST(req: Request) {
  try {
    await connectDB();
    const { email } = await req.json();

  
    const user = await User.findOne({ email });

    if (!user) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    if (!user.phoneNumber) {
      return NextResponse.json(
        { message: "No phone number linked to this account." }, 
        { status: 400 }
      );
    }


    const otp = Math.floor(100000 + Math.random() * 900000).toString();


    user.otpCode = otp;
    user.otpExpires = new Date(Date.now() + 10 * 60 * 1000); 
    await user.save();

    
    console.log("========================================");
    console.log(`📱 SMS TO: ${user.phoneNumber}`);
    console.log(`🔐 YOUR OTP CODE: ${otp}`);
    console.log("========================================");

 

    return NextResponse.json({ 
      success: true, 
      message: "OTP sent to your phone number!" 
    }, { status: 200 });

  } catch (error) {
    console.error("OTP Error:", error);
    return NextResponse.json(
      { message: "Failed to send OTP" }, 
      { status: 500 }
    );
  }
}