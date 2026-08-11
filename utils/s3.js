const {
    GetObjectCommand
} = require("@aws-sdk/client-s3");

const {
    getSignedUrl
} = require("@aws-sdk/s3-request-presigner");

const getS3Url = async (key) => {

    const command = new GetObjectCommand({
        Bucket: process.env.AWS_S3_BUCKET,
        Key: key,
    });

    return await getSignedUrl(
        s3,
        command,
        {
            expiresIn: 3600
        }
    );
};

module.exports = {
    getS3Url
}