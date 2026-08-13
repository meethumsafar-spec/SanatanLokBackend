import Gallery from '../models/Gallery.js';
import sendRes from '../utils/sendRes.js';

import { uploadToS3, deleteFromS3, generateSignedUrl } from './LegalDocController.js';

const withGallerySignedUrl = async (galleryItem) => {
    if (!galleryItem || !galleryItem.imageKey) {
        return galleryItem;
    }

    const signedUrl = await generateSignedUrl(galleryItem.imageKey);
    return {
        ...galleryItem.toObject ? galleryItem.toObject() : galleryItem,
        imageUrl: signedUrl,
    };
};

/**
 * Upload Gallery Image
 * POST /api/gallery
 */
const uploadImage = async (req, res) => {
    try {
        const {
            title,
            description,
            status,
            order,
        } = req.body;

        if (!title) {
            return sendRes(
                res,
                400,
                false,
                "Title is required"
            );
        }

        if (!req.file) {
            return sendRes(
                res,
                400,
                false,
                "Gallery image is required"
            );
        }

        // Upload image to S3
        const s3Key = `gallery/${Date.now()}-${req.file.originalname}`;
        const s3Result = await uploadToS3(
            req.file,
            s3Key
        );

        if (!s3Result?.url || !s3Result?.key) {
            return sendRes(
                res,
                500,
                false,
                "Failed to upload gallery image"
            );
        }

        const gallery = await Gallery.create({
            uploadedBy: req.user.id,

            title,

            description: description || "",

            imageUrl: s3Result.url,

            imageKey: s3Result.key,

            originalName: req.file.originalname,

            mimeType: req.file.mimetype,

            size: req.file.size,

            status: status || "draft",

            order: order ? Number(order) : 0,
        });

        const url = await generateSignedUrl(s3Result?.key);

        return sendRes(
            res,
            201,
            true,
            "Gallery image uploaded successfully",
            {
                title: gallery?.title,
                description: gallery?.description,
                status: gallery?.status,
                order: gallery?.order,
                imageUrl: url,
                imageKey: gallery?.imageKey
            }
        );

    } catch (error) {
        console.error("Upload Gallery Image Error:", error);

        return sendRes(
            res,
            500,
            false,
            "Failed to upload gallery image"
        );
    }
};


/**
 * Get All Gallery Images
 * GET /api/gallery
 */
const getGallery = async (req, res) => {
    try {
        const gallery = await Gallery.find()
            .populate(
                "uploadedBy",
                "firstName lastName email"
            )
            .sort({
                order: 1,
                createdAt: -1,
            })
            .lean();
        console.log(gallery);
        
        if(!gallery){
            return sendRes(
                res,
                200,
                true,
                "Gallery fetched successfully",
                []
            );
        }

        const galleryWithUrls = await Promise.all(
            gallery.map(async (item) => {
                if (!item.imageKey) return item;

                const signedUrl = await generateSignedUrl(item.imageKey);
                return {
                    ...item,
                    imageUrl: signedUrl,
                };
            })
        );

        return sendRes(
            res,
            200,
            true,
            "Gallery fetched successfully",
            galleryWithUrls
        );

    } catch (error) {
        console.error("Get Gallery Error:", error);

        return sendRes(
            res,
            500,
            false,
            "Failed to fetch gallery"
        );
    }
};


/**
 * Get Active Gallery
 * GET /api/gallery/active
 */
const getActiveGallery = async (req, res) => {
    try {
        const gallery = await Gallery.find({
            status: "active",
        })
            .sort({
                order: 1,
                createdAt: -1,
            })
            .lean();

        const galleryWithUrls = await Promise.all(
            gallery.map(async (item) => {
                if (!item.imageKey) return item;

                const signedUrl = await generateSignedUrl(item.imageKey);
                return {
                    ...item,
                    imageUrl: signedUrl,
                };
            })
        );

        return sendRes(
            res,
            200,
            true,
            "Active gallery fetched successfully",
            galleryWithUrls
        );

    } catch (error) {
        console.error(
            "Get Active Gallery Error:",
            error
        );

        return sendRes(
            res,
            500,
            false,
            "Failed to fetch active gallery"
        );
    }
};


/**
 * Get Single Gallery Image
 * GET /api/gallery/:id
 */
const getGalleryById = async (req, res) => {
    try {
        const { id } = req.params;

        const gallery = await Gallery.findById(id)
            .populate(
                "uploadedBy",
                "firstName lastName email"
            )
            .lean();

        if (!gallery) {
            return sendRes(
                res,
                404,
                false,
                "Gallery image not found"
            );
        }

        const galleryWithUrl = gallery.imageKey
            ? {
                ...gallery,
                imageUrl: await generateSignedUrl(gallery.imageKey),
            }
            : gallery;

        return sendRes(
            res,
            200,
            true,
            "Gallery image fetched successfully",
            galleryWithUrl
        );

    } catch (error) {
        console.error(
            "Get Gallery Image Error:",
            error
        );

        return sendRes(
            res,
            500,
            false,
            "Failed to fetch gallery image"
        );
    }
};


/**
 * Update Gallery Image
 * PUT /api/gallery/:id
 *
 * Image is optional.
 * If a new image is uploaded:
 * 1. Upload new image to S3
 * 2. Delete old image from S3
 * 3. Update MongoDB
 */
const updateGallery = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            title,
            description,
            status,
            order,
        } = req.body;

        const gallery = await Gallery.findById(id);

        if (!gallery) {
            return sendRes(
                res,
                404,
                false,
                "Gallery image not found"
            );
        }

        /*
         * Update text fields
         */
        if (title !== undefined) {
            if (!title.trim()) {
                return sendRes(
                    res,
                    400,
                    false,
                    "Title cannot be empty"
                );
            }

            gallery.title = title;
        }

        if (description !== undefined) {
            gallery.description = description;
        }

        if (status !== undefined) {
            if (!["active", "draft"].includes(status)) {
                return sendRes(
                    res,
                    400,
                    false,
                    "Status must be either active or draft"
                );
            }

            gallery.status = status;
        }

        if (order !== undefined) {
            gallery.order = Number(order);
        }


        /*
         * If new image is uploaded
         */
        if (req.file) {

            const oldImageKey = gallery.imageKey;

            const newKey =
                `gallery/${Date.now()}-${req.file.originalname}`;

            // Upload new image
            const s3Result = await uploadToS3(
                req.file,
                newKey
            );

            if (!s3Result?.url || !s3Result?.key) {
                return sendRes(
                    res,
                    500,
                    false,
                    "Failed to upload updated gallery image"
                );
            }

            // Update MongoDB
            gallery.imageUrl = s3Result.url;
            gallery.imageKey = s3Result.key;
            gallery.originalName =
                req.file.originalname;
            gallery.mimeType =
                req.file.mimetype;
            gallery.size =
                req.file.size;

            await gallery.save();

            /*
             * Delete old S3 image only after
             * MongoDB update succeeds.
             */
            if (oldImageKey) {
                try {
                    await deleteFromS3(oldImageKey);
                } catch (s3Error) {
                    console.error(
                        "Old S3 image deletion failed:",
                        s3Error
                    );
                }
            }

        } else {
            await gallery.save();
        }


        return sendRes(
            res,
            200,
            true,
            "Gallery updated successfully",
            gallery
        );

    } catch (error) {
        console.error(
            "Update Gallery Error:",
            error
        );

        return sendRes(
            res,
            500,
            false,
            "Failed to update gallery"
        );
    }
};


/**
 * Delete Gallery Image
 * DELETE /api/gallery/:id
 */
const deleteGallery = async (req, res) => {
    try {
        const { id } = req.params;

        const gallery = await Gallery.findById(id);

        if (!gallery) {
            return sendRes(
                res,
                404,
                false,
                "Gallery image not found"
            );
        }

        /*
         * Delete image from S3 first
         */
        if (gallery.imageKey) {
            try {
                await deleteFromS3(
                    gallery.imageKey
                );
            } catch (s3Error) {
                console.error(
                    "S3 Delete Error:",
                    s3Error
                );

                return sendRes(
                    res,
                    500,
                    false,
                    "Failed to delete image from storage"
                );
            }
        }

        /*
         * Delete MongoDB document
         */
        await Gallery.findByIdAndDelete(id);

        return sendRes(
            res,
            200,
            true,
            "Gallery image deleted successfully"
        );

    } catch (error) {
        console.error(
            "Delete Gallery Error:",
            error
        );

        return sendRes(
            res,
            500,
            false,
            "Failed to delete gallery image"
        );
    }
};


export { uploadImage, getGallery, getActiveGallery, getGalleryById, updateGallery, deleteGallery };