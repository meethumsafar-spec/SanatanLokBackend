require('dotenv').config();
const cors = require("cors");
const express = require('express');
const morgan = require("morgan");
const path = require("path");
const sendRes = require("./utils/sendRes.js");
const app = express();
const connectDb = require("./config/db.js");

app.use(express.json());
app.use(
    cors({
        origin: "http://localhost:5173",
        credentials: true,
    })
);
app.use(express.urlencoded({ extended: true }));
app.use(morgan("tiny"));

connectDb(process.env.MONGODB_URI)

// routes
const userRoutes = require("./routes/UserRoutes.js");
const adminRoutes = require("./routes/AdminRoutes.js");
const legalDocRoutes = require("./routes/LegalDocRoutes.js");
const ourVideoRoutes = require("./routes/OurVideoRoutes.js");
const galleryRoutes = require("./routes/galleryRoutes.js");
const campaignRoutes = require("./routes/campaignRoutes.js");

const API_VERSION = process.env.API_VERSION || 'v1';

// routes middleware
app.use(`/${API_VERSION}/user`, userRoutes);
app.use(`/${API_VERSION}/admin`, adminRoutes);
app.use(`/${API_VERSION}/doc`, legalDocRoutes);
app.use(`/${API_VERSION}/our-videos`, ourVideoRoutes);
app.use(`/${API_VERSION}/gallery`, galleryRoutes);
app.use(`/${API_VERSION}/campaign`, campaignRoutes);

// Define your routes here
app.get('/api', (req, res) => {
    res.json({ status: true, message: 'Welcome to the API!' });
});

// React build folder
const reactBuildPath = path.join(__dirname, "react-app");

// Serve React static files
app.use(express.static(reactBuildPath));

// React Router fallback
app.get(/.*/, (req, res) => {
    res.sendFile(path.join(reactBuildPath, "index.html"));
});

app.use((err,req,res,next) => {
    console.log(`Server Crash : ${err?.message}`);
    return sendRes(res, 500, false, err?.message)
});

// Start the server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});