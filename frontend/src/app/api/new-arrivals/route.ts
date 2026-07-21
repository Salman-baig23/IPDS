import { NextResponse, NextRequest } from "next/server";
import puppeteer from "puppeteer";

export const dynamic = "force-dynamic";

// 🌟 TOPIC ROTATION
const TOPICS = [
    "men sneakers nike",    
    "smart led tv 55 inch",  
    "ladies branded perfume",
    "dslr camera canon",     
    "cricket bat",           
    "mens leather wallet",   
    "kitchen air fryer",     
    "whey protein powder"    
];
async function scrapeDaraz(query: string) {
    let browser;
    try {
        console.log(`🔵 Daraz: Deep scraping (Hidden) for "${query}"...`);
        
        browser = await puppeteer.launch({
            headless: true,
            defaultViewport: null,
            args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1920,1080']
        });

        const page = await browser.newPage();
        await page.setViewport({ width: 1920, height: 1080 });
        await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Safari/537.36');

        await page.goto(`https://www.daraz.pk/catalog/?q=${encodeURIComponent(query)}&sort=rating`, { 
            waitUntil: "domcontentloaded", 
            timeout: 90000 
        });

        // Scroll Logic
        await page.evaluate(async () => {
            const totalScrolls = 20; 
            for (let i = 0; i < totalScrolls; i++) {
                window.scrollBy(0, 150); 
                await new Promise(r => setTimeout(r, 200)); 
            }
        });

        await new Promise(r => setTimeout(r, 2000));

        
        const products = await page.evaluate(() => {
            const items: any[] = [];
            let cards = document.querySelectorAll("div[data-qa-locator='product-item']");
            if (cards.length === 0) cards = document.querySelectorAll("div.gridItem--Yd0sa");
            if (cards.length === 0) cards = document.querySelectorAll("div.box--Mj3Q7");

            cards.forEach((card) => {
                let title = card.querySelector("a[title]")?.getAttribute("title");
                if (!title) title = (card as HTMLElement).innerText.split("\n")[0];

                let price = 0;
                const priceEl = card.querySelector("span") || card.querySelector(".price--NVB62");
                if (priceEl && priceEl.innerText.includes("Rs")) {
                    price = parseInt(priceEl.innerText.replace("Rs.", "").replace(/,/g, "").trim());
                }

                const imgEl = card.querySelector("img");
                let image = "";
                if (imgEl) {
                    image = imgEl.getAttribute("src") || "";
                    if (!image.startsWith("http")) image = imgEl.getAttribute("data-src") || image;
                }
                if (image.startsWith("//")) image = "https:" + image;

                let link = card.querySelector("a")?.getAttribute("href") || "#";
                if (link.startsWith("//")) link = "https:" + link;

                if (title && price > 0 && image.length > 10) {
                    items.push({
                        id: `daraz-${Math.random().toString(36).substr(2, 9)}`,
                        name: title,
                        price: price,
                        imageUrl: image,
                        link: link,
                        vendor: "Daraz",
                        rating: "4.8"
                    });
                }
            });
            return items;
        });

        await browser.close();
        console.log(`✅ Daraz: Found ${products.length} items.`);
        return products;

    } catch (e) {
        if (browser) await browser.close();
        return [];
    }
}


async function scrapeEbay(query: string) {
    let browser;
    try {
        console.log(`🟢 eBay: Deep scraping (Hidden) for "${query}"...`);
        
        browser = await puppeteer.launch({
            headless: true, 
            defaultViewport: null,
            args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1920,1080']
        });

        const page = await browser.newPage();
        await page.setViewport({ width: 1920, height: 1080 });
        await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Safari/537.36');

        await page.goto(`https://www.ebay.com/sch/i.html?_nkw=${encodeURIComponent(query)}&_ipg=60`, { waitUntil: "domcontentloaded", timeout: 60000 });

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
                        id: `ebay-${Math.random().toString(36).substr(2, 9)}`,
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
        console.log(`✅ eBay: Found ${products.length} items.`);
        return products.filter((v,i,a)=>a.findIndex(v2=>(v2.name===v.name))===i);
    } catch (error) {
        if (browser) await browser.close();
        return [];
    }
}


async function scrapeFlipkart(query: string) {
    let browser;
    try {
        console.log(`🟠 Flipkart: Deep scraping (Hidden) for "${query}"...`);
        browser = await puppeteer.launch({
            headless: true,
            defaultViewport: null,
            args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1920,1080', '--disable-blink-features=AutomationControlled']
        });

        const page = await browser.newPage();
        await page.setViewport({ width: 1920, height: 1080 });
        await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');

        await page.goto("https://www.flipkart.com", { waitUntil: "domcontentloaded", timeout: 60000 });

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
            console.log("❌ Flipkart Search Failed (Continuing...)");
            if (browser) await browser.close();
            return [];
        }

        await page.evaluate(async () => {
            for (let i = 0; i < 20; i++) {
                window.scrollBy(0, 300);
                await new Promise(r => setTimeout(r, 100));
            }
        });

        const products = await page.evaluate(() => {
            const items: any[] = [];
            const allDivs = document.querySelectorAll('div');

            allDivs.forEach((div) => {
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
                        id: `fk-${Math.random().toString(36).substr(2, 9)}`,
                        name: title,
                        price: pricePKR,
                        imageUrl: image,
                        link: link,
                        vendor: "Flipkart",
                        rating: "4.5"
                    });
                }
            });
            return items;
        });

        await browser.close();
        const uniqueProducts = products.filter((v,i,a)=>a.findIndex(v2=>(v2.name===v.name))===i);
        console.log(`✅ Flipkart: Found ${uniqueProducts.length} items.`);
        return uniqueProducts;

    } catch (e) {
        if (browser) await browser.close();
        return [];
    }
}



export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const pageParam = searchParams.get("page");
    const currentPage = pageParam ? parseInt(pageParam) : 1;
    const topicIndex = (currentPage - 1) % TOPICS.length;
    const currentTopic = TOPICS[topicIndex];

    console.log(`🚀 PAGE ${currentPage}: Background Scraping for "${currentTopic}"...`);

    const [darazData, ebayData, flipkartData] = await Promise.all([
        scrapeDaraz(currentTopic),
        scrapeEbay(currentTopic),
        scrapeFlipkart(currentTopic)
      
    ]);

    const mixedData: any[] = [];
    let d = 0, e = 0, f = 0;

    
    while (d < darazData.length || e < ebayData.length || f < flipkartData.length ) {
        
        if (d < darazData.length) mixedData.push(darazData[d++]);
        
        if (e < ebayData.length) mixedData.push(ebayData[e++]);

        if (f < flipkartData.length) mixedData.push(flipkartData[f++]);

       
    }

    console.log(`🏁 Final Data Ready: ${mixedData.length} Items`);

    if (mixedData.length > 0) {
        return NextResponse.json({ 
            success: true, 
            total: mixedData.length, 
            topic: currentTopic,
            page: currentPage,
            data: mixedData 
        });
    } else {
        return NextResponse.json({ 
            success: false, 
            error: "No items found.", 
            data: [] 
        });
    }
}