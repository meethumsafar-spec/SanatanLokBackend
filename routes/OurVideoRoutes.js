import express from 'express';
import * as OurVideoController from '../controllers/ourVideoController.js';
import authMiddleware from '../middleware/AdminAuth.js';

const router = express.Router();

const { createVideo, getVideos, getActiveVideos, getVideoById, updateVideo, deleteVideo } = OurVideoController;

router.post('/', authMiddleware, createVideo);
router.get('/', getVideos);
router.get('/active', getActiveVideos);
router.get('/:id', getVideoById);
router.put('/:id', authMiddleware, updateVideo);
router.delete('/:id', authMiddleware, deleteVideo);

export default router;