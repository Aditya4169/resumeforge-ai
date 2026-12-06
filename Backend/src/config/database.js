const mongoose = require('mongoose')

// Serverless (Vercel) mein connection ko dobara dobara na banane ke liye cache karte hain
const cache = global._mongoCache || (global._mongoCache = { promise: null })

async function connectToDB(){
    if (mongoose.connection.readyState === 1) {
        return;
    }

    if (!cache.promise) {
        cache.promise = mongoose
            .connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 8000 })
            .then(() => {
                global.dbError = null;
                console.log("Connected to DataBase")
            })
            .catch((err) => {
                // Agli request par dobara koshish ho, aur /api/health par asli wajah dikhe
                cache.promise = null;
                global.dbError = `${err.name}: ${err.message}`;
                console.log("MongoDB connection error:", err.message);
            })
    }

    await cache.promise;
}
module.exports = connectToDB;