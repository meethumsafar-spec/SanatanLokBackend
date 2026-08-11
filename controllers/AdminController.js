const User = require("../models/User.js");
const bcrypt = require("bcrypt");

const {
    generateToken,
} = require("../utils/jwt.js");

const sendRes = require("../utils/sendRes.js");
const { validateEmail, generateTokenId, generateOtp } = require("../utils/Helper.js");
const TokenBlacklist = require("../models/TokenBlacklist.js");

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

module.exports = {
    SignIn,
    SignUp
}