import { NextResponse, NextRequest } from "next/server";
import puppeteer from "puppeteer";
import connectDB from "@/lib/db";
import Product from "@/models/Product";

export const dynamic = "force-dynamic";


async function scrapeDaraz(query: string) {
    let browser;
    try {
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
                        title: title,
                        price: price,
                        image: image,
                        link: link,
                        source: "Daraz",
                        rating: "4.8"
                    });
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
        browser = await puppeteer.launch({
            headless: true,
            defaultViewport: null,
            args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1920,1080']
        });
        const page = await browser.newPage();
        await page.setViewport({ width: 1920, height: 1080 });
        await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Safari/537.36');
        
        // 🔥 Exact eBay URL Pattern from your code
        await page.goto(`https://www.ebay.com/sch/i.html?_nkw=${encodeURIComponent(query)}&_ipg=60`, { 
            waitUntil: "domcontentloaded", 
            timeout: 60000 
        });

        await new Promise(r => setTimeout(r, 4000));

        await page.evaluate(async () => {
            for(let i=0; i<15; i++) {
                window.scrollBy(0, 150);
                await new Promise(r => setTimeout(r, 100));
            }
        });
        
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
                        title: title,
                        price: pricePKR > 0 ? pricePKR : priceRaw,
                        image: image,
                        link: link,
                        source: "eBay",
                        rating: "4.5"
                    });
                }
            });
            return items;
        });
        await browser.close();
      
        return products.filter((v,i,a)=>a.findIndex(v2=>(v2.title===v.title))===i);
    } catch (error) { if (browser) await browser.close(); return []; }
}


async function scrapeFlipkart(query: string) {
    let browser;
    try {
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

        await page.waitForSelector("input[name='q']", { timeout: 5000 });
        await page.type("input[name='q']", query, { delay: 100 }); 
        await page.keyboard.press("Enter");
        await page.waitForNavigation({ waitUntil: "networkidle2", timeout: 60000 }).catch(() => {});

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
                    items.push({
                        title: title,
                        price: Math.floor(priceINR * 3.3),
                        image: image,
                        link: link,
                        source: "Flipkart",
                        rating: "4.5"
                    });
                }
            });
            return items;
        });
        await browser.close();
        return products.filter((v,i,a)=>a.findIndex(v2=>(v2.title===v.title))===i);
    } catch (e) { if (browser) await browser.close(); return []; }
}


export async function POST(req: Request) {
    try {
        await connectDB();
        const { platform, keyword } = await req.json();

        let data: any[] = [];
        if (platform === "daraz") data = await scrapeDaraz(keyword);
        else if (platform === "ebay") data = await scrapeEbay(keyword);
        else if (platform === "flipkart") data = await scrapeFlipkart(keyword);

        if (data.length > 0) {
        
            const finalData = data.map(item => ({ ...item, category: "new-in" }));
            
            
            const ops = finalData.map(item => ({
                updateOne: {
                    filter: { link: item.link },
                    update: { $set: item },
                    upsert: true
                }
            }));
            await Product.bulkWrite(ops);

            return NextResponse.json({ success: true, count: data.length });
        }
        return NextResponse.json({ success: false, message: "No items found." });
    } catch (err: any) {
        return NextResponse.json({ success: false, message: err.message }, { status: 500 });
    }
}