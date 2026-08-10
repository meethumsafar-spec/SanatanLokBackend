const mongoose = require("mongoose");

const LegalDocumentSchema = new mongoose.Schema(
  {
    tag: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      index: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    // S3 object key / ID
    s3Id: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },

    // Public URL if the file is public,
    // or generated/signed URL if private
    url: {
      type: String,
      trim: true,
      default: "",
    },

    // File visibility
    visibility: {
      type: String,
      enum: ["public", "private"],
      default: "private",
      index: true,
    },

    // Actual file name
    fileName: {
      type: String,
      trim: true,
      default: "",
    },

    // MIME type: application/pdf, image/png, etc.
    mimeType: {
      type: String,
      trim: true,
      default: "",
    },

    // File size in bytes
    fileSize: {
      type: Number,
      default: 0,
    },

    // Document version
    version: {
      type: String,
      default: "1.0",
      trim: true,
    },

    // Whether this document is currently active
    active: {
      type: Boolean,
      default: true,
      index: true,
    },

    // Optional publication date
    publishedAt: {
      type: Date,
      default: null,
    },

    // User who uploaded/created the document
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model(
  "LegalDocument",
  LegalDocumentSchema
);