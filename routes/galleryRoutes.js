import express from 'express';
import { uploadImage, getGallery, getActiveGallery, getGalleryById, updateGallery, deleteGallery } from '../controllers/GalleryController.js';
import authMiddleware from '../middleware/AdminAuth.js';
import { imageUpload } from '../middleware/upload.js';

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

export default router;