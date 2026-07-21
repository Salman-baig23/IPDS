import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from "@google/generative-ai";
import Groq from "groq-sdk"; // <-- GROQ ADDED HERE
import Product from "@/models/Product"; 
import connectDB from "@/lib/db";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY || "" }); 

function escapeRegex(text: string) {
    return text.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&');
}

async function callGeminiWithDiagnostics(model: any, prompt: string) {
    const startTime = Date.now();
    try {
        const result = await model.generateContent(prompt);
        console.log(`✅ AI Success (Gemma 3)! (${Date.now() - startTime}ms)`);
        return result.response.text();
    } catch (error: any) {
        console.error("\n❌ --- AI LIMIT DIAGNOSTICS --- ❌");
        if (error.response && error.response.errorDetails) {
            error.response.errorDetails.forEach((detail: any) => {
                if (detail.violations) {
                    detail.violations.forEach((v: any) => {
                        console.log(`🚨 Violation: ${v.description}`);
                        console.log(`📍 Metric: ${v.quotaMetric}`); 
                        console.log(`📉 Quota ID: ${v.quotaId}`); 
                    });
                }
                if (detail.retryDelay) console.log(`⏳ Wait for: ${detail.retryDelay}`);
            });
        } else {
            console.log("Message:", error.message);
        }
        console.log("--------------------------------------\n");
        throw error;
    }
}

export async function POST(req: Request) {
    try {
        await connectDB();
        let { title, currentLink } = await req.json();
        
       
      

        let currentSource = "";
        const linkLower = currentLink.toLowerCase();
        if (linkLower.includes("daraz")) currentSource = "daraz";
        else if (linkLower.includes("ebay")) currentSource = "ebay";
        else if (linkLower.includes("flipkart")) currentSource = "flipkart";

        const model = genAI.getGenerativeModel({ model: "models/gemma-4-31b-it" });

        let identityWords: string[] = [];
        let attributeWords: string[] = [];
        let exclusionWords: string[] = [];

        try {
            const prompt = `
            Analyze this product title: "${title}"
            Return JSON ONLY with these keys: 
            "identity" (core product noun), 
            "attributes" (color, brand, specs), 
            "exclusions" (related but different items).
            
            Format:
            {
              "identity": [],
              "attributes": [],
              "exclusions": []
            }
            `;
            
           

           
            const completion = await groq.chat.completions.create({
                messages: [{ role: "user", content: prompt }],
                model: "llama-3.3-70b-versatile",
                response_format: { type: "json_object" } 
            });
            
            const aiText = completion.choices[0].message.content || "{}";
            const cleanJson = aiText.replace(/```json|```/g, "").trim(); 
            const analysis = JSON.parse(cleanJson);
            // ----------------------------------

           const ensureStrings = (arr: any) => {
    if (!Array.isArray(arr)) return [];
    return arr.filter((item) => typeof item === 'string');
};

identityWords = ensureStrings(analysis.identity);
attributeWords = ensureStrings(analysis.attributes);
exclusionWords = ensureStrings(analysis.exclusions);

        } catch (err: any) {
            console.warn("⚠️ AI Failed. Using Manual Fallback.", err.message);
            identityWords = title.split(" ").slice(0, 3);
        }

       
        const targetSources = ["daraz", "ebay", "flipkart"].filter(s => s !== currentSource);
        let comparisons: any[] = [];

        const createPipeline = (sourceRegex: string, excludeLink: boolean = false) => {
            const matchStage: any = {
                source: { $regex: sourceRegex, $options: 'i' },
                $and: identityWords.map(word => ({
                    title: { $regex: `\\b${escapeRegex(word)}\\b`, $options: 'i' }
                }))
            };

            if (exclusionWords.length > 0) {
                matchStage.title = {
                    ...matchStage.title,
                    $not: new RegExp(exclusionWords.map(w => `\\b${escapeRegex(w)}\\b`).join("|"), "i")
                };
            }

            if (excludeLink) matchStage.link = { $ne: currentLink };

            return [
                { $match: matchStage },
                {
                    $addFields: {
                        score: {
                            $size: {
                                $filter: {
                                    input: attributeWords,
                                    as: "attr",
                                    cond: { $regexMatch: { input: "$title", regex: { $concat: ["\\b", "$$attr", "\\b"] }, options: "i" } }
                                }
                            }
                        }
                    }
                },
                { $sort: { score: -1, price: 1 } },
                { $limit: excludeLink ? 2 : 1 }
            ] as any[]; 
        };

        for (const target of targetSources) {
            const result = await Product.aggregate(createPipeline(target));
            if (result.length > 0) comparisons.push(result[0]);
        }

        if (comparisons.length === 0) {
            const backup = await Product.aggregate(createPipeline(currentSource, true));
            comparisons = backup;
        }

        return NextResponse.json({ success: true, data: comparisons });

    } catch (error: any) {
        console.error("Server Error:", error.message);
        return NextResponse.json({ success: false, data: [] });
    }
}