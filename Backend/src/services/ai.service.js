const { GoogleGenAI } = require("@google/genai");
const { z } = require("zod");
// FIX: zod v4 install hai, isliye `zod-to-json-schema` ki jagah zod ka apna z.toJSONSchema() use hota hai

const ai = new GoogleGenAI({
    apiKey: process.env.GOOGLE_GENAI_API_KEY
});

const interviewReportSchema = z.object({
    matchScore: z.number(),

    technicalQuestions: z.array(z.object({
        question: z.string(),
        intention: z.string(),
        answer: z.string()
    })),

    behavioralQuestions: z.array(z.object({
        question: z.string(),
        intention: z.string(),
        answer: z.string()
    })),

    skillGaps: z.array(z.object({
        skill: z.string(),
        severity: z.enum(["low", "medium", "high"])
    })),

    preparationPlan: z.array(z.object({
        day: z.number(),
        focus: z.string(),
        tasks: z.array(z.string())
    })),

    tittle: z.string()
});

// Gemini ko JSON schema chahiye, `$schema` key uske liye zaroori nahi
const { $schema, ...interviewReportJsonSchema } = z.toJSONSchema(interviewReportSchema);

// Gemini kabhi kabhi "high demand" (503) ya rate limit (429) deta hai.
// Aise temporary errors par thodi der ruk kar dobara try karte hain,
// aur phir bhi na chale to doosre model par jaate hain.
// Google ki docs ke hisaab se abhi ka naya lineup Gemini 4 hai, isliye usse pehle try karte hain
// Agar koi model Google ke paas available nahi hai (404), to code usse apne aap skip kar deta hai.
// gemini-2.5-* ab naye users ke liye band hain (Google ne 404 diya), isliye hata diye.
const MODELS = [
    "gemini-4-hydrogen",
    "gemini-3.8-flash",
    "gemini-3.7-flash",
    "gemini-3.5-flash",
    "gemini-3.5-flash-lite"
];
const RETRY_STATUS = [429, 500, 503, 504];
const MAX_ATTEMPTS_PER_MODEL = 2;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function generateWithRetry(prompt) {
    let lastError;
    let lastRetryableError;

    for (const model of MODELS) {
        for (let attempt = 1; attempt <= MAX_ATTEMPTS_PER_MODEL; attempt++) {
            try {
                return await ai.models.generateContent({
                    model,
                    contents: prompt,
                    config: {
                        responseMimeType: "application/json",
                        // FIX: JSON schema ke liye `responseJsonSchema` field hai
                        responseJsonSchema: interviewReportJsonSchema
                    }
                });
            } catch (error) {
                lastError = error;

                // Model ka naam ya support nahi mila (404) to is model ko chhod kar agle par jao
                if (error.status === 404) {
                    console.log(`Gemini ${model} not available (404), trying next model`);
                    break;
                }

                // Sirf temporary errors par retry karo, baaki (jaise 400, 403) turant bahar
                if (!RETRY_STATUS.includes(error.status)) {
                    throw error;
                }

                lastRetryableError = error;

                console.log(`Gemini ${model} failed (status ${error.status}), attempt ${attempt}/${MAX_ATTEMPTS_PER_MODEL}`);

                if (attempt < MAX_ATTEMPTS_PER_MODEL) {
                    await sleep(3000 * attempt);
                }
            }
        }
    }

    // FIX: 503 ke baad aakhri model 404 de to bhi asli (503) error aage bhejo,
    // taaki user ko "AI service busy" ka sahi message mile
    throw lastRetryableError || lastError;
}

async function genrateInterviewReport({
    resume,
    selfDescription,
    jobDescription
}) {
    try {

        const prompt = `
You are an expert technical interviewer and career coach.

Analyze the candidate's profile and generate a detailed interview preparation report.

CANDIDATE RESUME:
${resume || "No resume provided"}

SELF DESCRIPTION:
${selfDescription || "No self description provided"}

JOB DESCRIPTION:
${jobDescription}

INSTRUCTIONS:

1. Calculate a realistic matchScore between 0 and 100.

2. Generate at least 8 relevant technicalQuestions.
   Each question must contain:
   - question
   - intention
   - detailed answer explaining how to approach it.

3. Generate at least 5 behavioralQuestions.
   Each question must contain:
   - question
   - intention
   - detailed answer using practical examples or STAR method.

4. Identify relevant skillGaps based on the difference
   between candidate skills and job requirements.
   Assign severity: low, medium, or high.

5. Generate a complete 7-day preparationPlan.
   Each day must contain:
   - day (1 to 7)
   - focus
   - at least 3 practical tasks.

6. Set tittle to the actual job title from the job description.

IMPORTANT:
- Do not return empty arrays unless there is genuinely
  no relevant information.
- Do not invent candidate experience.
- Make questions specific to the job description.
- Provide practical and detailed answers.
- Return valid JSON matching the required schema.
`;

        const response = await generateWithRetry(prompt);

        if (!response.text) {
            throw new Error("Gemini returned an empty response");
        }

        console.log("Gemini Response:", response.text);

        const result = JSON.parse(response.text);

        const validatedResult = interviewReportSchema.parse(result);

        console.log("Generated Technical Questions:",
            validatedResult.technicalQuestions.length);

        console.log("Generated Behavioral Questions:",
            validatedResult.behavioralQuestions.length);

        console.log("Generated Preparation Days:",
            validatedResult.preparationPlan.length);

        return validatedResult;

    } catch (error) {
        console.error("Gemini AI Service Error:", error);
        throw error;
    }
}

module.exports = genrateInterviewReport;