import bcrypt from 'bcryptjs';
import User from '@/models/User';
import connectDB from '@/lib/db';
import { NextResponse } from "next/server";

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { phoneNumber, otp, newPassword, action } = body;
        
        await connectDB();

        const normalize = (phone: string) => phone?.replace(/\D/g, "") || "";
        const normalizedPhone = normalize(phoneNumber);

        const user = await User.findOne({
            phoneNumber: { $regex: new RegExp(normalizedPhone + "$") }
        }).select("+password +passwordResetCode +passwordResetExpires +otpAttempts +lockUntil");

        if (!user) {
            return NextResponse.json({ 
                success: false, 
                error: "No account found with this number." 
            }, { status: 200 });
        }

       
        if (user.lockUntil && user.lockUntil > new Date()) {
            const diffInMs = user.lockUntil.getTime() - Date.now();
            const diffInMinutes = Math.ceil(diffInMs / 1000 / 60);
            const diffInHours = Math.ceil(diffInMs / 1000 / 60 / 60);

            let waitMsg = "";
            if (diffInMs > 60 * 60 * 1000) {
                waitMsg = `${diffInHours} hours`;
            } else {
                waitMsg = `${diffInMinutes} minute(s)`;
            }

            return NextResponse.json({ 
                success: false,
                error: `Too many failed attempts. Please try again after ${waitMsg}.` 
            }, { status: 200 });
        }

        
        if (action === 'REQUEST_OTP') {
            const generatedOTP = Math.floor(100000 + Math.random() * 900000).toString();
            
            user.passwordResetCode = generatedOTP; 
            user.passwordResetExpires = new Date(Date.now() + 10 * 60 * 1000); 
            user.otpAttempts = 0; 
            await user.save();

            console.log(`\n🔑 RECOVERY OTP: ${generatedOTP} FOR: ${normalizedPhone}\n`);
            return NextResponse.json({ success: true, message: "OTP sent successfully!" }, { status: 200 });
        }

  
        if (action === 'VERIFY_OTP') {
            if (user.passwordResetCode !== otp || new Date() > user.passwordResetExpires) {
                user.otpAttempts = (user.otpAttempts || 0) + 1;

                let lockTime = 0;
                let errorMsg = "Incorrect OTP code!";

                if (user.otpAttempts >= 12) {
                    lockTime = 24 * 60 * 60 * 1000; 
                    errorMsg = "Security limit reached! Account locked for 24 hours.";
                } 
                else if (user.otpAttempts === 9) {
                    lockTime = 30 * 60 * 1000; 
                    errorMsg = "9 failed attempts! Please try again after 30 minutes.";
                }
                else if (user.otpAttempts === 6) {
                    lockTime = 5 * 60 * 1000; 
                    errorMsg = "6 failed attempts! Please try again after 5 minutes.";
                }
                else if (user.otpAttempts === 3) {
                    lockTime = 1 * 60 * 1000; 
                    errorMsg = "3 failed attempts! Please try again after 1 minute.";
                }

                if (lockTime > 0) {
                  
                    user.passwordResetCode = undefined;
                    user.passwordResetExpires = undefined;

                    user.lockUntil = new Date(Date.now() + lockTime);
                    await user.save();
                    return NextResponse.json({ success: false, error: errorMsg }, { status: 200 });
                }

                await user.save();
                const triesLeft = 3 - (user.otpAttempts % 3);
                return NextResponse.json({ 
                    success: false,
                    error: `Incorrect OTP! You have ${triesLeft} attempt(s) remaining.` 
                }, { status: 200 });
            }
            return NextResponse.json({ success: true, message: "OTP Verified!" }, { status: 200 });
        }

        
        if (action === 'RESET_PASSWORD') {

            const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
            if (!passwordRegex.test(newPassword)) {
                return NextResponse.json({ 
                    success: false,
                    error: "Password must be at least 8 characters long, include an uppercase letter, a number, and a special character (e.g., Senior@23)." 
                }, { status: 200 });
            }

            
            const isMatch = await bcrypt.compare(newPassword, user.password);
            if (isMatch) {
                return NextResponse.json({ 
                    success: false,
                    error: "You have used this password before. Please choose a different one." 
                }, { status: 200 });
            }

          
            if (user.passwordResetCode !== otp || new Date() > user.passwordResetExpires) {
                user.otpAttempts = (user.otpAttempts || 0) + 1;

                let lockTime = 0;
                let errorMsg = "Incorrect OTP code!";

                if (user.otpAttempts >= 12) {
                    lockTime = 24 * 60 * 60 * 1000; 
                    errorMsg = "Security limit reached! Account locked for 24 hours.";
                } 
                else if (user.otpAttempts === 9) {
                    lockTime = 30 * 60 * 1000; 
                    errorMsg = "9 failed attempts! Please try again after 30 minutes.";
                }
                else if (user.otpAttempts === 6) {
                    lockTime = 5 * 60 * 1000; 
                    errorMsg = "6 failed attempts! Please try again after 5 minutes.";
                }
                else if (user.otpAttempts === 3) {
                    lockTime = 1 * 60 * 1000; 
                    errorMsg = "3 failed attempts! Please try again after 1 minute.";
                }

                if (lockTime > 0) {
                   
                    user.passwordResetCode = undefined;
                    user.passwordResetExpires = undefined;

                    user.lockUntil = new Date(Date.now() + lockTime);
                    await user.save();
                    return NextResponse.json({ success: false, error: errorMsg }, { status: 200 });
                }

                await user.save();
                const triesLeft = 3 - (user.otpAttempts % 3);
                return NextResponse.json({ 
                    success: false,
                    error: `Incorrect OTP! You have ${triesLeft} attempt(s) remaining before the next lock.` 
                }, { status: 200 });
            }

            const hashedPassword = await bcrypt.hash(newPassword, 12);
            user.password = hashedPassword;
            
            user.passwordResetCode = undefined;
            user.passwordResetExpires = undefined;
            user.otpAttempts = 0;
            user.lockUntil = undefined;
            await user.save();

            return NextResponse.json({ success: true, message: "Password updated successfully!" }, { status: 200 });
        }

        return NextResponse.json({ success: false, error: "Invalid action" }, { status: 200 });

    } catch (error) {
        console.error("Auth Error:", error);
        return NextResponse.json({ success: false, error: "Internal Server Error" }, { status: 200 });
    }
}