
require('dotenv').config({ path: '.env.local' });

async function getAvailableModels() {
    const key = process.env.GEMINI_API_KEY;
    if (!key) { console.log("❌ Key Missing"); return; }

    console.log("📡 Connecting to Google Servers...");
    
    
    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${key}`;

    try {
        const response = await fetch(url);
        const data = await response.json();

        if (data.error) {
            console.error("❌ API ERROR:", data.error.message);
            return;
        }

        if (!data.models) {
            console.log("⚠️ No models found. Is API Key valid?");
            return;
        }

        console.log("\n✅ AVAILABLE MODELS FOR YOUR KEY:");
        data.models.forEach((m: any) => {
           
            if (m.supportedGenerationMethods && m.supportedGenerationMethods.includes("generateContent")) {
                console.log(`- ${m.name.replace("models/", "")}`);
            }
        });

    } catch (error) {
        console.error("Network Error:", error);
    }
}

getAvailableModels();