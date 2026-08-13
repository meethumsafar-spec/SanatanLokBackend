import express from 'express';
import * as UserController from '../controllers/UserController.js';
import UserAuth from '../middleware/Auth.js';

const router = express.Router();

const { DefaultController, SignUp, SignIn, AuthVerify, ReAuthOtp, GetProfile, Logout } = UserController;

router.get('/', DefaultController);
router.post('/sign-up', SignUp);
router.post('/sign-in', SignIn);
router.post('/verify', UserAuth, AuthVerify);
router.put('/re-auth', UserAuth, ReAuthOtp);
router.get('/profile', UserAuth, GetProfile);
router.post('/sign-out', UserAuth, Logout);

export default router;