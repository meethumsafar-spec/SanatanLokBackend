const express = require("express");
const {
    uploadImage,
    getGallery,
    getActiveGallery,
    getGalleryById,
    updateGallery,
    deleteGallery,
} = require("../controllers/galleryController.js");
const authMiddleware = require("../middleware/AdminAuth.js");
const {imageUpload} = require("../middleware/upload.js");
const router = express.Router();

// Create
router.post("/", authMiddleware, imageUpload.single("image"), uploadImage);

// Get all
router.get("/", getGallery);

// Get active
router.get("/active", getActiveGallery);

// Get single
router.get("/:id", getGalleryById);

// Update
router.put("/:id", authMiddleware, imageUpload.single("image"), updateGallery);

// Delete
router.delete("/:id", authMiddleware, deleteGallery);

module.exports = router;