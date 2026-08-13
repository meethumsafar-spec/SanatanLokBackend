import mongoose from 'mongoose';

const GallerySchema = new mongoose.Schema(
  {
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: '',
    },

    imageUrl: {
      type: String,
      required: true,
      trim: true,
    },

    imageKey: {
      type: String,
      required: true,
      trim: true,
    },

    originalName: {
      type: String,
      trim: true,
      default: '',
    },

    mimeType: {
      type: String,
      trim: true,
      default: '',
    },

    size: {
      type: Number,
      default: 0,
    },

    status: {
      type: String,
      enum: ['active', 'draft'],
      default: 'draft',
      index: true,
    },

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

export default mongoose.model('Gallery', GallerySchema);
