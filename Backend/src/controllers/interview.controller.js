const mongoose = require("mongoose");
const pdfParse = require("pdf-parse");
const genrateInterviewReport = require("../services/ai.service");
const interviewReportModel = require("../models/interviewReport.model");

async function genrateInterviewReportController(req, res) {
    try {
        let resumeContent = "";

        const { selfDescription, jobDescription } = req.body;

        // Job description required hai, khaali hone par AI ko call mat karo
        if (!jobDescription || !jobDescription.trim()) {
            return res.status(400).json({
                message: "Job description is required"
            });
        }

        if (req.file) {
            if (req.file.mimetype !== "application/pdf") {
                return res.status(400).json({
                    message: "Only PDF files are allowed"
                });
            }

            // pdf-parse v2 ka documented tareeka: { data: buffer }
            const parser = new pdfParse.PDFParse({ data: req.file.buffer });

            try {
                const pdfData = await parser.getText();
                resumeContent = pdfData.text;
            } finally {
                // parser ko hamesha band karo, warna memory leak hota hai
                await parser.destroy();
            }
        }

        const interViewReportByAi = await genrateInterviewReport({
            resume: resumeContent,
            selfDescription,
            jobDescription
        });

        const interviewReport = await interviewReportModel.create({
            user: req.user.id,
            resume: resumeContent,
            selfDescription,
            jobDiscription: jobDescription,
            ...interViewReportByAi,
            tittle: interViewReportByAi.tittle || "Software Development Engineer"
        });

        res.status(201).json({
            message: "Interview report generated successfully",
            InterviewReport: interviewReport
        });

    } catch (error) {
        console.log("Generate Interview Report Error:", error);

        // Gemini busy (503) ya rate limit (429) par user ko saaf message do
        if (error.status === 503 || error.status === 429) {
            return res.status(503).json({
                message: "The AI service is busy right now. Please try again in a minute.",
                error: error.message
            });
        }

        res.status(500).json({
            message: "Failed to generate interview report",
            error: error.message
        });
    }
}


async function getInterviewReportByIdController(req, res) {
    try {
        const { interviewId } = req.params;

        // Galat id format hone par mongoose CastError (500) deta hai, usse pehle hi rok do
        if (!mongoose.isValidObjectId(interviewId)) {
            return res.status(404).json({
                message: "Interview report not found."
            });
        }

        const interviewReport = await interviewReportModel.findOne({
            _id: interviewId,
            user: req.user.id
        });

        if (!interviewReport) {
            return res.status(404).json({
                message: "Interview report not found."
            });
        }

        res.status(200).json({
            message: "Interview report fetched successfully",
            InterviewReport: interviewReport
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: "Failed to fetch interview report",
            error: error.message
        });
    }
}


async function getAllInterviewReportsController(req, res) {
    try {
        // Model mein field ka naam `jobDiscription` hai, isliye wahi exclude karna hai
        const interviewReports = await interviewReportModel
            .find({ user: req.user.id })
            .sort({ createdAt: -1 })
            .select("-resume -selfDescription -jobDiscription -__v -technicalQuestions -behavioralQuestions -skillGaps -preparationPlan");
        res.status(200).json({
            message: "Interview reports fetched successfully",
            InterviewReports: interviewReports
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: "Failed to fetch interview reports",
            error: error.message
        });
    }
}


module.exports = {
    genrateInterviewReportController,
    getInterviewReportByIdController,
    getAllInterviewReportsController
};