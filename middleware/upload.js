const multer = require("multer");

const storage = multer.memoryStorage();

const isAllowedImageFile = (file) => {
    if (!file) return false;

    const mimeIsImage = file.mimetype && file.mimetype.startsWith("image/");
    const extensionMatches = /\.(jpg|jpeg|png|gif|webp|bmp|svg|tiff|tif|heic|heif|avif|jfif)$/i.test(
        file.originalname || ""
    );

    return mimeIsImage || extensionMatches;
};

/*
 * General upload
 * PDF, JPG, PNG, WEBP, DOC, DOCX
 */
const upload = multer({
    storage,

    limits: {
        fileSize: 10 * 1024 * 1024, // 10 MB
    },

    fileFilter: (req, file, cb) => {
        const allowedTypes = [
            "application/pdf",
            "image/jpeg",
            "image/png",
            "image/webp",
            "application/msword",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        ];

        const isImage = isAllowedImageFile(file);

        if (isImage || allowedTypes.includes(file.mimetype)) {
            return cb(null, true);
        }

        return cb(
            new Error(
                "Only PDF, JPG, PNG, WEBP, DOC, DOCX and image files are allowed"
            ),
            false
        );
    },
});


/*
 * Image upload
 * All common image file types
 */
const imageUpload = multer({
    storage,

    limits: {
        fileSize: 10 * 1024 * 1024, // 10 MB
    },

    fileFilter: (req, file, cb) => {
        if (isAllowedImageFile(file)) {
            return cb(null, true);
        }

        return cb(
            new Error(
                "Only image files are allowed"
            ),
            false
        );
    },
});


module.exports = {
    upload,
    imageUpload,
};