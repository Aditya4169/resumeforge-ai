const express = require("express");
const app = express();
const cookieParser = require("cookie-parser")
const cors = require("cors")
const mongoose = require("mongoose")
const connectToDB = require("./config/database")


app.use(express.json());
app.use(cookieParser());
app.use(cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials:true
}))
// Vercel par har request se pehle database connect hone ka intezaar karo.
// (Response bhejte hi Vercel function ko rok deta hai, isliye background mein connect nahi chalta.)
app.use(async (req, res, next) => {
    if (req.method !== "OPTIONS") {
        await connectToDB();
    }
    next();
});

// Jaanch ke liye: browser mein /api/health kholo to database ka haal dikhta hai
app.get("/api/health", (req, res) => {
    res.json({
        dbState: mongoose.connection.readyState, // 1 = connected, 0 = disconnected
        dbError: global.dbError || null,
        hasMongoUri: Boolean(process.env.MONGO_URI),
        hasJwtSecret: Boolean(process.env.JWT_SECRET),
        frontendUrl: process.env.FRONTEND_URL || null
    });
});

// require all the routes here
const authRouter = require("./routes/auth.routes")
const interviewRouter = require("./routes/interview.routes");

//using all the routes here 
app.use("/api/auth", authRouter);
app.use("/api/interview", interviewRouter);

module.exports = app;