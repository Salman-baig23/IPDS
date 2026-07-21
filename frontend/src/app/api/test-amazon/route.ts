import { NextResponse, NextRequest } from "next/server";
import puppeteer from "puppeteer";

export const dynamic = "force-dynamic";

/**
 * AMAZON ULTIMATE SCRAPER - FYP EDITION
 * Features: Block Bypass, Manual Search Fallback, Auto-Scroll, Multi-Selector Support
 */
export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q") || "iphone 15";
    
    console.log(`-----------------------------------------`);
    console.log(`🚀 RUNNING MASTER SCRAPER: "${query}"`);
    
    let browser;
    try {
        browser = await puppeteer.launch({ 
            headless: false, // UI dekhna zaroori hai blocks monitor karne ke liye
            args: [
                '--no-sandbox', 
                '--disable-setuid-sandbox',
                '--disable-blink-features=AutomationControlled'
            ] 
        });

        const pages = await browser.pages();
        const page = pages[0];
        
        // Proper Headers taake Amazon ko lage real browser hai
        await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36');

        const searchUrl = `https://www.amazon.com/s?k=${encodeURIComponent(query)}`;
        console.log(`🔗 Navigating to: ${searchUrl}`);
        
        await page.goto(searchUrl, { waitUntil: 'domcontentloaded', timeout: 60000 });

        // --- 🛡️ PHASE 1: BLOCK & ERROR HANDLING ---
        let title = await page.title();
        let content = await page.content();

        // 1. Access Denied Logic
        if (title.includes("Access Denied") || content.includes("Access Denied")) {
            console.log("🚫 Access Denied! Reloading...");
            await new Promise(r => setTimeout(r, 3000));
            await page.reload({ waitUntil: "domcontentloaded" });
        }

        // 2. Continue Shopping / Captcha Page Logic
        const continueBtn = await page.$('a, button, input[type="submit"]');
        if (continueBtn) {
            const btnText = await page.evaluate((el: any) => el?.innerText || el?.value || "", continueBtn);
            if (btnText.toLowerCase().includes("continue shopping")) {
                console.log("🔘 Clicked 'Continue Shopping' button.");
                await continueBtn.click();
                await page.waitForNavigation({ waitUntil: "networkidle2" }).catch(() => null);
            }
        }

        // 3. Dog Page (Something went wrong) Logic
        title = await page.title();
        if (content.includes("Something went wrong") || title.includes("Sorry!")) {
            console.log("🐕 Dog Page detected! Redirecting to Home Page...");
            await page.goto("https://www.amazon.com/", { waitUntil: "networkidle2" });
            await new Promise(r => setTimeout(r, 2000));
            await page.keyboard.press('Escape'); // Popups clear karein
        }

        // --- ⌨️ PHASE 2: MANUAL SEARCH BAR (Aapka Unique Idea) ---
        const resultsExist = await page.$('[data-component-type="s-search-result"]');
        
        if (!resultsExist) {
            console.log("🔍 Results not found. Typing query in search bar manually...");
            
            // Multiple selectors for search box
            const searchInput = await page.$('#twotabsearchtextbox') || await page.$('input[name="field-keywords"]');

            if (searchInput) {
                await searchInput.click({ delay: 150 });
                
                // Clear Box
                await page.keyboard.down('Control');
                await page.keyboard.press('A');
                await page.keyboard.up('Control');
                await page.keyboard.press('Backspace');

                // Human-like typing
                await searchInput.type(query, { delay: 120 });
                await page.keyboard.press('Enter');
                
                await page.waitForNavigation({ waitUntil: "networkidle2", timeout: 20000 }).catch(() => null);
            }
        }

        // --- 📜 PHASE 3: AUTO SCROLLING (For Lazy Loading) ---
        console.log("⬇️ Scrolling to load images and hidden items...");
        await page.evaluate(async () => {
            await new Promise((resolve) => {
                let totalHeight = 0;
                let distance = 500;
                let timer = setInterval(() => {
                    window.scrollBy(0, distance);
                    totalHeight += distance;
                    if (totalHeight >= 5000) { // 5000px tak scroll karein
                        clearInterval(timer);
                        resolve(true);
                    }
                }, 450);
            });
        });

        // --- 📊 PHASE 4: STABLE DATA EXTRACTION ---
        console.log("⏳ Extracting data...");
        const products = await page.evaluate(() => {
            const items: any[] = [];
            // Sab se stable selector: [data-component-type="s-search-result"]
            const cards = document.querySelectorAll('div[data-component-type="s-search-result"]');
            
            cards.forEach((card) => {
                const titleEl = card.querySelector('h2 a span, .a-size-medium, .a-size-base-plus');
                const priceEl = card.querySelector('.a-price-whole');
                const imgEl = card.querySelector('img.s-image') as HTMLImageElement;
                const linkEl = card.querySelector('h2 a, .a-link-normal') as HTMLAnchorElement;

                if (titleEl && priceEl) {
                    items.push({
                        id: `az-${Math.random().toString(36).substr(2, 7)}`,
                        name: titleEl.textContent?.trim(),
                        price: priceEl.textContent?.replace(/[^0-9]/g, ""),
                        image: imgEl?.src || "",
                        link: linkEl?.href || "",
                        vendor: "Amazon"
                    });
                }
            });
            return items;
        });

        console.log(`✅ Scrape Complete. Total Items Found: ${products.length}`);
        console.log(`-----------------------------------------`);
        
        await browser.close();
        return NextResponse.json({ 
            success: true, 
            count: products.length, 
            data: products 
        });

    } catch (error: any) {
        console.error("❌ Fatal Scraper Error:", error.message);
        if (browser) await browser.close();
        return NextResponse.json({ success: false, error: error.message });
    }
}