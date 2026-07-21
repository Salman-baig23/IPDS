import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from "@google/generative-ai";
import Groq from "groq-sdk"; // <-- GROQ ADDED HERE

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY || "" }); 

export async function POST(req: Request) {
    try {
        const { userMessage, history, productContext } = await req.json();

       

        let primaryModel = "models/gemma-4-26b-a4b-it"; 
        let fallbackModel = "gemini-2.0-flash-lite"; 

       
        let systemPrompt = `You are the Official IPDS Shopping Assistant. 
        CRITICAL RULES:
        1. NEVER ask for links.
        2. DO NOT use placeholders like "[Product Name]". 
        3. LANGUAGE MATCHING: If the user asks a question in Roman Urdu, you MUST reply in natural Roman Urdu. If the user asks in English, reply in English. Match the tone exactly.
        4. ACCURACY: Use the provided "SHOPPING PROFILE" and "SCREEN CONTEXT" data to answer questions accurately.`;

     
        if (productContext) {
            systemPrompt += `
            
            ### USER'S SHOPPING PROFILE:
            - CURRENT_CART: ${JSON.stringify(productContext.cart || [])}
            - WISHLIST: ${JSON.stringify(productContext.wishlist || [])}
            - RECENT_HISTORY: ${JSON.stringify(productContext.history || [])}
            
            ### SCREEN CONTEXT (What the user is seeing right now):
            - PRODUCTS_ON_SCREEN: ${JSON.stringify(productContext.displayedProducts || [])}
            - ACTIVE_PRICE_ALERTS: ${JSON.stringify(productContext.activeAlerts || [])}

            ### GLOBAL PRICE DROPS (Live deals available across all pages):
            - LIVE_DEALS: ${JSON.stringify(productContext.globalPriceDrops || [])}
            
            INSTRUCTIONS FOR CONTEXT:
            - If the user asks "Mera cart dikhao" or "What's in my cart?", list the items from CURRENT_CART.
            - If they ask "In mein se sasta konsa hai?" or "Compare these", use PRODUCTS_ON_SCREEN to compare prices and stores.
            - If they ask about deals or alerts, refer to ACTIVE_PRICE_ALERTS.
            - 🔥 NEW: If they ask for ANY discounts, deals, or "koi sasti cheez batao" in general, recommend items from LIVE_DEALS showing the discount percentage.
            - Always mention the store name (Daraz, eBay, etc.) from the data.`;
        }

        if (productContext && productContext.title) {
            if (productContext.price === "N/A") {
                systemPrompt += `
                
                ### CURRENT PAGE CONTEXT:
                The user is currently on the "${productContext.title}" page. 
                - Greet them accordingly and ask if they need help finding products on this page.`;
            } 
            else {
                systemPrompt += `
                
                ### CURRENT PRODUCT CONTEXT:
                - EXACT_PRODUCT_NAME: "${productContext.title}"
                - EXACT_PRODUCT_PRICE: "${productContext.price}"`;

                if (productContext.ratingScore || productContext.pros) {
                    systemPrompt += `
                - CUSTOMER_SATISFACTION_SCORE: "${productContext.ratingScore}%"
                - PRODUCT_PROS: "${productContext.pros}"
                - PRODUCT_CONS: "${productContext.cons}"`;
                }

                if (productContext.comparisons && productContext.comparisons !== "No alternatives on screen") {
                    systemPrompt += `
                - ALTERNATIVE_COMPARE_PRODUCTS: "${productContext.comparisons}"`;
                }

                systemPrompt += `
                
                INSTRUCTIONS: 
                - Analyze the current product "${productContext.title}". 
                - Use the pros/cons to give shopping advice.
                - Use ALTERNATIVE_COMPARE_PRODUCTS to suggest better deals from other stores.`;
            }
        }

        
        const firstUserIndex = history.findIndex((m: any) => m.role === 'user');
        let validHistory = [];
        if (firstUserIndex !== -1) {
            validHistory = history.slice(firstUserIndex).map((m: any) => ({
                role: m.role === 'user' ? 'user' : 'model',
                parts: [{ text: m.text || "" }],
            }));
        }

        // --- NAYA GROQ HISTORY MAPPING ADD KIA HAI ---
        let groqHistory: any[] = [];
        if (firstUserIndex !== -1) {
            groqHistory = history.slice(firstUserIndex).map((m: any) => ({
                // Groq expects 'assistant' instead of 'model'
                role: m.role === 'user' ? 'user' : 'assistant', 
                content: m.text || ""
            }));
        }
        // ---------------------------------------------

       
        try {
           
            // --- PURANA GEMINI PRIMARY CALL (Commented out, NOT DELETED) ---
            // const model = genAI.getGenerativeModel({ model: primaryModel });
            // const chat = model.startChat({ history: validHistory });
            // const finalMessage = `${systemPrompt}\n\nUSER QUESTION: ${userMessage}`;
            // const result = await chat.sendMessage(finalMessage);
            // const response = await result.response;
            // return NextResponse.json({ success: true, reply: response.text() });
            // ---------------------------------------------------------------

            // --- NAYA GROQ PRIMARY CALL ---
            const completion = await groq.chat.completions.create({
                messages: [
                    { role: "system", content: systemPrompt },
                    ...groqHistory,
                    { role: "user", content: userMessage }
                ],
                model: "llama-3.3-70b-versatile", 
            });
            return NextResponse.json({ success: true, reply: completion.choices[0].message.content });
            // ------------------------------
            
        } catch (innerError: any) {
            console.warn(`⚠️ Primary failed, switching to: ${fallbackModel}`);
            
            // --- PURANA GEMINI FALLBACK CALL (Commented out, NOT DELETED) ---
            // const modelFallback = genAI.getGenerativeModel({ model: fallbackModel });
            // const chatFallback = modelFallback.startChat({ history: validHistory });
            // const resultFallback = await chatFallback.sendMessage(`${systemPrompt}\n\nUSER QUESTION: ${userMessage}`);
            // const responseFallback = await resultFallback.response;
            // return NextResponse.json({ success: true, reply: responseFallback.text() });
            // ----------------------------------------------------------------

            // --- NAYA GROQ FALLBACK CALL ---
            const completionFallback = await groq.chat.completions.create({
                messages: [
                    { role: "system", content: systemPrompt },
                    ...groqHistory,
                    { role: "user", content: userMessage }
                ],
                model: "llama-3.1-8b-instant", 
            });
            return NextResponse.json({ success: true, reply: completionFallback.choices[0].message.content });
            // -------------------------------
        }

    } catch (error: any) {
        console.error("❌ API Error:", error.message);
        return NextResponse.json({ 
            success: false, 
            reply: " Server is busy. Please try again!" 
        }, { status: 500 });
    }
}