import nodemailer from 'nodemailer';

export const sendPriceDropEmail = async (userEmail: string, userName: string, productTitle: string, oldPrice: number, newPrice: number, productLink: string) => {
    try {
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER, 
                pass: process.env.EMAIL_PASS  
            }
        });

        const mailOptions = {
            from: `"IPDS Alerts" <${process.env.EMAIL_USER}>`,
            to: userEmail,
            subject: `🎉 Price Drop Alert: ${productTitle.substring(0, 30)}...`,
            html: `
                <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f8fafc; border-radius: 10px;">
                    <h2 style="color: #1e293b;">Hi ${userName},</h2>
                    <p style="color: #475569; font-size: 16px;">Good news! A product in your wishlist has dropped in price.</p>
                    
                    <div style="background-color: white; padding: 15px; border-radius: 8px; border: 1px solid #e2e8f0; margin: 20px 0;">
                        <h3 style="color: #0f172a; margin-top: 0;">${productTitle}</h3>
                        <p style="font-size: 18px;">
                            <span style="color: #94a3b8; text-decoration: line-through;">Rs. ${oldPrice}</span> 
                            <strong style="color: #10b981; margin-left: 10px; font-size: 22px;">Rs. ${newPrice}</strong>
                        </p>
                        <a href="${productLink}" style="display: inline-block; background-color: #4f46e5; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; font-weight: bold; margin-top: 10px;">View Product</a>
                    </div>
                    
                    <p style="color: #64748b; font-size: 12px;">This is an automated alert from your IPDS Tracker.</p>
                </div>
            `
        };

        await transporter.sendMail(mailOptions);
        return true;
    } catch (error) {
        console.error("Email sending failed:", error);
        return false;
    }
};