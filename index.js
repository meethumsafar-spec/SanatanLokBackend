require('dotenv').config();
const express = require('express');
const app = express();
const connectDb = require("./config/db.js");

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

connectDb(process.env.MONGODB_URI)

// routes
const userRoutes = require("./routes/UserRoutes.js");
const adminRoutes = require("./routes/AdminRoutes.js");
const legalDocRoutes = require("./routes/LegalDocRoutes.js");
const ourVideoRoutes = require("./routes/OurVideoRoutes.js");
const galleryRoutes = require("./routes/galleryRoutes.js");

const API_VERSION = process.env.API_VERSION || 'v1';

// routes middleware
app.use(`/${API_VERSION}/user`, userRoutes);
app.use(`/${API_VERSION}/admin`, adminRoutes);
app.use(`/${API_VERSION}/admin/doc`, legalDocRoutes);
app.use(`/${API_VERSION}/admin/our-videos`, ourVideoRoutes);
app.use(`/${API_VERSION}/admin/gallery`, galleryRoutes);

// Define your routes here
app.get('/', (req, res) => {
    res.json({ status: true, message: 'Welcome to the API!' });
});


app.use((err,req,res,next)=>{
    console.log(`Server Crash : ${err?.message}`);
});

// Start the server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});