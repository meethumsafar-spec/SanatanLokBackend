import User from '../models/User.js';
import bcrypt from 'bcrypt';
import { generateToken } from '../utils/jwt.js';
import sendRes from '../utils/sendRes.js';
import { validateEmail, generateTokenId, generateOtp, generateTransactionId, generateUpiUrl } from '../utils/Helper.js';
import TokenBlacklist from '../models/TokenBlacklist.js';
import { sendContactUsEmail, sendDonationRequestEmail, sendForgotPasswordEmail, sendOtpEmail } from '../services/mailService.js';
import { generateQrBuffer } from '../utils/generateQr.js';

// =====================================================
// DEFAULT ROUTE
// =====================================================
const DefaultController = async (req, res) => {
  try {
    return sendRes(res, 200, true, "Users Route.");
  } catch (e) {
    console.log("Error :" + e?.message);
  }
};

// =====================================================
// SIGN UP
// =====================================================
const SignUp = async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      password,
    } = req.body;

    // Validate fields
    if (!firstName || !lastName || !email || !password) {
      return sendRes(
        res,
        400,
        false,
        "All fields are required."
      );
    }

    // Password validation
    if (password.length < 6) {
      return sendRes(
        res,
        400,
        false,
        "Password must be at least 6 characters long."
      );
    }

    // Normalize email
    const normalizedEmail = validateEmail(email.toLowerCase().trim());

    if (!normalizedEmail) {
      return sendRes(
        res,
        402,
        false,
        "invalid email account."
      );
    }

    // Check existing user
    const existingUser = await User.findOne({
      email: email.toLowerCase().trim(),
    });

    if (existingUser) {
      return sendRes(
        res,
        409,
        false,
        "User already exists with this email."
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(
      password,
      12
    );
    const { otp, expiresAt } = generateOtp();
    // Create user
    const user = await User.create({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      accountType: "user",
      auth: {
        authenticated: false,
        otp: otp,
        expiresAt
      }
    });

    // Generate token
    const token = generateToken({
      id: user._id.toString(),
      role: "user",
      email: user.email,
    });
 
    const apiRes = sendRes(
      res,
      201,
      true,
      "Account created successfully.",
      {
        token,
        user: {
          id: user._id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          role: user?.accountType,
          isVerified: user?.auth?.authenticated === true
        },
      }
    );

    setImmediate(async () => {
      await sendOtpEmail({
        to: user.email,
        name: `${user.firstName} ${user.lastName}`,
        otp,
        expiresIn: "10 minutes",
      });
    }, 0); 

    return apiRes;

  } catch (error) {
    console.error("SignUp Error:", error);

    return sendRes(
      res,
      500,
      false,
      "Something went wrong while creating the account."
    );
  }
};


// =====================================================
// SIGN IN
// =====================================================
const SignIn = async (req, res) => {
  try {
    const {
      email,
      password,
    } = req.body;

    // Validate fields
    if (!email || !password) {
      return sendRes(
        res,
        400,
        false,
        "Email and password are required."
      );
    }

    // Normalize email
    const normalizedEmail = validateEmail(email.toLowerCase().trim());
    if (!normalizedEmail) {
      return sendRes(
        res,
        402,
        false,
        "invalid email account."
      );
    }

    // Find user
    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    });

    if (!user) {
      return sendRes(
        res,
        401,
        false,
        "Invalid email or password."
      );
    }

    // Compare password
    const isPasswordValid = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordValid) {
      return sendRes(
        res,
        401,
        false,
        "Invalid email or password."
      );
    }

    // Generate token
    const token = generateToken({
      id: user._id.toString(),
      role: user?.accountType,
      email: user.email,
    });

    return sendRes(
      res,
      200,
      true,
      "Signed in successfully.",
      {
        token,
        user: {
          id: user._id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          role: user?.accountType,
          isVerified: user?.auth?.authenticated === true
        },
      }
    );

  } catch (error) {
    console.error("SignIn Error:", error);

    return sendRes(
      res,
      500,
      false,
      "Something went wrong while signing in."
    );
  }
};

// =====================================================
// Auth Verify
// =====================================================
const AuthVerify = async (req, res) => {
  try {
    const { kind, otp } = req.body;
    const { id } = req.user;

    // Maximum OTP attempts allowed
    const MAX_OTP_ATTEMPTS = 3;

    // Basic validation
    if (!kind || !otp) {
      return sendRes(
        res,
        400,
        false,
        "Verification type and OTP are required."
      );
    }

    // Validate OTP format
    if (!/^\d{6}$/.test(String(otp))) {
      return sendRes(
        res,
        400,
        false,
        "OTP must be a valid 6-digit number."
      );
    }

    // Find user
    const user = await User.findById(id);

    if (!user) {
      return sendRes(
        res,
        404,
        false,
        "User not found."
      );
    }

    // Check if already authenticated
    if (user.auth?.authenticated) {
      return sendRes(
        res,
        400,
        false,
        "Authentication already completed."
      );
    }

    // Check OTP exists
    if (!user.auth?.otp) {
      return sendRes(
        res,
        400,
        false,
        "OTP not found. Please request a new OTP."
      );
    }

    // Check maximum attempts
    if ((user.auth.otpAttempts || 0) >= MAX_OTP_ATTEMPTS) {
      // Clear OTP after maximum attempts
      user.auth.otp = "";
      user.auth.otpExp = null;
      user.auth.otpAttempts = 0;

      await user.save();

      return sendRes(
        res,
        429,
        false,
        "Maximum OTP attempts exceeded. Please request a new OTP."
      );
    }

    // Check OTP expiration
    if (
      !user.auth.otpExp ||
      new Date(user.auth.otpExp).getTime() < Date.now()
    ) {
      user.auth.otp = "";
      user.auth.otpExp = null;
      user.auth.otpAttempts = 0;

      await user.save();

      return sendRes(
        res,
        400,
        false,
        "OTP has expired. Please request a new OTP."
      );
    }

    // Check OTP
    if (String(user.auth.otp) !== String(otp)) {
      user.auth.otpAttempts = (user.auth.otpAttempts || 0) + 1;

      const attemptsLeft =
        MAX_OTP_ATTEMPTS - user.auth.otpAttempts;

      // Lock OTP after last failed attempt
      if (attemptsLeft <= 0) {
        user.auth.otp = "";
        user.auth.otpExp = null;
        user.auth.otpAttempts = 0;

        await user.save();

        return sendRes(
          res,
          429,
          false,
          "Maximum OTP attempts exceeded. Please request a new OTP."
        );
      }

      await user.save();

      return sendRes(
        res,
        400,
        false,
        `Invalid OTP. ${attemptsLeft} attempt${attemptsLeft === 1 ? "" : "s"
        } remaining.`
      );
    }

    // OTP verified successfully
    user.auth.authenticated = true;

    // Clear OTP data after successful verification
    user.auth.otp = "";
    user.auth.otpExp = null;
    user.auth.otpAttempts = 0;

    await user.save();

    return sendRes(
      res,
      200,
      true,
      `${kind} verification successful.`
    );

  } catch (err) {
    console.log("Auth Error : " + err?.message);

    return sendRes(
      res,
      500,
      false,
      "Auth verification failed."
    );
  }
};


// =====================================================
// Auth Retry
// =====================================================
const ReAuthOtp = async (req, res) => {
  try {
    const { id } = req.user;

    if (!id) {
      return sendRes(
        res,
        401,
        false,
        "Unauthorized request."
      );
    }

    const user = await User.findById(id);

    if (!user) {
      return sendRes(
        res,
        404,
        false,
        "User not found."
      );
    }

    // Generate 6-digit OTP
    const { otp, expiresAt } = generateOtp();

    user.auth.otp = otp;
    user.auth.otpExp = expiresAt;
    user.auth.otpAttempts = 0;
    user.auth.authenticated = false;

    await user.save();

    // Send OTP email here
    // await sendOtpEmail(user.email, otp);
    const apiRes = sendRes(
      res,
      200,
      true,
      "A new OTP has been sent to your registered email."
    );

    setImmediate(async () => {
      await sendOtpEmail({
        to: user.email,
        name: `${user.firstName} ${user.lastName}`,
        otp,
        expiresIn: "10 minutes",
      });
    }, 0);

    return apiRes;

  } catch (err) {
    console.log("ReAuth OTP Error : " + err?.message);

    return sendRes(
      res,
      500,
      false,
      "Unable to send re-authentication OTP."
    );
  }
};

// =====================================================
// FORGOT PASSWORD
// =====================================================
const ForgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    // ------------------------------------------
    // Validate email
    // ------------------------------------------

    if (!email) {
      return sendRes(
        res,
        400,
        false,
        "Email is required."
      );
    }

    const normalizedEmail = email.toLowerCase().trim();

    if (!validateEmail(normalizedEmail)) {
      return sendRes(
        res,
        400,
        false,
        "Invalid email account."
      );
    }

    // ------------------------------------------
    // Find user
    // ------------------------------------------

    const user = await User.findOne({
      email: normalizedEmail,
      accountType: "user",
    });

    if (!user) {
      return sendRes(
        res,
        404,
        false,
        "Invalid email account."
      );
    }

    // ------------------------------------------
    // Generate reset token
    // ------------------------------------------

    const token = generateToken(
      {
        id: user._id.toString(),
        role: user.accountType,
        email: user.email,
        purpose: "password-reset",
      },
      "15m"
    );

    // ------------------------------------------
    // Reset URL
    // ------------------------------------------

    const resetUrl =
      `${process.env.FRONTEND_URL }/auth/reset-password?token=${token}`;

    // ------------------------------------------
    // Send email
    // ------------------------------------------
    setImmediate(async()=>{
      await sendForgotPasswordEmail({
        to: user.email,
        name: `${user.firstName || ""} ${user.lastName || ""}`.trim(),
        resetUrl,
        expiresIn: "15 minutes",
      });
    },0);
      
    return sendRes(
      res,
      200,
      true,
      "Forgot password link sent to your registered email."
    );

  } catch (error) {

    console.error("Forgot Password Error:", error);

    return sendRes(
      res,
      500,
      false,
      "Something went wrong. Please try again later."
    );
  }
};

// =====================================================
// RESET PASSWORD
// =====================================================
const ResetPassword = async (req, res) => {
  try {

    const { password, confirmPassword } = req.body;

    // ------------------------------------------
    // Validate password
    // ------------------------------------------

    if (!password || !confirmPassword) {
      return sendRes(
        res,
        400,
        false,
        "Password and confirm password are required."
      );
    }

    // ------------------------------------------
    // Check password match
    // ------------------------------------------

    if (password !== confirmPassword) {
      return sendRes(
        res,
        400,
        false,
        "Password and confirm password do not match."
      );
    }

    // ------------------------------------------
    // Password length
    // ------------------------------------------

    if (password.length < 8) {
      return sendRes(
        res,
        400,
        false,
        "Password must be at least 8 characters long."
      );
    }

    // ------------------------------------------
    // Get user from middleware
    // ------------------------------------------

    const userId = req.user?.id;

    if (!userId) {
      return sendRes(
        res,
        401,
        false,
        "Invalid password reset session."
      );
    }

    // ------------------------------------------
    // Find user
    // ------------------------------------------

    const user = await User.findOne({
      _id: userId,
      accountType: "user",
    });

    if (!user) {
      return sendRes(
        res,
        404,
        false,
        "User account not found."
      );
    }

    // ------------------------------------------
    // Hash password
    // ------------------------------------------

    const hashedPassword = await bcrypt.hash(
      password,
      12
    );

    user.password = hashedPassword;

    await user.save();

    return sendRes(
      res,
      200,
      true,
      "Password reset successfully. Please login with your new password."
    );

  } catch (error) {

    console.error("Reset Password Error:", error);

    return sendRes(
      res,
      500,
      false,
      "Something went wrong. Please try again later."
    );
  }
};

// =====================================================
// GET PROFILE
// =====================================================
const GetProfile = async (req, res) => {
  try {

    const userId = req.user?.id;

    if (!userId) {
      return sendRes(
        res,
        401,
        false,
        "Invalid user token."
      );
    }

    const user = await User.findById(userId).select(
      "-password -auth.otp -auth.otpExp"
    ).lean();

    if (!user) {
      return sendRes(
        res,
        404,
        false,
        "User not found."
      );
    }

    return sendRes(
      res,
      200,
      true,
      "Profile fetched successfully.",
      {
        user:{
          id: user._id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          role: user?.accountType,
          isVerified: user?.auth?.authenticated === true
        },
      }
    );

  } catch (error) {
    console.error("GetProfile Error:", error);

    return sendRes(
      res,
      500,
      false,
      "Something went wrong while fetching profile."
    );
  }
};

// =====================================================
// LOGOUT
// =====================================================
const Logout = async (req, res) => {
  try {

    const {
      jti,
      exp,
    } = req.user;

    if (!jti || !exp) {
      return sendRes(
        res,
        400,
        false,
        "Invalid token."
      );
    }

    // JWT exp is in seconds
    const expiresAt = new Date(exp * 1000);

    await TokenBlacklist.create({
      jti,
      expiresAt,
    });

    return sendRes(
      res,
      200,
      true,
      "Logged out successfully."
    );

  } catch (error) {

    console.error(
      "Logout Error:",
      error
    );

    return sendRes(
      res,
      500,
      false,
      "Something went wrong while logging out."
    );
  }
};

const ContactUs = async (req, res) => {

    try {

        const {
            name,
            email,
            phone,
            subject,
            message,
        } = req.body;


        // --------------------------------------
        // Validation
        // --------------------------------------

        if (!name || !email || !subject || !message) {

            return sendRes(
                res,
                400,
                false,
                "Name, email, subject and message are required."
            );
        }


        // --------------------------------------
        // Basic email validation
        // --------------------------------------

        const emailRegex =
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


        if (!emailRegex.test(email)) {

            return sendRes(
                res,
                400,
                false,
                "Please provide a valid email address."
            );
        }


        // --------------------------------------
        // Send emails
        // --------------------------------------

        await sendContactUsEmail({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            phone: phone?.trim() || "",
            subject: subject.trim(),
            message: message.trim(),
        });


        // --------------------------------------
        // Response
        // --------------------------------------

        return sendRes(
            res,
            200,
            true,
            "Your message has been sent successfully. A confirmation email has been sent to you."
        );

    } catch (error) {

        console.error(
            "Contact Us Error:",
            error
        );

        return sendRes(
            res,
            500,
            false,
            "Something went wrong while sending your message."
        );
    }
};

const GetDonationInfo = async (req, res) => {
  try {
    const {name, email, phone, frequency, address1, address2, zip, pan, isCompanyDonation, companyName, comment, amount} = req.body;
    if(!name || !email || !phone || !frequency || !address1 || !zip || !amount){
      return sendRes(res, 400, false, "All fields are required");
    }

    const tnxId = generateTransactionId();
    const UPI_ID = process.env.UPI_ID || "nitesh.n@ptyes";
    const upiUrl = generateUpiUrl(UPI_ID, amount, tnxId);
    console.log("UPI ID:", UPI_ID);
    console.log("UPI URL:", upiUrl);
    const qrBuffer = await generateQrBuffer(upiUrl);

    await sendDonationRequestEmail({
      tnxId,
      name,
      email,
      phone,
      frequency,
      address1,
      address2,
      zip,
      pan,
      isCompanyDonation,
      companyName,
      comment,
      amount
    })

    return sendRes(res, 200, true, "Donation request sent successfully", {
      qr: `data:image/png;base64,${qrBuffer.toString("base64")}`,
      transactionId: tnxId,
      amount,
    });
    
  } catch (error) {
    sendRes(
      res,
      500,
      false,
      "Something went wrong while fetching donation info."
    );
  }
};

export {
  SignIn,
  SignUp,
  AuthVerify,
  ReAuthOtp,
  DefaultController,
  GetProfile,
  Logout,
  ContactUs,
  ForgotPassword,
  ResetPassword,
  GetDonationInfo
};