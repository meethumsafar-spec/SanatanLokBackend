import mongoose from "mongoose";

const donationInfoSchema = new mongoose.Schema(
  {
    tnxId: {
      type: String,
      required: true,
      trim: true,
    },
    upiUrl: {
      type: String,
      required: true,
      trim: true,
    },
    details: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const DonationInfo = mongoose.model("DonationInfo", donationInfoSchema);

export default DonationInfo;