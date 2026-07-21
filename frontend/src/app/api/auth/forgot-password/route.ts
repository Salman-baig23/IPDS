import User from '@/models/User';
import connectDB from '@/lib/db';

export async function POST(req: Request) {
    try {
        const { phoneNumber } = await req.json();
        await connectDB();

        const user = await User.findOne({ phoneNumber });
        
     
        if (!user) {
            return Response.json({ message: "If account exists, OTP sent." }, { status: 200 });
        }

        
        const otp = Math.floor(100000 + Math.random() * 900000).toString();

        
        user.resetOTP = otp;
        user.resetOTPExpires = new Date(Date.now() + 5 * 60 * 1000); 
        await user.save();

       
        console.log(`[DEBUG] OTP for ${phoneNumber} is: ${otp}`); 
        
       
        
        return Response.json({ success: true, message: "OTP generated successfully!" });
        // -----------------------------------------------

    } catch (err) {
        console.error("OTP Error:", err);
        return Response.json({ error: "Something went wrong" }, { status: 500 });
    }
}