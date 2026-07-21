import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import User from "@/models/User";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
  try {
  
    const body = await req.json();
    const { firstName, lastName, gender, password, confirmPassword, phoneNumber } = body;
    let { email } = body;

 
    if (!firstName || !lastName || !gender || !email || !password || !confirmPassword || !phoneNumber) {
      return NextResponse.json(
        { success: false, message: "All fields including mobile number are required." },
        { status: 200 } // Always 200
      );
    }

  
    email = email.toLowerCase();


    if (!email.endsWith("@ipds.com")) {
      return NextResponse.json(
        { success: false, message: "Access Denied: Only official @ipds.com emails are allowed." },
        { status: 200 }
      );
    }


    if (password !== confirmPassword) {
      return NextResponse.json(
        { success: false, message: "Passwords do not match." },
        { status: 200 }
      );
    }

 
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    if (!passwordRegex.test(password)) {
      return NextResponse.json(
        { success: false, message: "Weak Password! Use 8+ chars, 1 Uppercase, 1 Number & 1 Symbol." },
        { status: 200 }
      );
    }

 
    await connectDB();

   
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        { success: false, message: "This email is already registered." },
        { status: 200 }
      );
    }

    
    const normalize = (phone: string) => phone?.replace(/\D/g, "") || "";
    const normalizedPhone = normalize(phoneNumber);

    const existingPhone = await User.findOne({ 
        phoneNumber: { $regex: new RegExp(normalizedPhone + "$") } 
    });
    
    if (existingPhone) {
        return NextResponse.json(
            { success: false, message: "This phone number is already linked to another account." },
            { status: 200 }
        );
    }

    
    const hashedPassword = await bcrypt.hash(password, 12);

    +
    await User.create({
      firstName,
      lastName,
      gender,
      email,
      password: hashedPassword,
      phoneNumber: normalizedPhone, 
      provider: "credentials",
      role: "user"
    });

    // 11. Success Response
    return NextResponse.json(
      { success: true, message: "Account created successfully!" },
      { status: 200 }
    );

  } catch (error: any) {
    console.error("❌ Registration Error:", error);
    return NextResponse.json(
      { success: false, message: "Internal Server Error", error: error.message },
      { status: 200 }
    );
  }
}