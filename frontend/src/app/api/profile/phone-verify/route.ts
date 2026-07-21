import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import User from "@/models/User";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth"; 

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    
    const { otp, isSecurityCheck } = await req.json();
    await connectDB();

    const user = await User.findOne({ 
      email: session.user.email 
    }).select("+otpCode +otpExpires +tempPhoneNumber"); 

    if (!user) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

  
    if (!user.otpCode || user.otpCode !== otp) {
      return NextResponse.json({ message: "Invalid OTP Code" }, { status: 400 });
    }

    if (!user.otpExpires || new Date() > user.otpExpires) {
      return NextResponse.json({ message: "OTP has expired. Please request a new one." }, { status: 400 });
    }

  
    if (isSecurityCheck) {
       
        console.log("✅ Security Verification Successful for:", user.email);
    } else {
      
        if (!user.tempPhoneNumber) {
            return NextResponse.json({ message: "No pending number change found." }, { status: 400 });
        }
        
        user.phoneNumber = user.tempPhoneNumber;
    
        user.isPhoneVerified = true; 
        user.tempPhoneNumber = undefined;
    }
    
   
    user.otpCode = undefined;
    user.otpExpires = undefined;
    
    await user.save();

    return NextResponse.json({ 
        success: true, 
        message: isSecurityCheck ? "Identity verified!" : "Phone number updated successfully!" 
    });

  } catch (error) {
    console.error("Verification Error:", error);
    return NextResponse.json({ message: "Server Error" }, { status: 500 });
  }
}