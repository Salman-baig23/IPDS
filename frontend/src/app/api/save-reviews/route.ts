import { NextResponse, NextRequest } from "next/server";
import puppeteer from "puppeteer";
import connectDB from "@/lib/db";
import Product from "@/models/Product";

export const dynamic = "force-dynamic";


const launchOptions = {
    headless: true, 
    defaultViewport: null,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--start-maximized']
};


async function autoScroll(page: any) {
    await page.evaluate(async () => {
        await new Promise<void>((resolve) => {
            let totalHeight = 0;
            const distance = 400;
            const timer = setInterval(() => {
                const scrollHeight = document.body.scrollHeight;
                window.scrollBy(0, distance);
                totalHeight += distance;
                if (totalHeight >= scrollHeight || totalHeight > 6000) {
                    clearInterval(timer);
                    resolve();
                }
            }, 250);
        });
    });
}


async function getDarazReviews(url: string) {
    console.log(`🟢 Daraz: Browser Opening...`);
    let browser;
    try {
        browser = await puppeteer.launch(launchOptions);
        const page = await browser.newPage();
        await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
        
        await page.goto(url, { waitUntil: "networkidle2", timeout: 90000 });
        await autoScroll(page);
        await page.waitForSelector('.pdp-mod-review', { timeout: 10000 }).catch(() => {});

        const reviews = await page.evaluate(() => {
            const texts: string[] = [];
            [".review-content-sl", ".item-content", ".content"].forEach(sel => {
                document.querySelectorAll(sel).forEach(el => {
                    const t = (el as HTMLElement).innerText.trim();
                    if(t.length > 5 && !t.includes("Verified Purchase") && !texts.includes(t)) {
                        texts.push(t);
                    }
                });
            });
            return texts.slice(0, 20);
        });

        await browser.close();
        return reviews;
    } catch (error) {
        if(browser) await browser.close();
        return [];
    }
}


async function getEbayReviews(url: string) {
    console.log(`🔵 eBay: Browser Opening...`);
    let browser;
    try {
        browser = await puppeteer.launch(launchOptions || { 
            headless: true, 
            args: ["--no-sandbox"] 
        });

        const page = await browser.newPage();
        await page.setUserAgent("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/110.0.0.0 Safari/537.36");

        await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });

        // --- RELOAD LOGIC START ---
        const title = await page.title();
        // Naya addition: Page ka body text bhi nikal rahe hain bina purani logic chhere
        const pageText = await page.evaluate(() => document.body.innerText).catch(() => "");

        // Purani logic bilkul wahi hai, bas 'Error Page' aur 'Something went wrong' ki conditions add ki hain
        if (
            title.includes("Access Denied") || 
            title.includes("Error Page") || 
            pageText.includes("Something went wrong on our end")
        ) {
            console.log("⚠️ Access Denied or eBay Block Page! Reloading page...");
            await new Promise(r => setTimeout(r, 3000)); // 3 second ka intezar reload se pehle
            await page.reload({ waitUntil: "domcontentloaded" });
        }
        // --- RELOAD LOGIC END ---

        try {
            await page.waitForSelector(".fdbk-container__details__comment, .review-item-content", { timeout: 10000 });
        } catch (e) {
            console.log("⚠️ No reviews found within timeout.");
        }

        if (typeof autoScroll === "function") {
            await autoScroll(page);
        }

        const reviews = await page.evaluate(() => {
            const texts: string[] = [];
            const elements = document.querySelectorAll(".fdbk-container__details__comment, .review-item-content");
            elements.forEach(el => {
                const t = (el as HTMLElement).innerText.trim();
                if (t.length > 5 && !texts.includes(t)) {
                    texts.push(t);
                }
            });
            return texts.slice(0, 20);
        });

        await browser.close();
        console.log(`✅ eBay: Found ${reviews.length} review strings.`);
        return reviews; 

    } catch (error) {
        console.error("❌ eBay Scraper Error:", error);
        if (browser) await browser.close();
        return [];
    }
}

export async function getFlipkartReviews(url: string): Promise<string[]> {
   
    let reviewsUrl = url.includes('/p/') ? url.replace('/p/', '/product-reviews/') : url;
    
    console.log(`🟠 Flipkart: Analyzing ${reviewsUrl}...`);
    let browser;
    
    try {
      
        browser = await puppeteer.launch({ headless: true });
        const page = await browser.newPage();
        
        await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36');

        await page.goto(reviewsUrl, { waitUntil: "domcontentloaded", timeout: 60000 });
        
        await new Promise(r => setTimeout(r, 20000));
        await page.keyboard.press('Escape');

      
        await autoScroll(page);

      
        const reviews = await page.evaluate(() => {
            const results: string[] = [];
            
          
            const listContainer = document.querySelector("#container > div > div.HaReuk > div > div > div > div > div > div > div > div > div > div.ltwm06 > div");

            if (listContainer) {
            
                const cards = Array.from(listContainer.children);

                cards.forEach((card) => {
                 
                  
                    const spans = Array.from(card.querySelectorAll('span'));
                    
                    let bestText = "";
                    spans.forEach(s => {
                        const txt = s.innerText.trim();
                        
                   
                        if (txt.length > 5 && 
                            !txt.includes("★") && 
                            !txt.includes("Verified Purchase") && 
                            !txt.includes("Flipkart Customer") &&
                            !txt.includes("Helpful") &&
                            !txt.includes("Review for:")) {
                            
                            
                            if (txt.length > bestText.length) {
                                bestText = txt;
                            }
                        }
                    });

                    if (bestText && !results.includes(bestText)) {
                        results.push(bestText);
                    }
                });
            }
            return results;
        });

        await browser.close();
        console.log(`✅ Success: Found ${reviews.length} reviews for your AI platform!`);
        return reviews; 

    } catch (error) {
        console.error("❌ Flipkart Scraper Error:", error);
        if (browser) await browser.close();
        return [];
    }
}

export async function POST(req: NextRequest) {
    try {
        await connectDB();
        const body = await req.json();
        const { url, vendor, productId } = body; 

        if (!url || !productId) {
            return NextResponse.json({ success: false, error: "Missing Data" });
        }

        console.log(`📥 Process Started for: ${vendor}`);

        let rawReviews: string[] = [];

        if (vendor.toLowerCase().includes("daraz")) rawReviews = await getDarazReviews(url);
        else if (vendor.toLowerCase().includes("flipkart")) rawReviews = await getFlipkartReviews(url);
        else if (vendor.toLowerCase().includes("ebay")) rawReviews = await getEbayReviews(url);

        // Fallback Logic
        

       
        const reviewObjects = rawReviews.map((str: string) => ({
            text: str,
            likes: [], 
            userComments: [] 
        }));

        const updatedProduct = await Product.findByIdAndUpdate(
            productId,
            { realReviews: reviewObjects },
            { new: true } 
        );

    
        return NextResponse.json({ success: true, reviews: updatedProduct.realReviews });

    } catch (error: any) {
        console.error("❌ API Error:", error.message);
        return NextResponse.json({ success: false, error: error.message });
    }
}