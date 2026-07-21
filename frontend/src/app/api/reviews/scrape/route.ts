import { NextResponse, NextRequest } from "next/server";
import puppeteer from "puppeteer";

export const dynamic = "force-dynamic";


const LAUNCH_ARGS = [
    '--no-sandbox',
    '--disable-setuid-sandbox',
    '--disable-blink-features=AutomationControlled',
    '--start-maximized',
];

async function applyStealth(page: any) {
    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36');
    await page.evaluateOnNewDocument(() => {
        Object.defineProperty(navigator, 'webdriver', { get: () => false });
    });
}


async function scrapeDarazReviews(url: string, browser: any) {
    const page = await browser.newPage();
    await applyStealth(page);
    await page.goto(url, { waitUntil: "networkidle2", timeout: 60000 });

    for (let i = 0; i < 15; i++) {
        await page.mouse.wheel({ deltaY: 400 });
        await new Promise(r => setTimeout(r, 300));
    }

    const reviews = await page.evaluate(() => {
        const items: any[] = [];
       
        const reviewCards = document.querySelectorAll('.item'); 
        
        reviewCards.forEach((card: any) => {
            try {
                const content = card.querySelector('.content')?.innerText || "";
                const author = card.querySelector('.middle')?.innerText || "Daraz User";
                const rating = card.querySelectorAll('img[src*="star"]').length || 5;
                const date = card.querySelector('.title')?.innerText || "";

                if (content.length > 5) {
                    items.push({
                        _id: `rev-dz-${Math.random().toString(36).substr(2, 5)}`,
                        author: author.trim(),
                        rating: rating,
                        text: content.trim(),
                        date: date,
                        source: "Daraz"
                    });
                }
            } catch (e) {}
        });
        return items.slice(0, 20); 
    });
    
    await page.close();
    return reviews;
}


async function scrapeFlipkartReviews(url: string, browser: any) {
  
    let reviewsUrl = url.includes('/p/') ? url.replace('/p/', '/product-reviews/') : url;
    console.log(`🟠 Flipkart: Analyzing Structural Path at ${reviewsUrl}...`);
    
    const page = await browser.newPage();
    await applyStealth(page); 

    try {
    
        await page.goto(reviewsUrl, { waitUntil: "networkidle2", timeout: 60000 });

   
        await new Promise(r => setTimeout(r, 10000));
        await page.keyboard.press('Escape');

    
        await page.evaluate(async () => {
            window.scrollBy(0, 1000);
            await new Promise(r => setTimeout(r, 8000));
        });

      
        const reviews = await page.evaluate(() => {
            const items: any[] = [];
        
            const listContainer = document.querySelector("#container > div > div.HaReuk > div > div > div > div > div > div > div > div > div > div.ltwm06 > div");

            if (listContainer) {
              
                const cards = Array.from(listContainer.children);

                cards.forEach((card) => {
                
                    const spans = Array.from(card.querySelectorAll('span'));
                    
                    let bestReviewText = "";
                    let foundRating = 4; 

                    spans.forEach(s => {
                        const txt = s.innerText.trim();
                        
                      
                        if (/^\d+(\.\d+)?\s*[★]/.test(txt)) {
                            foundRating = parseFloat(txt) || 4;
                        }

                        
                    
                        if (txt.length > 5 && 
                            !txt.includes("★") && 
                            !txt.includes("Verified Purchase") && 
                            !txt.includes("Flipkart Customer") &&
                            !txt.includes("Helpful") &&
                            !txt.includes("Review for:")) {
                            
                            if (txt.length > bestReviewText.length) {
                                bestReviewText = txt.replace("READ MORE", "").trim();
                            }
                        }
                    });

                    if (bestReviewText) {
                        items.push({
                            _id: `rev-fk-${Math.random().toString(36).substr(2, 5)}`,
                            author: "Flipkart User",
                            rating: foundRating,
                            text: bestReviewText, 
                            date: "Recent",
                            source: "Flipkart"
                        });
                    }
                });
            }
            return items;
        });

        await page.close();
        console.log(`✅ Flipkart: Found ${reviews.length} reviews founds.`);
        return reviews;

    } catch (error) {
        console.error("❌ Flipkart Structural Scraper Error:", error);
        await page.close();
        return [];
    }
}

async function scrapeEbayReviews(url: string, browser: any) {
    const page = await browser.newPage();
    await applyStealth(page);
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });

    // --- NAYA RELOAD LOGIC (Aapka Idea) ---
    const title = await page.title();
    // Naya safetynet: page body text pull kar rahe hain context check ke liye
    const pageText = await page.evaluate(() => document.body.innerText).catch(() => "");

    if (
        title.includes("Access Denied") || 
        title.includes("Error Page") || 
        pageText.includes("Something went wrong on our end")
    ) {
        console.log("⚠️ Access Denied or eBay Block Page! Reloading page...");
        await new Promise(r => setTimeout(r, 3000)); // 3 second wait
        await page.reload({ waitUntil: "domcontentloaded" });
    }
    // --- END ---

    // Scroll
    for (let i = 0; i < 15; i++) {
        await page.mouse.wheel({ deltaY: 400 });
        await new Promise(r => setTimeout(r, 300));
    }

    const reviews = await page.evaluate(() => {
        const items: any[] = [];
        // eBay feedback selectors
        const feedbacks = document.querySelectorAll('.fdbk-container__details, .ebay-review-section');

        feedbacks.forEach((feed: any) => {
            try {
                const text = feed.querySelector('.fdbk-container__details__comment, .review-item-content')?.innerText;
                const author = feed.querySelector('.fdbk-container__details__info__username')?.innerText || "eBay Buyer";
                
                if (text) {
                    items.push({
                        _id: `rev-eb-${Math.random().toString(36).substr(2, 5)}`,
                        author: author.trim(),
                        rating: 5, 
                        text: text.trim(),
                        date: "Verified Purchase",
                        source: "eBay"
                    });
                }
            } catch (e) {}
        });
        return items.slice(0, 20);
    });

    await page.close();
    return reviews;
}

export async function POST(request: NextRequest) {
    try {
        const { url, source } = await request.json();

        if (!url || !source) {
            return NextResponse.json({ success: false, message: "URL or Source missing" });
        }

      
        const browser = await puppeteer.launch({ 
            headless: true, 
            args: LAUNCH_ARGS,
            defaultViewport: null
        });

        let reviews: any[] = [];

        try {
            if (source.includes("Daraz")) {
                reviews = await scrapeDarazReviews(url, browser);
            } else if (source.includes("Flipkart")) {
                reviews = await scrapeFlipkartReviews(url, browser);
            } else if (source.includes("eBay")) {
                reviews = await scrapeEbayReviews(url, browser);
            }
        } catch (scrapingError) {
            console.error("Review Scraping Failed:", scrapingError);
        }

        await browser.close();

        return NextResponse.json({ 
            success: true, 
            count: reviews.length,
            reviews: reviews 
        });

    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message });
    }
}