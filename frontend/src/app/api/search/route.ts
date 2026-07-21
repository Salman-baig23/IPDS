import { NextResponse, NextRequest } from "next/server";
import puppeteer from "puppeteer";
import SearchLog from "@/models/SearchLog"; 
import User from "@/models/User"; 
import Product from "@/models/Product";
import connectDB from "@/lib/db"; 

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


async function searchDaraz(query: string) {
    let browser;
    try {
        browser = await puppeteer.launch({ headless: true, args: LAUNCH_ARGS, defaultViewport: null });
        const pages = await browser.pages();
        const page = pages[0]; 
        await applyStealth(page);

        await page.goto(`https://www.daraz.pk/catalog/?q=${encodeURIComponent(query)}`, { 
            waitUntil: "networkidle2", 
            timeout: 60000 
        });

        
        await page.waitForSelector("div[data-qa-locator='product-item']", { timeout: 10000 }).catch(() => null);

        for (let i = 0; i < 10; i++) {
            await page.mouse.wheel({ deltaY: 400 }); 
            await new Promise(r => setTimeout(r, 300)); 
        }

        const products = await page.evaluate(() => {
            const items: any[] = [];
            document.querySelectorAll("div[data-qa-locator='product-item']").forEach((card: any) => {
                const text = card.innerText;
                const priceMatch = text.match(/Rs\.?\s?([0-9,]+)/);
                const imgEl = card.querySelector("img");
                let img = imgEl?.src || imgEl?.getAttribute("data-src") || "";
                if (img.startsWith("//")) img = "https:" + img;
                const title = card.querySelector("a[title]")?.title || imgEl?.alt || "";
                
                if (title && priceMatch) {
                    items.push({
                        id: `dz-${Math.random().toString(36).substr(2, 9)}`,
                        name: title.trim(),
                        price: parseInt(priceMatch[1].replace(/,/g, "")),
                        imageUrl: img,
                        link: card.querySelector("a")?.href,
                        vendor: "Daraz"
                    });
                }
            });
            return items;
        });
        await browser.close(); 
        return products;
    } catch (e) { if (browser) await browser.close(); return []; }
}


async function searchEbay(query: string) {
    let browser;
    try {
        browser = await puppeteer.launch({ headless: true, args: LAUNCH_ARGS, defaultViewport: null });
        const pages = await browser.pages();
        const page = pages[0];
        await applyStealth(page);
        const url = `https://www.ebay.com/sch/i.html?_nkw=${encodeURIComponent(query)}&_ipg=60`;
        await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 90000 });

        
        const title = await page.title();
        if (title.includes("Access Denied")) {
            console.log("⚠️ Access Denied! Reloading page...");
            await new Promise(r => setTimeout(r, 3000)); 
            await page.reload({ waitUntil: "domcontentloaded" });
        }
      
        // --- NAYA UPDATION BLOCK (Bina purana code badle) ---
        const pageText = await page.evaluate(() => document.body.innerText).catch(() => "");
        if (title.includes("Error Page") || pageText.includes("Something went wrong on our end")) {
            console.log("⚠️ eBay Error/Block Page Detected! Reloading page...");
            await new Promise(r => setTimeout(r, 3000)); 
            await page.reload({ waitUntil: "domcontentloaded" });
        }
        // --- END OF UPDATION BLOCK ---

        await new Promise(r => setTimeout(r, 3000)); 
        for (let i = 0; i < 15; i++) {
            await page.mouse.wheel({ deltaY: 300 }); 
            await new Promise(r => setTimeout(r, 800)); 
        }
        const products = await page.evaluate(() => {
            const results: any[] = [];
            const allElements = document.querySelectorAll('li, .s-item, .s-item__wrapper');
            allElements.forEach((el: any) => {
                const text = el.innerText || "";
                if (text.includes("$") || text.includes("PKR") || text.includes("Rs")) {
                    const img = el.querySelector('img');
                    const link = el.querySelector('a')?.href;
                    let title = el.querySelector('h3')?.innerText || el.querySelector('.s-item__title')?.innerText || img?.alt || "";
                    if (title && img?.src && link && !title.includes("Shop on eBay")) {
                        const priceRegex = /(?:\$|PKR|Rs\.?)\s?([0-9,]+(?:\.[0-9]+)?)/;
                        const match = text.match(priceRegex);
                        if (match) {
                            let rawPrice = parseFloat(match[1].replace(/,/g, ""));
                            let finalPrice = text.includes("PKR") || text.includes("Rs") ? Math.floor(rawPrice) : Math.floor(rawPrice * 290);
                            if (finalPrice > 0) {
                                results.push({
                                    id: `eb-${Math.random().toString(36).substr(2, 9)}`,
                                    name: title.trim(),
                                    price: finalPrice,
                                    imageUrl: img.src,
                                    link: link,
                                    vendor: "eBay"
                                });
                            }
                        }
                    }
                }
            });
            return results;
        });
        await browser.close(); return products;
    } catch (e) { if (browser) await browser.close(); return []; }
}

async function searchFlipkart(query: string) {
    let browser;
    try {
        browser = await puppeteer.launch({ headless: true, args: LAUNCH_ARGS, defaultViewport: null });
        const page = (await browser.pages())[0];
        await applyStealth(page);

        await page.goto(`https://www.flipkart.com/search?q=${encodeURIComponent(query)}`, { 
            waitUntil: "networkidle2", 
            timeout: 60000 
        });

        await page.keyboard.press('Escape'); 

        await page.waitForSelector("div._1AtVbE, div._4dd8fX", { timeout: 10000 }).catch(() => null);

        await page.evaluate(async () => {
            for (let i = 0; i < 15; i++) { 
                window.scrollBy(0, 500); 
                await new Promise(r => setTimeout(r, 400)); 
            }
        });

        const products = await page.evaluate(() => {
            const items: any[] = [];
          
            const containers = document.querySelectorAll("div._1AtVbE, div._4dd8fX, div.col-12-12, div._75_9_V");
            
            containers.forEach((card: any) => {
                const text = card.innerText;
                if (!text.includes('₹')) return;

                const imgEl = card.querySelector('img');
                const priceMatch = text.match(/₹([0-9,]+)/);
                const linkEl = card.querySelector('a');

                if (imgEl && priceMatch && linkEl) {
                    let image = imgEl.src || imgEl.getAttribute('data-src') || "";
                    if (!image.includes("flixcart.com") || image.length < 20) return;

                    const title = imgEl.alt || linkEl.title || "Product";

                    // --- NAYA BANNER BLOCKER INJECTION (Bina purani logic badle) ---
                    const lowerTitle = title.toLowerCase();
                    const lowerImage = image.toLowerCase();
                    if (
                        lowerTitle.includes("assured") || 
                        lowerImage.includes("assured") || 
                        lowerImage.includes("fa_") || 
                        lowerTitle.includes("beauty and grooming")
                    ) {
                        return; // Yeh banner hai, isay loop mein aage push nahi hone dena
                    }
                    // --- END OF INJECTION ---

                    items.push({
                        id: `fk-${Math.random().toString(36).substr(2, 9)}`,
                        name: title.trim(),
                        price: Math.floor(parseInt(priceMatch[1].replace(/,/g, "")) * 3.3), 
                        imageUrl: image,
                        link: linkEl.href,
                        vendor: "Flipkart"
                    });
                }
            });
            return items;
        });

        await browser.close(); 
        return products;
    } catch (e) { if (browser) await browser.close(); return []; }
}

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q")?.toLowerCase().trim();
    const userId = searchParams.get("userId"); 

    if (!query) return NextResponse.json({ success: false, data: [] });

    console.log("-----------------------------------------");
    console.log("🔎 New Search Query:", query);
    console.log("👤 Received UserID:", userId);

    try {
        await connectDB();
        
        await SearchLog.findOneAndUpdate(
            { keyword: query },
            { $inc: { count: 1 }, $set: { lastSearched: new Date() } },
            { upsert: true }
        );

        if (userId && userId !== "null" && userId !== "undefined") {
            const updatedUser = await User.findByIdAndUpdate(userId, {
                $push: { searchedQueries: { query, timestamp: new Date() } }
            }, { new: true });

            if (updatedUser) {
                console.log(`✅ SUCCESS: Activity saved for ${updatedUser.firstName}`);
            } else {
                console.log("❌ ERROR: User ID not found in Database");
            }
        } else {
            console.log("⚠️ SKIP: User is not logged in (Guest)");
        }
        console.log("-----------------------------------------");

    } catch (e: any) {
        console.error("❌ DB Tracking Error:", e.message);
    }

    const results = await Promise.allSettled([
        searchFlipkart(query), 
        searchDaraz(query), 
        searchEbay(query)  
    ]);

    const flipkart = results[0].status === "fulfilled" ? results[0].value : [];
    const daraz = results[1].status === "fulfilled" ? results[1].value : [];
    const ebay = results[2].status === "fulfilled" ? results[2].value : [];

    const rawData: any[] = [];
    const maxLength = Math.max(daraz.length, ebay.length, flipkart.length);

    for (let i = 0; i < maxLength; i++) {
        if (flipkart[i]) rawData.push(flipkart[i]);
        if (daraz[i]) rawData.push(daraz[i]);
        if (ebay[i]) rawData.push(ebay[i]);
    }

    // --- STRICT DATA FILTRATION LAYER START ---
    const normalizedData = rawData
        .filter((item: any) => {
            if (!item) return false;

          // UPDATED: Khali na ho, 5 chars se bada ho, aur strictly sirf generic word "product" na ho
        const isValidTitle = item.name && 
                             item.name.trim().length > 5 && 
                             item.name.trim().toLowerCase() !== "product";

            // 2. Strict Price Validation (Null na ho, NaN na ho, aur zero se bada ho)
            const isValidPrice = item.price != null && !isNaN(item.price) && item.price > 0;

            // 3. Strict Image Validation (Image ka link proper HTTP/HTTPS format mein ho)
            const isValidImage = item.imageUrl && 
                                 item.imageUrl.trim().length > 10 && 
                                 (item.imageUrl.startsWith("http://") || item.imageUrl.startsWith("https://"));

            // 4. Strict Product Link Validation (Sirf main website ka generic home URL na ho)
            const linkStr = item.link ? item.link.trim().toLowerCase() : "";
            const isGenericHomeLink = linkStr === "https://www.daraz.pk" || 
                                      linkStr === "https://www.daraz.pk/" || 
                                      linkStr === "https://www.ebay.com" || 
                                      linkStr === "https://www.ebay.com/" || 
                                      linkStr === "https://www.flipkart.com" || 
                                      linkStr === "https://www.flipkart.com/";

            const isValidLink = item.link && 
                                item.link.trim().length > 15 && 
                                (item.link.startsWith("http://") || item.link.startsWith("https://")) &&
                                !isGenericHomeLink;

            // Agar charo conditions sahi hain, sirf tabhi yeh product array mein shamil hoga
            return isValidTitle && isValidPrice && isValidImage && isValidLink;
        })
        .map((item: any) => {
            const originalLink = item.link || "";
            const params = new URLSearchParams({
                id: item.id || `gen-${Math.random()}`,
                title: item.name,
                price: String(item.price),
                image: item.imageUrl || "",
                source: item.vendor || "Unknown",
                original_link: originalLink
            });

            return {
                ...item,
                title: item.name,
                image: item.imageUrl,
                source: item.vendor,
                link: `/product/details?${params.toString()}`,
                original_link: originalLink
            };
        });
    // --- STRICT DATA FILTRATION LAYER END ---

    if (normalizedData.length > 0) {
        try {
            const bulkOps = normalizedData.map((item: any) => ({
                updateOne: {
                    filter: { link: item.original_link }, 
                    update: {
                        $set: {
                            title: item.title,
                            price: item.price,
                            image: item.image,
                            source: item.source,
                            link: item.original_link, 
                            scrapedAt: new Date(),
                            isShow: true 
                        },
                        $push: {
                            priceHistory: {
                                price: item.price,
                                date: new Date()
                            }
                        } as any 
                    },
                    upsert: true 
                }
            }));

            await Product.bulkWrite(bulkOps as any);
            console.log(`💾 CLOUD MULTI-VENDOR DB SYNC: ${normalizedData.length} products processed successfully.`);
        } catch (dbErr: any) {
            console.error("❌ Mongoose BulkWrite Error:", dbErr.message);
        }
    }

    return NextResponse.json({ success: true, count: normalizedData.length, data: normalizedData });
}