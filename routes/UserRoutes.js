import express from 'express';
import { DefaultController, SignUp, SignIn, AuthVerify, ReAuthOtp, GetProfile, Logout, ContactUs, ForgotPassword, ResetPassword, GetDonationInfo, UpdateProfile, ChangePassword, getMemberShipCard } from '../controllers/UserController.js';
import UserAuth from '../middleware/Auth.js';
import { upload } from "../middleware/upload.js";
import PasswordResetAuth from '../middleware/PasswordResetAuth.js';

const router = express.Router();


router.get('/', DefaultController);
router.post('/sign-up', SignUp);
router.post('/sign-in', SignIn);
router.post('/contact-us', ContactUs);
router.post('/donation-request', GetDonationInfo);
router.post('/verify', UserAuth, AuthVerify);
router.put('/re-auth', UserAuth, ReAuthOtp);
router.get('/profile', UserAuth, GetProfile);
router.post('/profile', UserAuth, upload.single("profileImage"), UpdateProfile);
router.post('/password', UserAuth, ChangePassword);
router.post('/membership-card', UserAuth, getMemberShipCard);
router.post('/sign-out', UserAuth, Logout);

// Forgot password
router.post(
  "/forgot-password",
  ForgotPassword
);


// Reset password
router.post(
  "/reset-password",
  PasswordResetAuth,
  ResetPassword
);

export default router;