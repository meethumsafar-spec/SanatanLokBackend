const mongoose = require("mongoose");

const GallerySchema = new mongoose.Schema(
    {
        // User who uploaded/created the gallery image
        uploadedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null,
            index: true,
        },

        // Gallery image title
        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 200,
        },

        // Optional image description
        description: {
            type: String,
            trim: true,
            maxlength: 2000,
            default: "",
        },

        // S3 public URL
        imageUrl: {
            type: String,
            required: true,
            trim: true,
        },

        // S3 object key - important for deleting image from S3
        imageKey: {
            type: String,
            required: true,
            trim: true,
        },

        // Original file name
        originalName: {
            type: String,
            trim: true,
            default: "",
        },

        // MIME type: image/jpeg, image/png, etc.
        mimeType: {
            type: String,
            trim: true,
            default: "",
        },

        // File size in bytes
        size: {
            type: Number,
            default: 0,
        },

        // Gallery visibility
        status: {
            type: String,
            enum: ["active", "draft"],
            default: "draft",
            index: true,
        },

        // Optional ordering for gallery
        order: {
            type: Number,
            default: 0,
            index: true,
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("Gallery", GallerySchema);