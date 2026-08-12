const mongoose = require("mongoose");

const CampaignSchema = new mongoose.Schema(
    {
        // User who created the campaign
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },

        // Campaign title
        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 200,
        },

        // Short description displayed on campaign cards/hero
        shortDescription: {
            type: String,
            required: true,
            trim: true,
            maxlength: 500,
        },

        // Complete campaign description
        description: {
            type: String,
            required: true,
            trim: true,
            maxlength: 10000,
        },

        heroImage: {
            url: {
                type: String,
                required: true,
                trim: true,
            },

            key: {
                type: String,
                required: true,
                trim: true,
            },

            originalName: {
                type: String,
                default: "",
                trim: true,
            },

            mimeType: {
                type: String,
                default: "",
                trim: true,
            },

            size: {
                type: Number,
                default: 0,
            },
        },

        // Campaign banner
        banner: {
            url: {
                type: String,
                required: true,
                trim: true,
            },

            key: {
                type: String,
                required: true,
                trim: true,
            },

            originalName: {
                type: String,
                default: "",
                trim: true,
            },

            mimeType: {
                type: String,
                default: "",
                trim: true,
            },

            size: {
                type: Number,
                default: 0,
            },
        },

        // Campaign gallery
        images: [
            {
                url: {
                    type: String,
                    required: true,
                    trim: true,
                },

                key: {
                    type: String,
                    required: true,
                    trim: true,
                },

                originalName: {
                    type: String,
                    default: "",
                    trim: true,
                },

                mimeType: {
                    type: String,
                    default: "",
                    trim: true,
                },

                size: {
                    type: Number,
                    default: 0,
                },

                // Controls image ordering
                order: {
                    type: Number,
                    default: 0,
                },

                uploadedAt: {
                    type: Date,
                    default: Date.now,
                },
            },
        ],

        // Campaign objectives
        objectives: [
            {
                type: String,
                trim: true,
                maxlength: 500,
            },
        ],

        // Fundraising target
        fundraisingGoal: {
            type: Number,
            required: true,
            min: 0,
        },

        // Total amount raised
        amountRaised: {
            type: Number,
            default: 0,
            min: 0,
        },

        // Campaign start date
        startDate: {
            type: Date,
            required: true,
        },

        // Campaign end date
        endDate: {
            type: Date,
            required: true,
        },

        // Campaign location
        location: {
            type: String,
            trim: true,
            maxlength: 300,
            default: "",
        },

        // Campaign status
        status: {
            type: String,
            enum: [
                "draft",
                "active",
                "completed",
                "cancelled",
            ],
            default: "draft",
            index: true,
        },

        // Optional featured campaign
        featured: {
            type: Boolean,
            default: false,
            index: true,
        },
    },
    {
        timestamps: true,
    }
);


// ==========================================
// Virtual: Progress Percentage
// ==========================================

CampaignSchema.virtual("progressPercentage").get(function () {
    if (!this.fundraisingGoal || this.fundraisingGoal <= 0) {
        return 0;
    }

    const percentage =
        (this.amountRaised / this.fundraisingGoal) * 100;

    return Math.min(
        Math.round(percentage),
        100
    );
});


CampaignSchema.set(
    "toJSON",
    {
        virtuals: true,
    }
);


module.exports = mongoose.model(
    "Campaign",
    CampaignSchema
);