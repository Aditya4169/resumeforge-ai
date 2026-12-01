
require("dotenv").config();

const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
    apiKey: process.env.GOOGLE_GENAI_API_KEY
});

async function testGemini() {
    try {
        const response = await ai.models.list();

        console.log("\nAvailable models:\n");

        for await (const model of response) {
            if (model.supportedActions?.includes("generateContent")) {
                console.log(model.name);
            }
        }

    } catch (error) {
        console.log("ERROR:", error.message);
    }
}

testGemini();
