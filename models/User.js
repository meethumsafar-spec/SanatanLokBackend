import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      maxlength: 50,
      required: true,
      trim: true,
    },

    lastName: {
      type: String,
      maxlength: 50,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      maxlength: 100,
      unique: true,
      lowercase: true,
      trim: true,
    },

    phone: {
      type: String,
      trim: true,
      default: "",
    },

    password: {
      type: String,
      required: true,
      maxlength: 200,
      minlength: 6,
    },

    avatar: {
      type: String,
      default: null,
    },

    memberId: {
      type: String,
      unique: true,
      index: true,
      sparse: true,
    },

    accountType: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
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
  },
  {
    timestamps: true,
  }
);

/* ============================================================
   AUTO GENERATE MEMBER ID
   New users + old users missing memberId

   Format:
   SNF-2026-000001
   SNF-2026-000002
   SNF-2026-000003
============================================================ */

userSchema.pre("save", async function () {
  // Member ID already exists → do nothing
  if (this.memberId) {
    return;
  }

  const year = new Date().getFullYear();

  const lastUser = await this.constructor
    .findOne({
      memberId: {
        $regex: /^SNF-\d{4}-\d+$/,
      },
    })
    .sort({
      memberId: -1,
    })
    .select("memberId")
    .lean();

  let nextNumber = 1;

  if (lastUser?.memberId) {
    const parts = lastUser.memberId.split("-");

    const lastNumber = parseInt(parts[2], 10);

    if (!Number.isNaN(lastNumber)) {
      nextNumber = lastNumber + 1;
    }
  }

  const sequence = String(nextNumber).padStart(6, "0");

  this.memberId = `SNF-${year}-${sequence}`;
});

export default mongoose.model("User", userSchema);