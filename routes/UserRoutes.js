const express = require("express");
const { DefaultController, SignUp, SignIn, AuthVerify, ReAuthOtp, GetProfile, Logout } = require("../controllers/UserController.js");
const UserAuth = require("../middleware/Auth.js");
const router = express.Router();

router.get("/", DefaultController);
router.post("/sign-up", SignUp);
router.post("/sign-in", SignIn);
router.post("/verify", UserAuth, AuthVerify);
router.put("/re-auth", UserAuth, ReAuthOtp);
router.get("/profile", UserAuth, GetProfile);
router.post("/sign-out", UserAuth, Logout);

module.exports = router;