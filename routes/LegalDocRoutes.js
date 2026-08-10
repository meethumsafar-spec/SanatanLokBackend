const express = require("express");

const router = express.Router();

const { upload } = require("../middleware/upload.js");

const {
  createDoc,
  getDocs,
  getDoc,
  updateDoc,
  deleteDoc,
  getDocumentUrl,
} = require("../controllers/LegalDocController.js");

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

module.exports = router;