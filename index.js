import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import morgan from 'morgan';
import path from 'path';
import { fileURLToPath } from 'url';
import sendRes from './utils/sendRes.js';
import connectDb from './config/db.js';
const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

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
import userRoutes from './routes/UserRoutes.js';
import adminRoutes from './routes/AdminRoutes.js';
import legalDocRoutes from './routes/LegalDocRoutes.js';
import ourVideoRoutes from './routes/OurVideoRoutes.js';
import galleryRoutes from './routes/galleryRoutes.js';
import campaignRoutes from './routes/campaignRoutes.js';
import smsRoutes from './routes/smsRoutes.js';

const API_VERSION = process.env.API_VERSION || 'v1';

// routes middleware
app.use(`/${API_VERSION}/user`, userRoutes);
app.use(`/${API_VERSION}/admin`, adminRoutes);
app.use(`/${API_VERSION}/doc`, legalDocRoutes);
app.use(`/${API_VERSION}/our-videos`, ourVideoRoutes);
app.use(`/${API_VERSION}/gallery`, galleryRoutes);
app.use(`/${API_VERSION}/campaign`, campaignRoutes);
app.use(`/${API_VERSION}/sms`, smsRoutes);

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