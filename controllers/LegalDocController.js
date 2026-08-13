import crypto from 'crypto';
import { GetObjectCommand, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import LegalDocument from '../models/LegalDocument.js';
import sendRes from '../utils/sendRes.js';
import s3 from '../config/s3.js';

const BUCKET_NAME = process.env.AWS_S3_BUCKET_NAME;


/**
 * Generate unique S3 object key
 */
const generateS3Key = (fileName, tag) => {
  const extension = fileName.includes(".")
    ? fileName.substring(fileName.lastIndexOf("."))
    : "";

  const uniqueId = crypto.randomUUID();

  return `legal-documents/${tag}/${uniqueId}${extension}`;
};


/**
 * Upload file to S3
 */
const uploadToS3 = async (file, key) => {
  if (!BUCKET_NAME) {
    throw new Error('AWS_S3_BUCKET_NAME environment variable is not set');
  }

  const objectKey = key || file?.key;
  const fileBuffer = file?.buffer || file;
  const contentType = file?.mimetype || "application/octet-stream";

  if (!objectKey || !fileBuffer) {
    throw new Error("S3 upload requires a valid file and key");
  }

  const command = new PutObjectCommand({
    Bucket: BUCKET_NAME,
    Key: objectKey,
    Body: fileBuffer,
    ContentType: contentType,
  });

  await s3.send(command);

  return {
    key: objectKey,
    url: `https://${BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${objectKey}`,
  };
};


/**
 * Generate signed URL
 */
const generateSignedUrl = async (key) => {
  if (!BUCKET_NAME) {
    throw new Error('AWS_S3_BUCKET_NAME environment variable is not set');
  }

  if (!key) {
    throw new Error('Key is required to generate signed URL');
  }

  const command = new GetObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key,
  });

  return await getSignedUrl(s3, command, {
    expiresIn: 60 * 15, // 15 minutes
  });
};


/**
 * Delete file from S3
 */
const deleteFromS3 = async (key) => {
  if (!key) return;

  const command = new DeleteObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key,
  });

  await s3.send(command);
};


/**
 * CREATE LEGAL DOCUMENT
 */
const createDoc = async (req, res) => {
  try {
    const {
      tag,
      title,
      visibility = "private",
      version = "1.0",
      description = "",
      publishedAt,
    } = req.body;

    if (!tag || !title) {
      return sendRes(
        res,
        400,
        false,
        "Tag and title are required"
      );
    }

    if (!req.file) {
      return sendRes(
        res,
        400,
        false,
        "Legal document file is required"
      );
    }

    if (!["public", "private"].includes(visibility)) {
      return sendRes(
        res,
        400,
        false,
        "Visibility must be public or private"
      );
    }

    const s3Key = generateS3Key(
      req.file.originalname,
      tag
    );

    await uploadToS3(req.file, s3Key);

    const document = await LegalDocument.create({
      tag,
      title,
      description,
      s3Id: s3Key,

      // Don't permanently store signed URLs for private files
      url:
        visibility === "public"
          ? `https://${BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${s3Key}`
          : "",

      visibility,

      fileName: req.file.originalname,
      mimeType: req.file.mimetype,
      fileSize: req.file.size,

      version,

      active: true,

      publishedAt:
        publishedAt || null,

      uploadedBy:
        req.user?._id || null,
    });

    return sendRes(
      res,
      201,
      true,
      "Legal document created successfully",
      document
    );

  } catch (error) {
    console.error('createDoc error:', error);

    return sendRes(
      res,
      500,
      false,
      'Failed to create legal document'
    );
  }
}

/**
 * GET ALL DOCUMENTS
 */
const getDocs = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      tag,
      visibility = "public",
      active,
    } = req.query;

    const filter = {};

    if (tag) {
      filter.tag = tag.toLowerCase();
    }

    if (visibility) {
      filter.visibility = visibility;
    }

    if (active !== undefined) {
      filter.active = active === "true";
    }

    const pageNumber = Math.max(
      Number(page),
      1
    );

    const limitNumber = Math.min(
      Math.max(Number(limit), 1),
      100
    );

    const skip =
      (pageNumber - 1) * limitNumber;

    const [documents, total] =
      await Promise.all([
        LegalDocument.find(filter)
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limitNumber)
          .populate(
            "uploadedBy",
            "firstName lastName email"
          )
          .lean(),

        LegalDocument.countDocuments(filter),
      ]);

    /*
     * Generate temporary URLs for private documents.
     */
    for (const document of documents) {
      if (
        document.visibility !== "private" &&
        document.s3Id
      ) {
        document.url =
          await generateSignedUrl(
            document.s3Id
          );
      }
    }

    return sendRes(
      res,
      200,
      true,
      "Legal documents fetched successfully",
      {
        documents,
        pagination: {
          page: pageNumber,
          limit: limitNumber,
          total,
          pages: Math.ceil(
            total / limitNumber
          ),
        },
      }
    );
  } catch (error) {
    console.error("getDocs error:", error);

    return sendRes(
      res,
      500,
      false,
      "Failed to fetch legal documents"
    );
  }
};


/**
 * GET SINGLE DOCUMENT
 */
const getDoc = async (req, res) => {
  try {
    const { id } = req.params;

    const document =
      await LegalDocument.findById(id)
        .populate(
          "uploadedBy",
          "firstName lastName email"
        )
        .lean();

    if (!document) {
      return sendRes(
        res,
        404,
        false,
        "Legal document not found"
      );
    }

    /*
     * Public document:
     * URL is already stored.
     *
     * Private document:
     * Generate temporary signed URL.
     */
    if (
      document.visibility === "private" &&
      document.s3Id
    ) {
      document.url =
        await generateSignedUrl(
          document.s3Id
        );
    }

    return sendRes(
      res,
      200,
      true,
      "Legal document fetched successfully",
      document
    );
  } catch (error) {
    console.error("getDoc error:", error);

    return sendRes(
      res,
      500,
      false,
      "Failed to fetch legal document"
    );
  }
};


/**
 * UPDATE LEGAL DOCUMENT
 */
const updateDoc = async (req, res) => {
  try {
    const { id } = req.params;

    const document =
      await LegalDocument.findById(id);

    if (!document) {
      return sendRes(
        res,
        404,
        false,
        "Legal document not found"
      );
    }

    const {
      tag,
      title,
      visibility,
      version,
      description,
      publishedAt,
      active,
    } = req.body;

    /*
     * Update normal fields
     */
    if (tag !== undefined) {
      document.tag = tag;
    }

    if (title !== undefined) {
      document.title = title;
    }

    if (version !== undefined) {
      document.version = version;
    }

    if (description !== undefined) {
      document.description = description;
    }

    if (publishedAt !== undefined) {
      document.publishedAt =
        publishedAt || null;
    }

    if (active !== undefined) {
      document.active =
        active === true ||
        active === "true";
    }

    /*
     * Update visibility
     */
    if (visibility !== undefined) {
      if (
        !["public", "private"].includes(
          visibility
        )
      ) {
        return sendRes(
          res,
          400,
          false,
          "Visibility must be public or private"
        );
      }

      document.visibility =
        visibility;
    }

    /*
     * Replace S3 file
     */
    if (req.file) {
      const oldS3Id =
        document.s3Id;

      const newS3Key =
        generateS3Key(
          req.file.originalname,
          document.tag
        );

      await uploadToS3(
        req.file,
        newS3Key
      );

      document.s3Id =
        newS3Key;

      document.fileName =
        req.file.originalname;

      document.mimeType =
        req.file.mimetype;

      document.fileSize =
        req.file.size;

      /*
       * Update public URL
       */
      if (
        document.visibility ===
        "public"
      ) {
        document.url =
          `https://${BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${newS3Key}`;
      } else {
        document.url = "";
      }

      /*
       * Delete old S3 object
       */
      if (oldS3Id) {
        try {
          await deleteFromS3(
            oldS3Id
          );
        } catch (s3Error) {
          console.error(
            "Failed to delete old S3 file:",
            s3Error
          );
        }
      }
    } else {
      /*
       * Visibility changed from
       * private -> public
       */
      if (
        document.visibility ===
        "public"
      ) {
        document.url =
          `https://${BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${document.s3Id}`;
      } else {
        document.url = "";
      }
    }

    await document.save();

    return sendRes(
      res,
      200,
      true,
      "Legal document updated successfully",
      document
    );
  } catch (error) {
    console.error(
      "updateDoc error:",
      error
    );

    return sendRes(
      res,
      500,
      false,
      "Failed to update legal document"
    );
  }
};


/**
 * DELETE LEGAL DOCUMENT
 */
const deleteDoc = async (req, res) => {
  try {
    const { id } = req.params;

    const document =
      await LegalDocument.findById(id);

    if (!document) {
      return sendRes(
        res,
        404,
        false,
        "Legal document not found"
      );
    }

    /*
     * Delete file from S3
     */
    if (document.s3Id) {
      try {
        await deleteFromS3(
          document.s3Id
        );
      } catch (s3Error) {
        console.error(
          "S3 delete error:",
          s3Error
        );
      }
    }

    /*
     * Delete MongoDB document
     */
    await LegalDocument.findByIdAndDelete(
      id
    );

    return sendRes(
      res,
      200,
      true,
      "Legal document deleted successfully"
    );
  } catch (error) {
    console.error(
      "deleteDoc error:",
      error
    );

    return sendRes(
      res,
      500,
      false,
      "Failed to delete legal document"
    );
  }
};


/**
 * DOWNLOAD / GET PRIVATE FILE URL
 */
const getDocumentUrl = async (req, res) => {
  try {
    const { id } = req.params;

    const document =
      await LegalDocument.findById(id);

    if (!document) {
      return sendRes(
        res,
        404,
        false,
        "Legal document not found"
      );
    }

    if (!document.s3Id) {
      return sendRes(
        res,
        404,
        false,
        "S3 file not found"
      );
    }

    const url =
      await generateSignedUrl(
        document.s3Id
      );

    return sendRes(
      res,
      200,
      true,
      "Document URL generated successfully",
      {
        url,
        expiresIn: 900,
      }
    );
  } catch (error) {
    console.error(
      "getDocumentUrl error:",
      error
    );

    return sendRes(
      res,
      500,
      false,
      "Failed to generate document URL"
    );
  }
};


export {
  createDoc,
  getDocs,
  getDoc,
  updateDoc,
  deleteDoc,
  getDocumentUrl,
  uploadToS3,
  deleteFromS3,
  generateSignedUrl,
};