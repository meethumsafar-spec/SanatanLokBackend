import express from 'express';
import * as CampaignController from '../controllers/CampaignController.js';
import auth from '../middleware/AdminAuth.js';
import { imageUpload } from '../middleware/upload.js';

const router = express.Router();

const {
    createCampaign,
    getCampaigns,
    getCampaignById,
    updateCampaign,
    deleteCampaign,
    updateCampaignStatus,
    toggleFeatured,
    addCampaignImages,
    deleteCampaignImage,
} = CampaignController;


// Create
router.post(
    "/",
    auth,
    imageUpload.fields([
        {
            name: "banner",
            maxCount: 1,
        },
        {
            name: "heroImage",
            maxCount: 1,
        },
        {
            name: "images",
            maxCount: 10,
        },
    ]),
    createCampaign
);


// Get all
router.get(
    "/",
    getCampaigns
);


// Get one
router.get(
    "/:id",
    getCampaignById
);


// Update
router.put(
    "/:id",
    auth,
    imageUpload.fields([
        {
            name: "heroImage",
            maxCount: 1,
        },
        {
            name: "banner",
            maxCount: 1,
        },
        {
            name: "images",
            maxCount: 10,
        },
    ]),
    updateCampaign
);


// Delete
router.delete(
    "/:id",
    auth,
    deleteCampaign
);


// Status
router.patch(
    "/:id/status",
    auth,
    updateCampaignStatus
);


// Featured
router.patch(
    "/:id/featured",
    auth,
    toggleFeatured
);


// Add gallery images
router.post(
    "/:id/images",
    auth,
    imageUpload.fields([
        {
            name: "images",
            maxCount: 10,
        },
    ]),
    addCampaignImages
);


// Delete gallery image
router.delete(
    "/:id/images/:imageId",
    auth,
    deleteCampaignImage
);


export default router;