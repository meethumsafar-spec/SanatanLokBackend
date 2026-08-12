const multer = require("multer");
const multerS3 = require("multer-s3");
const { S3Client } = require("@aws-sdk/client-s3");

const s3 = new S3Client({
    region: process.env.AWS_REGION,
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    },
});

const galleryUpload = multer({
    storage: multerS3({
        s3,
        bucket: process.env.AWS_S3_BUCKET_NAME,

        key: (req, file, cb) => {
            const fileName =
                `${Date.now()}-${file.originalname.replace(/\s+/g, "-")}`;

            cb(null, `gallery/${fileName}`);
        },

        contentType: multerS3.AUTO_CONTENT_TYPE,
    }),

    fileFilter: (req, file, cb) => {
        const mimeIsImage = file.mimetype && file.mimetype.startsWith("image/");
        const extensionMatches = /\.(jpg|jpeg|png|gif|webp|bmp|svg|tiff|tif|heic|heif|avif|jfif)$/i.test(
            file.originalname || ""
        );

        if (mimeIsImage || extensionMatches) {
            cb(null, true);
        } else {
            cb(new Error("Only image files are allowed"), false);
        }
    },

    limits: {
        fileSize: 5 * 1024 * 1024, // 5 MB
    },
});

module.exports = {
    galleryUpload,
};