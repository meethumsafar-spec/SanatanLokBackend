const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    firstName: {
        type: String,
        maxlength: 50,
        required: true
    },
    lastName: {
        type: String,
        maxlength: 50,
        required: true
    },
    email: {
        type: String,
        required: true,
        maxlength: 100,
        unique: true
    },
    password: {
        type: String,
        required: true,
        maxlength: 200,
        minlength: 6
    },
    avatar: {
        type: String
    },
    accountType: {
        type: String,
        enum: ['user', 'admin'],
        default: 'user'
    },
    auth: {
        authenticated: {
            type: Boolean,
            default: false,
        },
        otp: {
            type: String,
            default: null,
        },
        otpExp: {
            type: Date,
            default: null,
        },
        otpAttempts: {
            type: Number,
            default: 0,
        },
    },
}, {
    timestamps: true
});

module.exports = mongoose.model('User', userSchema);