import mongoose from "mongoose";

const tempFormSchema = new mongoose.Schema({
    phone: {
        type: String,
        required: true,
        trim: true,
    },
    otp: {
        type: String,
        required: true,
        trim: true,
    },
    attempts: {
        type: Number,
        default: 0,
        min: 0,
        max: 3,
    },
    expiresAt: {
        type: Date,
        required: true,
        expires: 0,
    },
});

export default mongoose.model("TempForm", tempFormSchema);