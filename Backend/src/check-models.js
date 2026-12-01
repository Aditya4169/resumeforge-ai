// Usage (Backend folder mein):  node check-models.js
// Ye batata hai ki tumhari API key par kaun se Gemini models abhi kaam kar rahe hain.
require("dotenv").config();
const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({ apiKey: process.env.GOOGLE_GENAI_API_KEY });

const CANDIDATES = [
    "gemini-4-hydrogen",
    "gemini-3.8-flash",
    "gemini-3.7-flash",
    "gemini-3.5-flash",
    "gemini-3.5-flash-lite"
];

(async () => {
    console.log("Testing models with a tiny prompt...\n");

    for (const model of CANDIDATES) {
        const start = Date.now();
        try {
            const response = await ai.models.generateContent({
                model,
                contents: "Reply with the single word: ok"
            });
            console.log(`OK    ${model}  (${Date.now() - start} ms)  -> ${response.text?.trim()}`);
        } catch (error) {
            console.log(`FAIL  ${model}  status ${error.status}  ${String(error.message).slice(0, 90)}`);
        }
    }
})();