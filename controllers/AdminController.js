import User from '../models/User.js';
import Campaign from '../models/Campaign.js';
import Gallery from '../models/Gallery.js';
import LegalDocument from '../models/LegalDocument.js';
import OurVideo from '../models/OurVideo.js';
import bcrypt from 'bcrypt';
import { generateToken } from '../utils/jwt.js';
import sendRes from '../utils/sendRes.js';
import { validateEmail, generateTokenId, generateOtp } from '../utils/Helper.js';
import TokenBlacklist from '../models/TokenBlacklist.js';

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

        const adminExist = await User.findOne({ accountType:"admin" });
        if(adminExist){
            return sendRes(
                res,
                409,
                false,
                "admin already exists."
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
            accountType: "admin",
            auth: {
                authenticated: false,
                otp: otp,
                expiresAt
            }
        });

        // Generate token
        const token = generateToken({
            id: user._id.toString(),
            role: "admin",
            email: user.email,
        });

        return sendRes(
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
                    role: "admin",
                    isVerified: user?.auth?.authenticated === true
                },
            }
        );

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
            role: "admin",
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
                    role: "admin",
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
// UPDATE ADMIN EMAIL AND/OR PASSWORD
// =====================================================
const UpdateAdminCredentials = async (req, res) => {
    try {
        const { oldPassword, newEmail, newPassword } = req.body;
        const adminId = req.user?.id;

        if (!adminId) {
            return sendRes(
                res,
                401,
                false,
                "Unauthorized request."
            );
        }

        if (!oldPassword) {
            return sendRes(
                res,
                400,
                false,
                "Old password is required."
            );
        }

        if (!newEmail && !newPassword) {
            return sendRes(
                res,
                400,
                false,
                "Provide a new email or a new password to update."
            );
        }

        const user = await User.findById(adminId);
        if (!user) {
            return sendRes(
                res,
                404,
                false,
                "Admin user not found."
            );
        }

        const passwordMatches = await bcrypt.compare(
            oldPassword,
            user.password
        );

        if (!passwordMatches) {
            return sendRes(
                res,
                401,
                false,
                "Old password is incorrect."
            );
        }

        if (newEmail) {
            const normalizedEmail = validateEmail(
                newEmail.toLowerCase().trim()
            );
            if (!normalizedEmail) {
                return sendRes(
                    res,
                    400,
                    false,
                    "Invalid email address."
                );
            }

            const existingEmailUser = await User.findOne({
                email: newEmail?.toLowerCase().trim(),
                _id: { $ne: user._id },
            });
            if (existingEmailUser) {
                return sendRes(
                    res,
                    409,
                    false,
                    "Email is already in use by another account."
                );
            }

            user.email = normalizedEmail;
        }

        if (newPassword) {
            if (newPassword.length < 6) {
                return sendRes(
                    res,
                    400,
                    false,
                    "New password must be at least 6 characters long."
                );
            }

            const hashedPassword = await bcrypt.hash(
                newPassword,
                12
            );
            user.password = hashedPassword;
        }

        await user.save();

        const token = generateToken({
            id: user._id.toString(),
            role: "admin",
            email: user.email,
        });

        return sendRes(
            res,
            200,
            true,
            "Admin credentials updated successfully.",
            {
                token,
                user: {
                    id: user._id,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    email: user.email,
                    role: "admin",
                    isVerified: user?.auth?.authenticated === true,
                },
            }
        );
    } catch (error) {
        console.error("UpdateAdminCredentials Error:", error);
        return sendRes(
            res,
            500,
            false,
            "Something went wrong while updating credentials."
        );
    }
};

// =====================================================
// GET ALL NON-ADMIN USERS
// =====================================================
const GetAllUsers = async (req, res) => {
    try {
        const users = await User.find({
            accountType: { $ne: "admin" },
        })
            .select("-password -auth.otp -auth.otpExp")
            .lean();

        return sendRes(
            res,
            200,
            true,
            "Users fetched successfully.",
            {
                users: users.map((user) => ({
                    id: user._id,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    email: user.email,
                    role: user.accountType,
                    avatar: user.avatar || null,
                    createdAt: user.createdAt,
                    updatedAt: user.updatedAt,
                })),
            }
        );
    } catch (error) {
        console.error("GetAllUsers Error:", error);
        return sendRes(
            res,
            500,
            false,
            "Something went wrong while fetching users."
        );
    }
};

// =====================================================
// GET USER PROFILE BY ID
// =====================================================
const GetUserProfileById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!id) {
            return sendRes(
                res,
                400,
                false,
                "User id is required."
            );
        }

        const user = await User.findById(id)
            .select("-password -auth.otp -auth.otpExp")
            .lean();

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
            "User profile fetched successfully.",
            {
                user: {
                    id: user._id,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    email: user.email,
                    role: user.accountType,
                    avatar: user.avatar || null,
                    createdAt: user.createdAt,
                    updatedAt: user.updatedAt,
                },
            }
        );
    } catch (error) {
        console.error("GetUserProfileById Error:", error);
        return sendRes(
            res,
            500,
            false,
            "Something went wrong while fetching the user profile."
        );
    }
};

// =====================================================
// ADMIN DASHBOARD SUMMARY
// =====================================================
const GetDashboardSummary = async (req, res) => {
    try {
        const totalUsers = await User.countDocuments({ accountType: { $ne: "admin" } });
        const totalAdmins = await User.countDocuments({ accountType: "admin" });
        const totalCampaigns = await Campaign.countDocuments();
        const activeCampaigns = await Campaign.countDocuments({ status: "active" });
        const completedCampaigns = await Campaign.countDocuments({ status: "completed" });
        const draftCampaigns = await Campaign.countDocuments({ status: "draft" });
        const cancelledCampaigns = await Campaign.countDocuments({ status: "cancelled" });
        const totalRaised = await Campaign.aggregate([
            { $group: { _id: null, total: { $sum: "$amountRaised" } } },
        ]);
        const totalGalleryItems = await Gallery.countDocuments();
        const activeGalleryItems = await Gallery.countDocuments({ status: "active" });
        const draftGalleryItems = await Gallery.countDocuments({ status: "draft" });
        const totalDocuments = await LegalDocument.countDocuments();
        const publicDocuments = await LegalDocument.countDocuments({ visibility: "public" });
        const privateDocuments = await LegalDocument.countDocuments({ visibility: "private" });
        const totalVideos = await OurVideo.countDocuments();
        const activeVideos = await OurVideo.countDocuments({ status: "active" });
        const draftVideos = await OurVideo.countDocuments({ status: "draft" });

        return sendRes(
            res,
            200,
            true,
            "Admin dashboard summary fetched successfully.",
            {
                summary: {
                    users: {
                        totalUsers,
                        totalAdmins,
                    },
                    campaigns: {
                        totalCampaigns,
                        activeCampaigns,
                        completedCampaigns,
                        draftCampaigns,
                        cancelledCampaigns,
                        totalAmountRaised: totalRaised?.[0]?.total || 0,
                    },
                    gallery: {
                        totalGalleryItems,
                        activeGalleryItems,
                        draftGalleryItems,
                    },
                    legalDocuments: {
                        totalDocuments,
                        publicDocuments,
                        privateDocuments,
                    },
                    videos: {
                        totalVideos,
                        activeVideos,
                        draftVideos,
                    },
                },
            }
        );
    } catch (error) {
        console.error("GetDashboardSummary Error:", error);
        return sendRes(
            res,
            500,
            false,
            "Something went wrong while fetching dashboard summary."
        );
    }
};

export { SignIn, SignUp, GetAllUsers, GetUserProfileById, GetDashboardSummary, UpdateAdminCredentials };