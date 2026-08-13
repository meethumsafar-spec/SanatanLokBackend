import express from 'express';
import { upload } from '../middleware/upload.js';
import * as LegalDocController from '../controllers/LegalDocController.js';

const router = express.Router();

const { createDoc, getDocs, getDoc, updateDoc, deleteDoc, getDocumentUrl } = LegalDocController;

// CREATE
router.post("/", upload.single("file"), createDoc);

// GET ALL
router.get("/", getDocs);

// GET SINGLE
router.get("/:id", getDoc);

// GET SIGNED URL
router.get("/:id/url", getDocumentUrl);

// UPDATE
router.put("/:id", upload.single("file"), updateDoc);

// DELETE
router.delete("/:id", deleteDoc);

export default router;