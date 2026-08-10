const express = require("express");

const {
    createVideo,
    getVideos,
    getActiveVideos,
    getVideoById,
    updateVideo,
    deleteVideo,
} = require("../controllers/ourVideoController.js");

const authMiddleware = require("../middleware/AdminAuth.js");

const router = express.Router();

router.post("/", authMiddleware, createVideo);

router.get("/", getVideos);

router.get("/active", getActiveVideos);

router.get("/:id", getVideoById);

router.put("/:id", authMiddleware, updateVideo);

router.delete("/:id", authMiddleware, deleteVideo);

module.exports = router;