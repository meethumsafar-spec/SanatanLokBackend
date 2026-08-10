const mongoose = require("mongoose");
const connectDb = (dbUrl) => {
    try {
        if (!dbUrl) {
            throw new Error("Database URL is not provided.");
        }
        mongoose.connect(dbUrl);
        console.log("Connected to the database successfully.");
    } catch (error) {
        console.error("Error connecting to the database:", error);
    }
};

module.exports = connectDb;