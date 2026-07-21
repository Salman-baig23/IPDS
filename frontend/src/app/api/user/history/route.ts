import { NextResponse, NextRequest } from "next/server";
import connectDB from "@/lib/db";
import User from "@/models/User";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    if (!userId || userId === "guest") {
        return NextResponse.json({ success: false, message: "No User ID" });
    }

    try {
        await connectDB();
        
      
        const user = await User.findById(userId).select("searchedQueries");

        if (!user || !user.searchedQueries || user.searchedQueries.length === 0) {
            return NextResponse.json({ success: false, historyFound: false });
        }

       
        const allQueries = [...user.searchedQueries].reverse();

        const recentKeywords: string[] = [];
        const seenRecent = new Set();
      
        for (const item of allQueries) {
            const q = item.query?.toLowerCase().trim();
            
            
            if (q && q.length >= 3 && !seenRecent.has(q)) {
                seenRecent.add(q);
                recentKeywords.push(q);
            }
           
            if (recentKeywords.length === 3) break; 
        }

      
        const frequencyMap = allQueries.reduce((acc: { [key: string]: number }, item: any) => {
            const q = item.query?.toLowerCase().trim();
            if (q && q.length >= 3) {
                acc[q] = (acc[q] || 0) + 1;
            }
            return acc;
        }, {});

        const topKeywords = Object.keys(frequencyMap)
            .sort((a, b) => frequencyMap[b] - frequencyMap[a])
            .slice(0, 2); 

    
        const finalKeywords = Array.from(new Set([...recentKeywords, ...topKeywords]));

        return NextResponse.json({ 
            success: true, 
            historyFound: true, 
            keywords: finalKeywords
        });

    } catch (error: any) {
        console.error("Keyword Recommendation Error:", error);
        return NextResponse.json({ success: false, error: error.message });
    }
}