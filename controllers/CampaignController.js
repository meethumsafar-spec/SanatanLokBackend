const mongoose = require("mongoose");

const sendRes = require("../utils/sendRes.js");
const Campaign = require("../models/Campaign.js");

const {
    uploadToS3,
    deleteFromS3,
} = require("../controllers/LegalDocController.js");


// ============================================================
// HELPER: GET USER ID
// ============================================================

const getUserId = (req) => {
    return (
        req.user?._id ||
        req.user?.id ||
        req.userId
    );
};


// ============================================================
// HELPER: PARSE OBJECTIVES
// ============================================================

const parseObjectives = (objectives) => {
    if (!objectives) {
        return [];
    }

    let result = objectives;

    if (typeof objectives === "string") {
        try {
            result = JSON.parse(objectives);
        } catch (error) {
            result = [objectives];
        }
    }

    if (!Array.isArray(result)) {
        result = [result];
    }

    return result
        .map((item) => String(item).trim())
        .filter(Boolean);
};


// ============================================================
// HELPER: PARSE BOOLEAN
// ============================================================

const parseBoolean = (value) => {
    if (value === true || value === "true" || value === "1") {
        return true;
    }

    return false;
};


// ============================================================
// CREATE CAMPAIGN
// ============================================================

const createCampaign = async (req, res) => {
    const uploadedKeys = [];

    try {
        const userId = getUserId(req);

        if (!userId) {
            return sendRes(
                res,
                401,
                false,
                "Unauthorized"
            );
        }

        const {
            title,
            shortDescription,
            description,
            objectives,
            fundraisingGoal,
            startDate,
            endDate,
            location,
            status,
            featured,
        } = req.body;

        // ----------------------------------------------
        // VALIDATION
        // ----------------------------------------------

        if (!title?.trim()) {
            return sendRes(
                res,
                400,
                false,
                "Campaign title is required"
            );
        }

        if (!shortDescription?.trim()) {
            return sendRes(
                res,
                400,
                false,
                "Short description is required"
            );
        }

        if (!description?.trim()) {
            return sendRes(
                res,
                400,
                false,
                "Campaign description is required"
            );
        }

        if (
            fundraisingGoal === undefined ||
            fundraisingGoal === null ||
            fundraisingGoal === ""
        ) {
            return sendRes(
                res,
                400,
                false,
                "Fundraising goal is required"
            );
        }

        const goal = Number(fundraisingGoal);

        if (!Number.isFinite(goal) || goal < 0) {
            return sendRes(
                res,
                400,
                false,
                "Invalid fundraising goal"
            );
        }

        if (!startDate || !endDate) {
            return sendRes(
                res,
                400,
                false,
                "Start date and end date are required"
            );
        }

        const parsedStartDate = new Date(startDate);
        const parsedEndDate = new Date(endDate);

        if (
            Number.isNaN(parsedStartDate.getTime()) ||
            Number.isNaN(parsedEndDate.getTime())
        ) {
            return sendRes(
                res,
                400,
                false,
                "Invalid campaign dates"
            );
        }

        if (parsedEndDate <= parsedStartDate) {
            return sendRes(
                res,
                400,
                false,
                "End date must be greater than start date"
            );
        }

        // ----------------------------------------------
        // BANNER
        // ----------------------------------------------

        const bannerFile =
            req.files?.banner?.[0];

        if (!bannerFile) {
            return sendRes(
                res,
                400,
                false,
                "Campaign banner is required"
            );
        }

        const bannerUpload = await uploadToS3(
            bannerFile,
            "campaigns/banner"
        );

        if (!bannerUpload) {
            return sendRes(
                res,
                500,
                false,
                "Banner upload failed"
            );
        }

        const banner = {
            url: bannerUpload.url,
            key: bannerUpload.key,
            originalName:
                bannerFile.originalname || "",
            mimeType:
                bannerFile.mimetype || "",
            size:
                bannerFile.size || 0,
        };

        uploadedKeys.push(banner.key);

        // ----------------------------------------------
        // GALLERY
        // ----------------------------------------------

        const imageFiles =
            req.files?.images || [];

        const images = [];

        for (let index = 0; index < imageFiles.length; index++) {
            const file = imageFiles[index];

            const upload = await uploadToS3(
                file,
                "campaigns/images"
            );

            if (!upload) {
                throw new Error(
                    `Failed to upload ${file.originalname}`
                );
            }

            const image = {
                url: upload.url,
                key: upload.key,
                originalName:
                    file.originalname || "",
                mimeType:
                    file.mimetype || "",
                size:
                    file.size || 0,
                order: index,
                uploadedAt: new Date(),
            };

            images.push(image);

            uploadedKeys.push(upload.key);
        }

        // ----------------------------------------------
        // CREATE
        // ----------------------------------------------

        const campaign =
            await Campaign.create({
                createdBy: userId,

                title: title.trim(),

                shortDescription:
                    shortDescription.trim(),

                description:
                    description.trim(),

                banner,

                images,

                objectives:
                    parseObjectives(objectives),

                fundraisingGoal: goal,

                amountRaised: 0,

                startDate: parsedStartDate,

                endDate: parsedEndDate,

                location:
                    location?.trim() || "",

                status:
                    status || "draft",

                featured:
                    parseBoolean(featured),
            });

        return sendRes(
            res,
            201,
            true,
            "Campaign created successfully",
            campaign
        );

    } catch (error) {
        console.error(
            "createCampaign:",
            error
        );

        // ----------------------------------------------
        // ROLLBACK S3
        // ----------------------------------------------

        for (const key of uploadedKeys) {
            try {
                await deleteFromS3(key);
            } catch (err) {
                console.error(
                    "S3 rollback failed:",
                    key,
                    err
                );
            }
        }

        return sendRes(
            res,
            500,
            false,
            error.message ||
                "Failed to create campaign"
        );
    }
};


// ============================================================
// GET ALL CAMPAIGNS
// ============================================================

const getCampaigns = async (req, res) => {
    try {
        const {
            page = 1,
            limit = 10,
            status,
            featured,
            search,
        } = req.query;

        const pageNumber =
            Math.max(Number(page), 1);

        const limitNumber =
            Math.min(
                Math.max(Number(limit), 1),
                100
            );

        const skip =
            (pageNumber - 1) * limitNumber;

        const filter = {};

        // ----------------------------------------------
        // STATUS
        // ----------------------------------------------

        if (status) {
            filter.status = status;
        }

        // ----------------------------------------------
        // FEATURED
        // ----------------------------------------------

        if (featured !== undefined) {
            filter.featured =
                featured === "true";
        }

        // ----------------------------------------------
        // SEARCH
        // ----------------------------------------------

        if (search?.trim()) {
            filter.$or = [
                {
                    title: {
                        $regex: search.trim(),
                        $options: "i",
                    },
                },
                {
                    shortDescription: {
                        $regex: search.trim(),
                        $options: "i",
                    },
                },
                {
                    description: {
                        $regex: search.trim(),
                        $options: "i",
                    },
                },
                {
                    location: {
                        $regex: search.trim(),
                        $options: "i",
                    },
                },
            ];
        }

        const [
            campaigns,
            total,
        ] = await Promise.all([
            Campaign.find(filter)
                .populate(
                    "createdBy",
                    "firstName lastName email"
                )
                .sort({
                    featured: -1,
                    createdAt: -1,
                })
                .skip(skip)
                .limit(limitNumber)
                .lean(),

            Campaign.countDocuments(filter),
        ]);

        return sendRes(
            res,
            200,
            true,
            "Campaigns fetched successfully",
            {
                campaigns,
                pagination: {
                    page: pageNumber,
                    limit: limitNumber,
                    total,
                    totalPages:
                        Math.ceil(
                            total / limitNumber
                        ),
                },
            }
        );

    } catch (error) {
        console.error(
            "getCampaigns:",
            error
        );

        return sendRes(
            res,
            500,
            false,
            "Failed to fetch campaigns"
        );
    }
};


// ============================================================
// GET CAMPAIGN BY ID
// ============================================================

const getCampaignById = async (req, res) => {
    try {
        const { id } = req.params;

        if (
            !mongoose.Types.ObjectId.isValid(id)
        ) {
            return sendRes(
                res,
                400,
                false,
                "Invalid campaign ID"
            );
        }

        const campaign =
            await Campaign.findById(id)
                .populate(
                    "createdBy",
                    "firstName lastName email"
                )
                .lean();

        if (!campaign) {
            return sendRes(
                res,
                404,
                false,
                "Campaign not found"
            );
        }

        return sendRes(
            res,
            200,
            true,
            "Campaign fetched successfully",
            campaign
        );

    } catch (error) {
        console.error(
            "getCampaignById:",
            error
        );

        return sendRes(
            res,
            500,
            false,
            "Failed to fetch campaign"
        );
    }
};


// ============================================================
// UPDATE CAMPAIGN
// ============================================================

const updateCampaign = async (req, res) => {
    const uploadedKeys = [];

    try {
        const userId = getUserId(req);
        const { id } = req.params;

        if (!userId) {
            return sendRes(
                res,
                401,
                false,
                "Unauthorized"
            );
        }

        if (
            !mongoose.Types.ObjectId.isValid(id)
        ) {
            return sendRes(
                res,
                400,
                false,
                "Invalid campaign ID"
            );
        }

        const campaign =
            await Campaign.findById(id);

        if (!campaign) {
            return sendRes(
                res,
                404,
                false,
                "Campaign not found"
            );
        }

        // ----------------------------------------------
        // OWNERSHIP CHECK
        // ----------------------------------------------

        if (
            campaign.createdBy.toString() !==
            userId.toString()
        ) {
            return sendRes(
                res,
                403,
                false,
                "You are not allowed to update this campaign"
            );
        }

        const {
            title,
            shortDescription,
            description,
            objectives,
            fundraisingGoal,
            startDate,
            endDate,
            location,
            status,
            featured,
        } = req.body;

        // ----------------------------------------------
        // TEXT FIELDS
        // ----------------------------------------------

        if (title !== undefined) {
            if (!title.trim()) {
                return sendRes(
                    res,
                    400,
                    false,
                    "Title cannot be empty"
                );
            }

            campaign.title =
                title.trim();
        }

        if (shortDescription !== undefined) {
            campaign.shortDescription =
                shortDescription.trim();
        }

        if (description !== undefined) {
            campaign.description =
                description.trim();
        }

        if (objectives !== undefined) {
            campaign.objectives =
                parseObjectives(objectives);
        }

        if (location !== undefined) {
            campaign.location =
                location.trim();
        }

        // ----------------------------------------------
        // FUNDRAISING GOAL
        // ----------------------------------------------

        if (fundraisingGoal !== undefined) {
            const goal =
                Number(fundraisingGoal);

            if (
                !Number.isFinite(goal) ||
                goal < 0
            ) {
                return sendRes(
                    res,
                    400,
                    false,
                    "Invalid fundraising goal"
                );
            }

            campaign.fundraisingGoal =
                goal;
        }

        // ----------------------------------------------
        // DATES
        // ----------------------------------------------

        if (startDate !== undefined) {
            const date =
                new Date(startDate);

            if (
                Number.isNaN(
                    date.getTime()
                )
            ) {
                return sendRes(
                    res,
                    400,
                    false,
                    "Invalid start date"
                );
            }

            campaign.startDate = date;
        }

        if (endDate !== undefined) {
            const date =
                new Date(endDate);

            if (
                Number.isNaN(
                    date.getTime()
                )
            ) {
                return sendRes(
                    res,
                    400,
                    false,
                    "Invalid end date"
                );
            }

            campaign.endDate = date;
        }

        if (
            campaign.endDate <=
            campaign.startDate
        ) {
            return sendRes(
                res,
                400,
                false,
                "End date must be greater than start date"
            );
        }

        // ----------------------------------------------
        // STATUS
        // ----------------------------------------------

        if (status !== undefined) {
            const validStatuses = [
                "draft",
                "active",
                "completed",
                "cancelled",
            ];

            if (
                !validStatuses.includes(status)
            ) {
                return sendRes(
                    res,
                    400,
                    false,
                    "Invalid campaign status"
                );
            }

            campaign.status = status;
        }

        // ----------------------------------------------
        // FEATURED
        // ----------------------------------------------

        if (featured !== undefined) {
            campaign.featured =
                parseBoolean(featured);
        }

        // ----------------------------------------------
        // NEW BANNER
        // ----------------------------------------------

        const bannerFile =
            req.files?.banner?.[0];

        if (bannerFile) {
            const upload =
                await uploadToS3(
                    bannerFile,
                    "campaigns/banner"
                );

            if (!upload) {
                throw new Error(
                    "Banner upload failed"
                );
            }

            uploadedKeys.push(
                upload.key
            );

            const oldBannerKey =
                campaign.banner?.key;

            campaign.banner = {
                url: upload.url,
                key: upload.key,
                originalName:
                    bannerFile.originalname || "",
                mimeType:
                    bannerFile.mimetype || "",
                size:
                    bannerFile.size || 0,
            };

            // Delete old banner
            if (oldBannerKey) {
                try {
                    await deleteFromS3(
                        oldBannerKey
                    );
                } catch (error) {
                    console.error(
                        "Old banner deletion failed:",
                        error
                    );
                }
            }
        }

        await campaign.save();

        return sendRes(
            res,
            200,
            true,
            "Campaign updated successfully",
            campaign
        );

    } catch (error) {
        console.error(
            "updateCampaign:",
            error
        );

        for (const key of uploadedKeys) {
            try {
                await deleteFromS3(key);
            } catch (err) {
                console.error(
                    "S3 rollback failed:",
                    err
                );
            }
        }

        return sendRes(
            res,
            500,
            false,
            error.message ||
                "Failed to update campaign"
        );
    }
};


// ============================================================
// DELETE CAMPAIGN
// ============================================================

const deleteCampaign = async (req, res) => {
    try {
        const userId = getUserId(req);
        const { id } = req.params;

        if (!userId) {
            return sendRes(
                res,
                401,
                false,
                "Unauthorized"
            );
        }

        if (
            !mongoose.Types.ObjectId.isValid(id)
        ) {
            return sendRes(
                res,
                400,
                false,
                "Invalid campaign ID"
            );
        }

        const campaign =
            await Campaign.findById(id);

        if (!campaign) {
            return sendRes(
                res,
                404,
                false,
                "Campaign not found"
            );
        }

        if (
            campaign.createdBy.toString() !==
            userId.toString()
        ) {
            return sendRes(
                res,
                403,
                false,
                "You are not allowed to delete this campaign"
            );
        }

        // ----------------------------------------------
        // DELETE BANNER
        // ----------------------------------------------

        if (campaign.banner?.key) {
            try {
                await deleteFromS3(
                    campaign.banner.key
                );
            } catch (error) {
                console.error(
                    "Banner deletion failed:",
                    error
                );
            }
        }

        // ----------------------------------------------
        // DELETE GALLERY
        // ----------------------------------------------

        for (const image of campaign.images) {
            if (image.key) {
                try {
                    await deleteFromS3(
                        image.key
                    );
                } catch (error) {
                    console.error(
                        "Image deletion failed:",
                        image.key,
                        error
                    );
                }
            }
        }

        await Campaign.findByIdAndDelete(id);

        return sendRes(
            res,
            200,
            true,
            "Campaign deleted successfully"
        );

    } catch (error) {
        console.error(
            "deleteCampaign:",
            error
        );

        return sendRes(
            res,
            500,
            false,
            "Failed to delete campaign"
        );
    }
};


// ============================================================
// UPDATE CAMPAIGN STATUS
// ============================================================

const updateCampaignStatus = async (req, res) => {
    try {
        const userId = getUserId(req);
        const { id } = req.params;
        const { status } = req.body;

        if (!userId) {
            return sendRes(
                res,
                401,
                false,
                "Unauthorized"
            );
        }

        if (
            !mongoose.Types.ObjectId.isValid(id)
        ) {
            return sendRes(
                res,
                400,
                false,
                "Invalid campaign ID"
            );
        }

        const validStatuses = [
            "draft",
            "active",
            "completed",
            "cancelled",
        ];

        if (!validStatuses.includes(status)) {
            return sendRes(
                res,
                400,
                false,
                "Invalid campaign status"
            );
        }

        const campaign =
            await Campaign.findById(id);

        if (!campaign) {
            return sendRes(
                res,
                404,
                false,
                "Campaign not found"
            );
        }

        if (
            campaign.createdBy.toString() !==
            userId.toString()
        ) {
            return sendRes(
                res,
                403,
                false,
                "You are not allowed to update this campaign"
            );
        }

        campaign.status = status;

        await campaign.save();

        return sendRes(
            res,
            200,
            true,
            "Campaign status updated successfully",
            campaign
        );

    } catch (error) {
        console.error(
            "updateCampaignStatus:",
            error
        );

        return sendRes(
            res,
            500,
            false,
            "Failed to update campaign status"
        );
    }
};


// ============================================================
// TOGGLE FEATURED
// ============================================================

const toggleFeatured = async (req, res) => {
    try {
        const userId = getUserId(req);
        const { id } = req.params;

        if (!userId) {
            return sendRes(
                res,
                401,
                false,
                "Unauthorized"
            );
        }

        if (
            !mongoose.Types.ObjectId.isValid(id)
        ) {
            return sendRes(
                res,
                400,
                false,
                "Invalid campaign ID"
            );
        }

        const campaign =
            await Campaign.findById(id);

        if (!campaign) {
            return sendRes(
                res,
                404,
                false,
                "Campaign not found"
            );
        }

        if (
            campaign.createdBy.toString() !==
            userId.toString()
        ) {
            return sendRes(
                res,
                403,
                false,
                "You are not allowed to modify this campaign"
            );
        }

        campaign.featured =
            !campaign.featured;

        await campaign.save();

        return sendRes(
            res,
            200,
            true,
            campaign.featured
                ? "Campaign marked as featured"
                : "Campaign removed from featured",
            campaign
        );

    } catch (error) {
        console.error(
            "toggleFeatured:",
            error
        );

        return sendRes(
            res,
            500,
            false,
            "Failed to update featured status"
        );
    }
};


// ============================================================
// ADD CAMPAIGN IMAGES
// ============================================================

const addCampaignImages = async (req, res) => {
    const uploadedKeys = [];

    try {
        const userId = getUserId(req);
        const { id } = req.params;

        if (!userId) {
            return sendRes(
                res,
                401,
                false,
                "Unauthorized"
            );
        }

        if (
            !mongoose.Types.ObjectId.isValid(id)
        ) {
            return sendRes(
                res,
                400,
                false,
                "Invalid campaign ID"
            );
        }

        const campaign =
            await Campaign.findById(id);

        if (!campaign) {
            return sendRes(
                res,
                404,
                false,
                "Campaign not found"
            );
        }

        if (
            campaign.createdBy.toString() !==
            userId.toString()
        ) {
            return sendRes(
                res,
                403,
                false,
                "You are not allowed to modify this campaign"
            );
        }

        const files =
            req.files?.images || [];

        if (!files.length) {
            return sendRes(
                res,
                400,
                false,
                "No images provided"
            );
        }

        let nextOrder =
            campaign.images.length;

        for (const file of files) {
            const upload =
                await uploadToS3(
                    file,
                    "campaigns/images"
                );

            if (!upload) {
                throw new Error(
                    `Failed to upload ${file.originalname}`
                );
            }

            uploadedKeys.push(
                upload.key
            );

            campaign.images.push({
                url: upload.url,
                key: upload.key,
                originalName:
                    file.originalname || "",
                mimeType:
                    file.mimetype || "",
                size:
                    file.size || 0,
                order: nextOrder++,
                uploadedAt: new Date(),
            });
        }

        await campaign.save();

        return sendRes(
            res,
            200,
            true,
            "Campaign images added successfully",
            campaign
        );

    } catch (error) {
        console.error(
            "addCampaignImages:",
            error
        );

        for (const key of uploadedKeys) {
            try {
                await deleteFromS3(key);
            } catch (err) {
                console.error(
                    "S3 rollback failed:",
                    err
                );
            }
        }

        return sendRes(
            res,
            500,
            false,
            error.message ||
                "Failed to add campaign images"
        );
    }
};


// ============================================================
// DELETE CAMPAIGN IMAGE
// ============================================================

const deleteCampaignImage = async (req, res) => {
    try {
        const userId = getUserId(req);

        const {
            id,
            imageId,
        } = req.params;

        if (!userId) {
            return sendRes(
                res,
                401,
                false,
                "Unauthorized"
            );
        }

        if (
            !mongoose.Types.ObjectId.isValid(id) ||
            !mongoose.Types.ObjectId.isValid(
                imageId
            )
        ) {
            return sendRes(
                res,
                400,
                false,
                "Invalid campaign or image ID"
            );
        }

        const campaign =
            await Campaign.findById(id);

        if (!campaign) {
            return sendRes(
                res,
                404,
                false,
                "Campaign not found"
            );
        }

        if (
            campaign.createdBy.toString() !==
            userId.toString()
        ) {
            return sendRes(
                res,
                403,
                false,
                "You are not allowed to modify this campaign"
            );
        }

        const image =
            campaign.images.id(imageId);

        if (!image) {
            return sendRes(
                res,
                404,
                false,
                "Campaign image not found"
            );
        }

        const s3Key = image.key;

        // Remove from MongoDB
        image.deleteOne();

        // Re-order remaining images
        campaign.images.forEach(
            (item, index) => {
                item.order = index;
            }
        );

        await campaign.save();

        // Delete S3 object
        if (s3Key) {
            try {
                await deleteFromS3(
                    s3Key
                );
            } catch (error) {
                console.error(
                    "S3 image deletion failed:",
                    error
                );
            }
        }

        return sendRes(
            res,
            200,
            true,
            "Campaign image deleted successfully",
            campaign
        );

    } catch (error) {
        console.error(
            "deleteCampaignImage:",
            error
        );

        return sendRes(
            res,
            500,
            false,
            "Failed to delete campaign image"
        );
    }
};


// ============================================================
// EXPORT
// ============================================================

module.exports = {
    createCampaign,
    getCampaigns,
    getCampaignById,
    updateCampaign,
    deleteCampaign,
    updateCampaignStatus,
    toggleFeatured,
    addCampaignImages,
    deleteCampaignImage,
};