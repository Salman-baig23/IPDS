import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import User from "@/models/User";

export async function POST(req: Request) {
  try {
    await connectDB();
    const { email } = await req.json();


    const user = await User.findOne({ email });

   
    if (!user) {
      return NextResponse.json(
        { message: "We couldn't find an account with that email." },
        { status: 404 }
      );
    }

 
    return NextResponse.json({
      success: true,
      hasPhone: !!user.phoneNumber, 
      maskedPhone: user.phoneNumber ? maskPhoneNumber(user.phoneNumber) : null
    }, { status: 200 });

  } catch (error) {
    console.error("Identify Error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}


function maskPhoneNumber(phone: string) {
  if (!phone || phone.length < 5) return "****";
  const visibleDigits = 3;
  return phone.slice(0, 3) + "*******" + phone.slice(-3);
}