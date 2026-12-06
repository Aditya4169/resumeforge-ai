// Ye DNS setting sirf apne computer ke liye hai, Vercel par ki zaroorat nahi
if (!process.env.VERCEL) {
    require("node:dns").setServers(["8.8.8.8", "1.1.1.1"]);
}

require("dotenv").config();

const app = require("./src/app");
const connectToDB = require("./src/config/database");
connectToDB();

// Vercel par app.listen ki zaroorat nahi, wahan app export hota hai
if (!process.env.VERCEL) {
    app.listen(3000, () => {
        console.log("server is running on port 3000");
    });
}

module.exports = app;