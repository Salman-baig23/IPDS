import { NextResponse, NextRequest } from "next/server";
import puppeteer from "puppeteer";
import connectDB from "@/lib/db";
import Product from "@/models/Product";

export const dynamic = "force-dynamic";


async function launchBrowser() {
    return await puppeteer.launch({
        headless: true,
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage', 
            '--disable-gpu',
            '--window-size=1920,1080'
        ]
    });
}


async function scrapeDaraz(query: string) {
    let browser;
    try {
        browser = await launchBrowser();
        const page = await browser.newPage();
        await page.setViewport({ width: 1920, height: 1080 });
        await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Safari/537.36');
        
        await page.goto(`https://www.daraz.pk/catalog/?q=${encodeURIComponent(query)}&sort=rating`, { waitUntil: "domcontentloaded", timeout: 90000 });

        await page.evaluate(async () => {
            const totalScrolls = 20; 
            for (let i = 0; i < totalScrolls; i++) { window.scrollBy(0, 150); await new Promise(r => setTimeout(r, 200)); }
        });
        await new Promise(r => setTimeout(r, 2000));

        const products = await page.evaluate(() => {
            const items: any[] = [];
            const cards = document.querySelectorAll("div[data-qa-locator='product-item'], div.gridItem--Yd0sa, div.box--Mj3Q7");
            cards.forEach((card) => {
                const htmlCard = card as HTMLElement;
                let title = htmlCard.querySelector("a[title]")?.getAttribute("title") || htmlCard.innerText.split("\n")[0];
                
                let price = 0;
                const priceEl = htmlCard.querySelector("span") as HTMLElement | null;
                if (priceEl && priceEl.innerText.includes("Rs")) {
                    price = parseInt(priceEl.innerText.replace("Rs.", "").replace(/,/g, "").trim());
                }
                
                const imgEl = htmlCard.querySelector("img") as HTMLImageElement | null;
                let image = imgEl?.src || imgEl?.getAttribute("data-src") || "";
                if (image.startsWith("//")) image = "https:" + image;
                
                let link = htmlCard.querySelector("a")?.getAttribute("href") || "#";
                if (link.startsWith("//")) link = "https:" + link;

                if (title && price > 0 && image.length > 10) {
                    items.push({ name: title, price, imageUrl: image, link, vendor: "Daraz", rating: "4.8" });
                }
            });
            return items;
        });
        await browser.close();
        return products;
    } catch (e) { if (browser) await browser.close(); return []; }
}


async function scrapeEbay(query: string) {
    let browser;
    try {
        browser = await launchBrowser();
        const page = await browser.newPage();
        await page.setViewport({ width: 1920, height: 1080 });
        await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Safari/537.36');
        await page.goto(`https://www.ebay.com/sch/i.html?_nkw=${encodeURIComponent(query)}&_ipg=60`, { waitUntil: "domcontentloaded", timeout: 60000 });
        
        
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


        await new Promise(r => setTimeout(r, 4000));

        try {
            await page.evaluate(async () => {
                for(let i=0; i<15; i++) {
                    window.scrollBy(0, 150);
                    await new Promise(r => setTimeout(r, 100));
                }
            });
        } catch(e) {}
        
        const products = await page.evaluate(() => {
            const items: any[] = [];
            const candidates = document.querySelectorAll("li, div.s-item__wrapper");
            candidates.forEach((card) => {
                const text = (card as HTMLElement).innerText || "";
                const hasPrice = /[0-9]/.test(text) && (text.includes("$") || text.includes("PKR") || text.includes("Rs"));
                if (!hasPrice) return;
                const imgEl = card.querySelector("img");
                let image = "";
                if (imgEl) image = imgEl.getAttribute("src") || imgEl.getAttribute("data-src") || "";
                if (!image || image.includes("ebaystatic.com") || image.length < 10) return;
                let title = "";
                const titleEl = card.querySelector("h3") || card.querySelector(".s-item__title") || card.querySelector("a");
                if (titleEl) title = (titleEl as HTMLElement).innerText;
                if (!title) title = imgEl?.getAttribute("alt") || "";
                let link = "#";
                const linkEl = card.querySelector("a.s-item__link") || card.querySelector("a");
                if (linkEl) link = linkEl.getAttribute("href") || "#";
                let priceRaw = "0";
                const priceMatch = text.match(/[\$Rs]\s?([0-9,.]+)/);
                if (priceMatch) priceRaw = priceMatch[0];
                if (title && title.length > 5 && title !== "Shop on eBay" && priceRaw !== "0") {
                    let pricePKR = 0;
                    const numericString = priceRaw.replace(/[^0-9.]/g, "");
                    const priceUSD = parseFloat(numericString);
                    if (!isNaN(priceUSD)) {
                        pricePKR = priceUSD < 5000 ? Math.floor(priceUSD * 280) : Math.floor(priceUSD);
                    }
                    items.push({
                        name: title,
                        price: pricePKR > 0 ? pricePKR : priceRaw,
                        imageUrl: image,
                        link: link,
                        vendor: "eBay",
                        rating: "4.5"
                    });
                }
            });
            return items;
        });
        await browser.close();
        
        return products.filter((v:any,i:number,a:any[])=>a.findIndex((v2:any)=>(v2.name===v.name))===i);
    } catch (error) {
        if (browser) await browser.close();
        return [];
    }
}
async function scrapeFlipkart(query: string) {
    let browser;
    try {
        browser = await launchBrowser();
        const page = await browser.newPage();
        await page.setViewport({ width: 1920, height: 1080 });
        await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');

        await page.goto("https://www.flipkart.com", { waitUntil: "domcontentloaded", timeout: 60000 });

        // Popup removal logic
        try {
            await page.waitForSelector("button._2KpZ6l._2doB4z", { timeout: 3000 });
            await page.click("button._2KpZ6l._2doB4z");
        } catch (e) {}

     
        try {
            await page.waitForSelector("input[name='q']", { timeout: 5000 });
            await page.type("input[name='q']", query, { delay: 100 }); 
            await page.keyboard.press("Enter");
            await page.waitForNavigation({ waitUntil: "networkidle2", timeout: 60000 }).catch(() => {});
        } catch (e) {
            console.log("❌ Search Failed");
            if (browser) await browser.close();
            return [];
        }

        
        await page.evaluate(async () => {
            for (let i = 0; i < 20; i++) { 
                window.scrollBy(0, 2000); 
                await new Promise(r => setTimeout(r, 100)); 
            }
        });

        
        const products = await page.evaluate(() => {
            const items: any[] = [];
            document.querySelectorAll('div').forEach((div) => {
                if (!div.innerText.includes('₹')) return;

                const imgEl = div.querySelector('img');
                if (!imgEl) return;
                let image = imgEl.getAttribute('src') || "";
                if (!image || image.length < 10 || image.includes("svg")) return;

                const text = (div as HTMLElement).innerText;
                const priceMatch = text.match(/₹([0-9,]+)/);
                if (!priceMatch) return;
                
                const priceINR = parseInt(priceMatch[1].replace(/,/g, ""));
                
                let title = imgEl.getAttribute('alt') || "";
                if (!title || title.length < 5) {
                    const anchor = div.querySelector('a');
                    if (anchor) title = anchor.getAttribute('title') || anchor.innerText;
                }

                let link = "#";
                const linkEl = div.querySelector('a');
                if (linkEl) {
                    const href = linkEl.getAttribute('href');
                    if (href && !href.startsWith("javascript")) link = "https://www.flipkart.com" + href;
                }

                if (title && priceINR > 100 && !title.includes("Login")) {
                    const pricePKR = Math.floor(priceINR * 3.3); 
                    items.push({ 
                        name: title, 
                        price: pricePKR, 
                        imageUrl: image, 
                        link: link, 
                        vendor: "Flipkart" ,
                           rating: "4.3"
                    });
                }
            });
            return items;
        });

        await browser.close();
        
       
        const uniqueProducts = products.filter((v:any,i:number,a:any[])=>a.findIndex((v2:any)=>(v2.name===v.name))===i);
        console.log(`✅ Flipkart: Found ${uniqueProducts.length} items.`);
        return uniqueProducts;

    } catch (e) {
        if (browser) await browser.close();
        return [];
    }
}


export async function POST(req: NextRequest) {
    try {
        await connectDB();
        
        const { platform, keyword, category } = await req.json();

        let scrapedData: any[] = [];

        console.log(`🚀 Scraper Started: ${platform} - ${keyword}`);

        if (platform === "daraz") {
            scrapedData = await scrapeDaraz(keyword);
        } else if (platform === "ebay") {
            scrapedData = await scrapeEbay(keyword);
        } else if (platform === "flipkart") {
            scrapedData = await scrapeFlipkart(keyword);
        }

        // =========================================================================
        // 🛡️ STRICT VALIDATION INJECTION (Bina aapka purana code badle)
        // =========================================================================
        if (scrapedData && scrapedData.length > 0) {
            scrapedData = scrapedData.filter((item: any) => {
                if (!item) return false;

                // 1. Title Validation: Khali na ho, 5 se bada ho aur junk words na hon
                const hasProperTitle = item.name && item.name.trim().length > 5;
                const titleLower = item.name ? item.name.toLowerCase().trim() : "";
                const isJunkTitle = titleLower === "product" || 
                                    titleLower === "no title" || 
                                    titleLower === "login" || 
                                    titleLower === "shop on ebay";

                // 2. Price Validation: Zero se badi ho aur number ho
                const hasProperPrice = item.price != null && !isNaN(Number(item.price)) && Number(item.price) > 0;

                // 3. Image Validation: Tuta hua link na ho
                const hasProperImage = item.imageUrl && item.imageUrl.trim().length > 10;

                // 4. Link Validation: Khali na ho aur direct homepage ka link na ho
                const hasProperLink = item.link && item.link.trim().length > 15;
                const linkLower = item.link ? item.link.toLowerCase().trim() : "";
                const isGenericLink = linkLower === "https://www.daraz.pk" || linkLower === "https://www.daraz.pk/" ||
                                      linkLower === "https://www.ebay.com" || linkLower === "https://www.ebay.com/" ||
                                      linkLower === "https://www.flipkart.com" || linkLower === "https://www.flipkart.com/";

                // Sab checks pass honge tabhi product agay jayega
                return hasProperTitle && !isJunkTitle && hasProperPrice && hasProperImage && hasProperLink && !isGenericLink;
            });
        }
        // =========================================================================

        if (scrapedData && scrapedData.length > 0) {
            const ops = scrapedData.map((item: any) => {
              
                const cleanPrice = typeof item.price === "string" 
                    ? parseInt(item.price.replace(/[^0-9]/g, "")) 
                    : item.price;

                return {
                    updateOne: {
                        filter: { link: item.link },
                        update: { $set: { 
                            title: item.name || "No Title", 
                            price: cleanPrice || 0, 
                            image: item.imageUrl || "", 
                            link: item.link, 
                            source: item.vendor || platform, 
                            category: category || "all",
                            rating: item.rating || "0"
                        }},
                        upsert: true
                    }
                };
            });

            const result = await Product.bulkWrite(ops);

            console.log(`✅ DB SUCCESS: ${result.upsertedCount} New, ${result.modifiedCount} Updated.`);

            return NextResponse.json({ 
                success: true, 
                count: scrapedData.length,
                newlyAdded: result.upsertedCount, 
                comparisonsUpdated: result.modifiedCount,
                message: `${platform.toUpperCase()} processing complete.`
            });
        }
        
        return NextResponse.json({ 
            success: false, 
            count: 0, 
            message: "Scraper did not find any items." 
        });

    } catch (err: any) {
        console.error("❌ CRITICAL API ERROR:", err.message);
        return NextResponse.json({ 
            success: false, 
            count: 0, 
            error: err.message 
        }, { status: 500 });
    }
}