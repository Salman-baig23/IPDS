import { NextResponse, NextRequest } from "next/server";
import { getServerSession } from "next-auth"; 
import { authOptions } from "@/lib/auth"; 
import connectDB from "@/lib/db";
import User from "@/models/User";
import Product from "@/models/Product"; 

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        
        const page = parseInt(searchParams.get("page") || "1");
        const limit = 100; 

        const session = await getServerSession(authOptions);
        // @ts-ignore
        const userId = session?.user?.id || session?.user?._id;

        if (!userId) {
            return NextResponse.json({ success: false, message: "Login Required" });
        }

        await connectDB();
        
        // --- UPDATED: Ab searchedQueries ke sath viewedProducts (History) bhi nikaal rahe hain ---
        const user = await User.findById(userId.toString()).select("searchedQueries viewedProducts");
        
        let finalKeywords: string[] = [];
        
        if (user) {
            const recentKeywords: string[] = [];
            const topKeywords: string[] = [];
            const viewedKeywords: string[] = []; // Naya array history ke liye

            // 1. Searched Queries Logic (Aap ka purana code)
            if (user.searchedQueries && user.searchedQueries.length > 0) {
                const allQueries = user.searchedQueries;
                const seen = new Set();
                
                for (let i = allQueries.length - 1; i >= 0; i--) {
                    const q = allQueries[i].query?.toLowerCase().trim();
                    if (q && !seen.has(q)) {
                        seen.add(q);
                        recentKeywords.push(q);
                    }
                    if (recentKeywords.length === 10) break; 
                }

                const frequencyMap: { [key: string]: number } = {};
                allQueries.forEach((item: any) => {
                    const q = item.query?.toLowerCase().trim();
                    if (q) frequencyMap[q] = (frequencyMap[q] || 0) + 1;
                });
                
                topKeywords.push(...Object.keys(frequencyMap)
                    .sort((a, b) => frequencyMap[b] - frequencyMap[a])
                    .slice(0, 10));
            }

            // 2. Viewed Products History Logic (NAYI LOGIC)
            if (user.viewedProducts && user.viewedProducts.length > 0) {
                // User ne jo aakhri 5 products dekhe hain, unhe uthao
                const recentViews = user.viewedProducts.slice(-5); 
                
                recentViews.forEach((item: any) => {
                    if (item.title) {
                        // Title se main words nikaal rahe hain (e.g. "Samsung Galaxy S24" -> "samsung", "galaxy")
                        const words = item.title
                            .toLowerCase()
                            .replace(/[^\w\s]/gi, '') // Faltu symbols hataye
                            .split(" ")
                            .filter((w: string) => w.length > 2) // Chote words (a, an, is) ignore kiye
                            .slice(0, 2); // Shuru ke 2 main words le liye
                            
                        viewedKeywords.push(...words);
                    }
                });
            }

            // 3. Sab Keywords ko mila kar unique list bana li (Search + History)
            finalKeywords = Array.from(new Set([...recentKeywords, ...topKeywords, ...viewedKeywords]));

      
        }

      
        const matchStage: any = {};
        if (finalKeywords.length > 0) {
            matchStage.$or = finalKeywords.map(keyword => ({
              
                title: { $regex: keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: "i" } 
            }));
        }

        
        const products = await Product.aggregate([
            { $match: matchStage },       
            { $sample: { size: limit } }  
        ]);

        const FAKE_TOTAL_PAGES = 20; 

        return NextResponse.json({ 
            success: true, 
            keywords: finalKeywords,
            products: products || [], 
            currentPage: page,
            totalPages: FAKE_TOTAL_PAGES, 
            totalItems: products.length
        });

    } catch (error: any) {
        console.error("For-You API Error:", error);
        return NextResponse.json({ 
            success: false, 
            error: "An internal error occurred", 
            details: error.message 
        }, { status: 500 });
    }
}