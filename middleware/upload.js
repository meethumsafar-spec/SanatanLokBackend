const multer = require("multer");

const storage = multer.memoryStorage();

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

        if (!allowedTypes.includes(file.mimetype)) {
            return cb(
                new Error(
                    "Only PDF, JPG, PNG, WEBP, DOC and DOCX files are allowed"
                ),
                false
            );
        }

        cb(null, true);
    },
});


/*
 * Image upload
 * JPG, PNG, WEBP only
 */
const imageUpload = multer({
    storage,

    limits: {
        fileSize: 10 * 1024 * 1024, // 10 MB
    },

    fileFilter: (req, file, cb) => {
        const allowedImageTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ];

        if (!allowedImageTypes.includes(file.mimetype)) {
            return cb(
                new Error(
                    "Only JPG, PNG and WEBP images are allowed"
                ),
                false
            );
        }

        cb(null, true);
    },
});


module.exports = {
    upload,
    imageUpload,
};