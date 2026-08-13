import mongoose from 'mongoose';

const LegalDocumentSchema = new mongoose.Schema(
  {
    tag: { type: String, required: true, trim: true, lowercase: true, index: true },
    title: { type: String, required: true, trim: true, lowercase: true, index: true },
    s3Id: { type: String, required: true, trim: true, unique: true },
    url: { type: String, trim: true, default: '' },
    visibility: { type: String, enum: ['public', 'private'], default: 'private', index: true },
    fileName: { type: String, trim: true, default: '' },
    mimeType: { type: String, trim: true, default: '' },
    fileSize: { type: Number, default: 0 },
    version: { type: String, default: '1.0', trim: true },
    active: { type: Boolean, default: true, index: true },
    publishedAt: { type: Date, default: null },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

export default mongoose.model('LegalDocument', LegalDocumentSchema);