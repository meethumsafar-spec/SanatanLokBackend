import express from 'express';
import * as UserController from '../controllers/UserController.js';
import * as AdminController from '../controllers/AdminController.js';
import AdminAuth from '../middleware/AdminAuth.js';

const router = express.Router();

const { DefaultController, AuthVerify, ReAuthOtp, GetProfile, Logout } = UserController;
const { SignIn, SignUp, GetAllUsers, GetUserProfileById, GetDashboardSummary, UpdateAdminCredentials } = AdminController;

router.get('/', DefaultController);
router.post('/sign-up', SignUp);
router.post('/sign-in', SignIn);
router.post('/verify', AdminAuth, AuthVerify);
router.put('/re-auth', AdminAuth, ReAuthOtp);
router.get('/profile', AdminAuth, GetProfile);
router.get('/users', AdminAuth, GetAllUsers);
router.get('/users/:id', AdminAuth, GetUserProfileById);
router.get('/dashboard', AdminAuth, GetDashboardSummary);
router.put('/credentials', AdminAuth, UpdateAdminCredentials);
router.post('/sign-out', AdminAuth, Logout);

export default router;