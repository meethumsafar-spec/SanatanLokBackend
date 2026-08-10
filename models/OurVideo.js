const mongoose = require("mongoose");

const OurVideoSchema = new mongoose.Schema(
  {
    // User who uploaded/created the document
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },

    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },

    youtubeUrl: {
      type: String,
      required: true,
      trim: true,
    },

    status: {
      type: String,
      enum: ["active", "draft"],
      default: "draft",
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("OurVideo", OurVideoSchema);