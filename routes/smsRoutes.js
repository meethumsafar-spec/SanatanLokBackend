import express from "express";
import { handleSendSms, handleValidateOtp } from "../controllers/smsController.js";

const router = express.Router();

router.post("/send", handleSendSms);
router.post("/validate", handleValidateOtp);

export default router;