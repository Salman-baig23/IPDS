import cron from 'node-cron';

console.log("⏰ IPDS Cron Scheduler Started (TypeScript)...");
console.log("Waiting for the scheduled time...");

// 🕒 CRON TIMINGS:
// '0 0 * * *' -> Har raat thik 12:00 AM baje chalega
// '* * * * *' -> Har 1 minute baad chalega (Sirf Testing ke liye)

cron.schedule('* * * * *', async () => {
    console.log("\n🚀 [AUTO-PILOT] Running Daily Price Drop Check...");
    
    try {
        const response = await fetch('http://localhost:3000/api/cron/price-alerts');
        const data = await response.json();
        
        console.log("✅ Cron Job Success:", data);
    } catch (error: any) {
        console.error("❌ Cron Job Failed. Check if Next.js server is running.", error.message);
    }
});