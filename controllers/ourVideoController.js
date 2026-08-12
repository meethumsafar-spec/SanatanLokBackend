const OurVideo = require("../models/OurVideo.js");
const sendRes = require("../utils/sendRes.js");

/**
 * Create Video
 * POST /api/videos
 */
const createVideo = async (req, res) => {
    try {
        const { title, description, youtubeUrl, status } = req.body;

        if (!title || !description || !youtubeUrl) {
            return sendRes(
                res,
                400,
                false,
                "Title, description and YouTube URL are required"
            );
        }

        const video = await OurVideo.create({
            uploadedBy: req.user.id,
            title,
            description,
            youtubeUrl,
            status: status || "draft",
        });

        return sendRes(
            res,
            201,
            true,
            "Video created successfully",
            video
        );
    } catch (error) {
        console.error("Create Video Error:", error);

        return sendRes(
            res,
            500,
            false,
            "Failed to create video"
        );
    }
};


/**
 * Get All Videos
 * GET /api/videos
 */
const getVideos = async (req, res) => {
    try {
        const videos = await OurVideo.find()
            .populate("uploadedBy", "firstName lastName email")
            .sort({ createdAt: -1 });

        return sendRes(
            res,
            200,
            true,
            "Videos fetched successfully",
            videos
        );
    } catch (error) {
        console.error("Get Videos Error:", error);

        return sendRes(
            res,
            500,
            false,
            "Failed to fetch videos"
        );
    }
};


/**
 * Get Active Videos
 * GET /api/videos/active
 */
const getActiveVideos = async (req, res) => {
    try {
        const videos = await OurVideo.find({
            status: "active",
        })
            .populate("uploadedBy", "firstName lastName")
            .sort({ createdAt: -1 });

        return sendRes(
            res,
            200,
            true,
            "Active videos fetched successfully",
            videos
        );
    } catch (error) {
        console.error("Get Active Videos Error:", error);

        return sendRes(
            res,
            500,
            false,
            "Failed to fetch active videos"
        );
    }
};


/**
 * Get Single Video
 * GET /api/videos/:id
 */
const getVideoById = async (req, res) => {
    try {
        const { id } = req.params;

        const video = await OurVideo.findById(id)
            .populate("uploadedBy", "firstName lastName email");

        if (!video) {
            return sendRes(
                res,
                404,
                false,
                "Video not found"
            );
        }

        return sendRes(
            res,
            200,
            true,
            "Video fetched successfully",
            video
        );
    } catch (error) {
        console.error("Get Video Error:", error);

        return sendRes(
            res,
            500,
            false,
            "Failed to fetch video"
        );
    }
};


/**
 * Update Video
 * PUT /api/videos/:id
 */
const updateVideo = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, youtubeUrl, status } = req.body;

        const video = await OurVideo.findById(id);

        if (!video) {
            return sendRes(
                res,
                404,
                false,
                "Video not found"
            );
        }

        if (title !== undefined) {
            video.title = title;
        }

        if (description !== undefined) {
            video.description = description;
        }

        if (youtubeUrl !== undefined) {
            video.youtubeUrl = youtubeUrl;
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

            video.status = status;
        }

        await video.save();

        return sendRes(
            res,
            200,
            true,
            "Video updated successfully",
            video
        );
    } catch (error) {
        console.error("Update Video Error:", error);

        return sendRes(
            res,
            500,
            false,
            "Failed to update video"
        );
    }
};


/**
 * Delete Video
 * DELETE /api/videos/:id
 */
const deleteVideo = async (req, res) => {
    try {
        const { id } = req.params;

        const video = await OurVideo.findById(id);

        if (!video) {
            return sendRes(
                res,
                404,
                false,
                "Video not found"
            );
        }

        await OurVideo.findByIdAndDelete(id);

        return sendRes(
            res,
            200,
            true,
            "Video deleted successfully"
        );
    } catch (error) {
        console.error("Delete Video Error:", error);

        return sendRes(
            res,
            500,
            false,
            "Failed to delete video"
        );
    }
};


module.exports = {
    createVideo,
    getVideos,
    getActiveVideos,
    getVideoById,
    updateVideo,
    deleteVideo,
};