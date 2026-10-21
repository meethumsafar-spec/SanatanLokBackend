import User from '../models/User.js';
import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import DonationInfo from '../models/DonationInfo.js';
import { generateToken } from '../utils/jwt.js';
import sendRes from '../utils/sendRes.js';
import { validateEmail, generateTokenId, generateOtp, generateTransactionId, generateUpiUrl, maskEmail } from '../utils/Helper.js';
import TokenBlacklist from '../models/TokenBlacklist.js';
import { sendContactUsEmail, sendDonationRequestEmail, sendForgotPasswordEmail, sendMembershipCardEmail, sendOtpEmail } from '../services/mailService.js';
import { generateQrBuffer } from '../utils/generateQr.js';
import { uploadToS3, deleteFromS3, generateSignedUrl } from './LegalDocController.js';
import generateMemberCard from '../services/memberCardService.js';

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
        otpExp: expiresAt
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

    const profileImage = user?.avatar ? await generateSignedUrl(user.avatar) : null;
    const memberShipCard = await generateMemberCard({
      id: user._id,
      name: `${user.firstName} ${user.lastName}`,
      memberId: user.memberId,
      validFrom: new Date(user.createdAt),
      validUntil: new Date(user.createdAt).setFullYear(new Date(user.createdAt).getFullYear() + 1),
      photo: profileImage
    });

    setImmediate(async () => {
      await sendMembershipCardEmail({
        email: user.email,
        name: `${user.firstName} ${user.lastName}`,
        memberId: user.memberId,
        membershipType: "Member",
        generatedCard: memberShipCard
      })
    }, 0);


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

    const signProfile = user?.avatar ? await generateSignedUrl(user?.avatar) : null;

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
          isVerified: user?.auth?.authenticated === true,
          profile: signProfile,
          phone: user?.phone || "",
          memberId: user?.memberId,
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
// UPDATE PROFILE
// =====================================================
const UpdateProfile = async (req, res) => {
  try {
    const { id } = req.user;

    const {
      firstName,
      lastName,
      phone,
    } = req.body;

    const profileImage = req.file;

    // ============================================================
    // VALIDATION
    // ============================================================

    if (!firstName?.trim() || !lastName?.trim()) {
      return sendRes(
        res,
        400,
        false,
        "First name and last name are required."
      );
    }

    if (firstName.trim().length > 50) {
      return sendRes(
        res,
        400,
        false,
        "First name cannot exceed 50 characters."
      );
    }

    if (lastName.trim().length > 50) {
      return sendRes(
        res,
        400,
        false,
        "Last name cannot exceed 50 characters."
      );
    }

    // ============================================================
    // FIND USER
    // ============================================================

    const user = await User.findById(id);

    if (!user) {
      return sendRes(
        res,
        404,
        false,
        "User not found."
      );
    }

    // ============================================================
    // UPDATE BASIC INFORMATION
    // ============================================================

    user.firstName = firstName.trim();
    user.lastName = lastName.trim();

    if (phone !== undefined) {
      user.phone = phone?.trim() || "";
    }

    // ============================================================
    // PROFILE IMAGE
    // ============================================================

    let oldAvatar = null;
    let newAvatar = null;

    if (profileImage) {
      oldAvatar = user.avatar;

      // Generate a safe unique file name
      const extension =
        profileImage.originalname
          ?.split(".")
          .pop()
          ?.toLowerCase() || "jpg";

      const fileName = `avatar-${Date.now()}.${extension}`;

      const uploadRes = await uploadToS3(
        profileImage,
        `/profile/${id}/${fileName}`
      );

      if (!uploadRes?.key) {
        return sendRes(
          res,
          500,
          false,
          "Unable to upload profile image."
        );
      }

      newAvatar = uploadRes.key;

      user.avatar = newAvatar;
    }

    // ============================================================
    // SAVE USER
    // ============================================================

    await user.save();

    // ============================================================
    // DELETE OLD IMAGE
    // ============================================================

    if (oldAvatar && newAvatar && oldAvatar !== newAvatar) {
      try {
        await deleteFromS3(oldAvatar);
      } catch (deleteError) {
        console.error(
          "Old profile image deletion failed:",
          deleteError
        );
      }
    }

    // ============================================================
    // SIGNED URL
    // ============================================================

    let profile = null;

    if (user.avatar) {
      try {
        profile = await generateSignedUrl(user.avatar);
      } catch (signedUrlError) {
        console.error(
          "Profile signed URL generation failed:",
          signedUrlError
        );
      }
    }

    // ============================================================
    // RESPONSE
    // ============================================================

    return sendRes(
      res,
      200,
      true,
      "Profile updated successfully.",
      {
        memberId: user.memberId,

        firstName: user.firstName,

        lastName: user.lastName,

        email: user.email,

        phone: user.phone,

        role: user?.accountType,

        isVerified:
          user?.auth?.authenticated === true,

        profile,
      }
    );
  } catch (error) {
    console.error(
      "Update profile error:",
      error
    );

    return sendRes(
      res,
      500,
      false,
      "Something went wrong while updating profile."
    );
  }
};

// =====================================================
// CHANGE PASSWORD
// =====================================================
const ChangePassword = async (req, res) => {
  try {
    const { id } = req.user;

    const {
      currentPassword,
      newPassword,
      confirmPassword,
    } = req.body;

    // ============================================================
    // VALIDATE REQUIRED FIELDS
    // ============================================================

    if (!currentPassword || !newPassword || !confirmPassword) {
      return sendRes(
        res,
        400,
        false,
        "All fields are required."
      );
    }

    // ============================================================
    // VALIDATE NEW PASSWORD
    // ============================================================

    if (newPassword.length < 6) {
      return sendRes(
        res,
        400,
        false,
        "New password must be at least 6 characters."
      );
    }

    if (newPassword.length > 200) {
      return sendRes(
        res,
        400,
        false,
        "New password cannot exceed 200 characters."
      );
    }

    // ============================================================
    // CONFIRM PASSWORD
    // ============================================================

    if (newPassword !== confirmPassword) {
      return sendRes(
        res,
        400,
        false,
        "New password and confirm password do not match."
      );
    }

    // ============================================================
    // FIND USER
    // ============================================================

    const user = await User.findById(id);

    if (!user) {
      return sendRes(
        res,
        404,
        false,
        "User not found."
      );
    }

    // ============================================================
    // CHECK CURRENT PASSWORD
    // ============================================================

    const isPasswordValid = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!isPasswordValid) {
      return sendRes(
        res,
        400,
        false,
        "Current password is incorrect."
      );
    }

    // ============================================================
    // PREVENT SAME PASSWORD
    // ============================================================

    const isSamePassword = await bcrypt.compare(
      newPassword,
      user.password
    );

    if (isSamePassword) {
      return sendRes(
        res,
        400,
        false,
        "New password must be different from your current password."
      );
    }

    // ============================================================
    // HASH NEW PASSWORD
    // ============================================================

    user.password = await bcrypt.hash(
      newPassword,
      10
    );

    await user.save();

    // ============================================================
    // SUCCESS
    // ============================================================

    return sendRes(
      res,
      200,
      true,
      "Password changed successfully."
    );

  } catch (error) {
    console.error(
      "Change password error:",
      error
    );

    return sendRes(
      res,
      500,
      false,
      "Something went wrong while changing password."
    );
  }
};

// =====================================================
// MEMBERSHIP CARD
// =====================================================

const getMemberShipCard = async (req, res) => {
  try {
    // ============================================================
    // USER ID
    // ============================================================

    const { id } = req.user;

    if (!id) {
      return sendRes(
        res,
        400,
        false,
        "User id is required."
      );
    }

    // ============================================================
    // FIND USER
    // ============================================================

    const user = await User.findById(id);

    if (!user) {
      return sendRes(
        res,
        404,
        false,
        "User not found."
      );
    }

    // ============================================================
    // MEMBER ID
    // ============================================================

    if (!user.memberId) {
      return sendRes(
        res,
        400,
        false,
        "Membership ID not found."
      );
    }

    // ============================================================
    // MEMBER NAME
    // ============================================================

    const memberName = [
      user.firstName,
      user.lastName,
    ]
      .filter(Boolean)
      .join(" ")
      .trim();

    if (!memberName) {
      return sendRes(
        res,
        400,
        false,
        "Member name is required."
      );
    }

    // ============================================================
    // MEMBERSHIP DATES
    // ============================================================

    const validFrom = new Date();

    const validUntil = new Date(validFrom);

    validUntil.setFullYear(
      validUntil.getFullYear() + 1
    );

    // ============================================================
    // MEMBER PHOTO
    // ============================================================

    let signImageUrl = null;

    if (user.avatar) {
      signImageUrl = await generateSignedUrl(
        user.avatar
      );
    }

    // ============================================================
    // GENERATE MEMBERSHIP CARD
    // ============================================================

    const generatedCard = await generateMemberCard({
      id: user._id.toString(),
      memberId: user.memberId,
      name: memberName,
      membershipType:
        user.membershipType || "Volunteer",
      validFrom,
      validUntil,
      photo: signImageUrl,
    });

    // ============================================================
    // VALIDATE GENERATED CARD
    // ============================================================

    if (
      !generatedCard ||
      !generatedCard.buffer
    ) {
      return sendRes(
        res,
        500,
        false,
        "Something went wrong while generating membership card."
      );
    }

    // ============================================================
    // CONVERT JPEG BUFFER TO BASE64 DATA URL
    // ============================================================

    const imageBase64 =
      `data:${generatedCard.contentType};base64,` +
      generatedCard.buffer.toString("base64");


    // ============================================================
    // SEND RESPONSE
    // ============================================================

    return sendRes(
      res,
      200,
      true,
      "Membership card generated successfully.",
      {imageBase64: imageBase64}
    );

  } catch (error) {
    console.error(
      "Get membership card error:",
      error
    );

    return sendRes(
      res,
      500,
      false,
      "Something went wrong while generating membership card."
    );
  }
};

// =====================================================
// MEMBERSHIP VERIFY
// =====================================================
const verifyMembership = async (req, res) => {
  try {
    const { id } = req.params;

    // ============================================================
    // VALIDATE MEMBERSHIP ID
    // ============================================================

    if (!id) {
      return sendRes(
        res,
        400,
        false,
        "Membership ID is required."
      );
    }

    // Validate MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return sendRes(
        res,
        400,
        false,
        "Invalid membership ID."
      );
    }

    // ============================================================
    // FIND USER
    // ============================================================

    const user = await User.findById(id);

    if (!user) {
      return sendRes(
        res,
        404,
        false,
        "User not found."
      );
    }

    // ============================================================
    // PROFILE IMAGE
    // ============================================================

    let profileImage = null;

    if (user.avatar) {
      profileImage = await generateSignedUrl(
        user.avatar
      );
    }

    // ============================================================
    // RESPONSE
    // ============================================================

    return sendRes(
      res,
      200,
      true,
      "Membership verified successfully.",
      {
        name: `${user.firstName || ""} ${user.lastName || ""}`.trim(),
        memberId: user.memberId,
        email: maskEmail(user.email),
        profile: profileImage,
      }
    );
  } catch (error) {
    console.error(
      "Verify membership error:",
      error
    );

    return sendRes(
      res,
      500,
      false,
      "Something went wrong while verifying membership."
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
    if(!name || !phone || !frequency || !amount){
      return sendRes(res, 400, false, "All fields are required");
    }

    const tnxId = generateTransactionId();
    const UPI_ID = process.env.UPI_ID || "nitesh.n@ptyes";
    const upiUrl = generateUpiUrl(UPI_ID, amount, tnxId);
    const qrBuffer = await generateQrBuffer(upiUrl);

    await DonationInfo.create({ tnxId, upiUrl, details: req.body });

    await sendDonationRequestEmail({
      tnxId,
      name,
      email: email || "",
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
  GetDonationInfo,
  ChangePassword,
  UpdateProfile,
  getMemberShipCard,
  verifyMembership
};