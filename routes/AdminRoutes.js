const express = require("express");
const { DefaultController, AuthVerify, ReAuthOtp, GetProfile, Logout } = require("../controllers/UserController.js");
const { SignIn, SignUp } = require("../controllers/AdminController.js");
const AdminAuth = require("../middleware/AdminAuth.js");
const router = express.Router();

router.get("/", DefaultController);
router.post("/sign-up", SignUp);
router.post("/sign-in", SignIn);
router.post("/verify", AdminAuth, AuthVerify);
router.put("/re-auth", AdminAuth, ReAuthOtp);
router.get("/profile", AdminAuth, GetProfile);
router.post("/sign-out", AdminAuth, Logout);

module.exports = router;