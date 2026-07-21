import { NextResponse, NextRequest } from "next/server";
import puppeteer from "puppeteer";

export const dynamic = "force-dynamic";


const launchOptions = {
    headless: true,
    defaultViewport: null,
    slowMo: 50,
    args: [
        '--no-sandbox', 
        '--disable-setuid-sandbox', 
        '--start-maximized',
        '--disable-gpu', 
        '--disable-blink-features=AutomationControlled' 
    ]
};

async function autoScroll(page: any) {
    await page.evaluate(async () => {
        await new Promise<void>((resolve) => {
            let totalHeight = 0;
            const distance = 150;
            const timer = setInterval(() => {
                const scrollHeight = document.body.scrollHeight;
                window.scrollBy(0, distance);
                totalHeight += distance;
          
                if (totalHeight >= scrollHeight || totalHeight > 5000) { 
                    clearInterval(timer);
                    resolve();
                }
            }, 100);
        });
    });
}


async function getDarazReviews(url: string) {
    console.log(`🟢 Daraz: Launching Browser for ${url}...`);
    let browser;
    try {
        browser = await puppeteer.launch(launchOptions);
        const page = await browser.newPage();
        
        
        await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');

        
        await page.goto(url, { waitUntil: "networkidle2", timeout: 60000 });

        
        console.log("⏳ Waiting 5s for page load & Captcha check...");
        await new Promise(r => setTimeout(r, 5000));

       
        console.log("📜 Scrolling to load reviews...");
        await autoScroll(page);

       
        const reviews = await page.evaluate(() => {
            const texts: string[] = [];
            
           
            const selectors = [
                ".review-content-sl", 
                ".item-content",      
                ".mod-reviews .content" 
            ];

            document.querySelectorAll(selectors.join(",")).forEach(el => {
                const text = (el as HTMLElement).innerText.trim();
               
                if (text.length > 5 && !text.includes("Verified Purchase")) {
                    texts.push(text);
                }
            });

    
            if (texts.length === 0) {
                const desc = document.querySelector(".pdp-product-highlights")?.textContent;
                if (desc) texts.push(`(No Reviews, Description): ${desc.substring(0, 150)}...`);
            }

            return texts.slice(0, 20);
        });

        await browser.close();
        return reviews.length > 0 ? reviews : ["No reviews found (try solving captcha manually if appeared)."];

    } catch (error: any) {
        if (browser) await browser.close();
        return [`Error: ${error.message}`];
    }
}


async function getEbayReviews(url: string) {
    console.log(`🟢 eBay: Launching Browser for ${url}...`);
    let browser;
    try {
        browser = await puppeteer.launch(launchOptions);
        const page = await browser.newPage();
        await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');

        await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
        
        // --- NAYA RELOAD LOGIC START ---
        const title = await page.title();
        if (title.includes("Access Denied")) {
            console.log("⚠️ Access Denied! Reloading page...");
            await new Promise(r => setTimeout(r, 3000)); // 3 second wait
            await page.reload({ waitUntil: "domcontentloaded" });
        }
        // --- RELOAD LOGIC END ---
        
        await autoScroll(page);

        const reviews = await page.evaluate(() => {
            const texts: string[] = [];
            const selectors = [
                ".fdbk-container__details__comment", 
                ".review-item-content",
                ".ebay-review-section-r"
            ];

            document.querySelectorAll(selectors.join(",")).forEach(el => {
                const text = (el as HTMLElement).innerText.trim();
                if(text.length > 5) texts.push(text);
            });

            if(texts.length === 0) {
                const sellerNote = document.querySelector(".x-item-condition-text")?.textContent;
                if(sellerNote) texts.push(`Seller Note: ${sellerNote.trim()}`);
                
                const aboutItem = document.querySelector(".ux-layout-section--features")?.textContent;
                if(aboutItem) texts.push(`Item Info: ${aboutItem.substring(0, 100)}...`);
            }

            return texts.slice(0, 20);
        });

        await browser.close();
        return reviews;

    } catch (error: any) {
        if(browser) await browser.close();
        return [`Error: ${error.message}`];
    }
}

async function getFlipkartReviews(url: string) {
    console.log(`🟠 Flipkart: Launching Browser for ${url}...`);
    let browser;
    try {
        browser = await puppeteer.launch(launchOptions);
        const page = await browser.newPage();
        await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');

        await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
        
        try { await page.waitForSelector('div.t-ZTKy, div._1AtVbE', { timeout: 8000 }); } catch(e) {}

        const reviews = await page.evaluate(() => {
            const texts: string[] = [];
            document.querySelectorAll("div.t-ZTKy, div._1AtVbE, .G4PxIA").forEach(el => {
                const text = (el as HTMLElement).innerText.replace("READ MORE", "").trim();
                if (text.length > 5) texts.push(text);
            });
            return texts.slice(0, 20);
        });

        await browser.close();
        return reviews.length > 0 ? reviews : ["No reviews found or blocked."];

    } catch (error: any) {
        if(browser) await browser.close();
        return [`Error: ${error.message}`];
    }
}


export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { url, vendor } = body;

        console.log(`📥 Request: ${vendor} -> ${url}`);

        if (!url) return NextResponse.json({ success: false, error: "URL Missing" });

        let reviews: string[] = [];

        if (vendor === "Daraz") {
           
            reviews = await getDarazReviews(url);
        } 
        else if (vendor === "Flipkart") {
           
            reviews = await getFlipkartReviews(url);
        }
        else if (vendor === "eBay") {
           
            reviews = await getEbayReviews(url);
        }

        return NextResponse.json({ success: true, reviews });

    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message });
    }
}