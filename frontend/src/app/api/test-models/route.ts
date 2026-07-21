import { NextResponse } from "next/server";

export async function GET() {
    try {
        const apiKey = process.env.GEMINI_API_KEY || "";
        
        // Agar key nahi hai toh error return karein
        if (!apiKey) {
            return NextResponse.json({ success: false, error: "API Key is missing in .env" });
        }

        // Direct Google API ko hit karna (SDK ke jhanjhat se pak)
        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error?.message || "Failed to fetch models");
        }

        // Terminal mein saaf list dikhane ke liye
        console.log("--- AVAILABLE MODELS LIST ---");
        data.models.forEach((m: any) => {
            console.log(`ID: ${m.name} | Methods: ${m.supportedGenerationMethods}`);
        });
        console.log("-----------------------------");

        return NextResponse.json({
            success: true,
            total: data.models.length,
            models: data.models.map((m: any) => m.name)
        });

    } catch (error: any) {
        console.error("Test API Error:", error.message);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}