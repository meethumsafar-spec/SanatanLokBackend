import QRCode from "qrcode";

export const generateQrBuffer = async (upiUrl) => {
  try {
    const qrBuffer = await QRCode.toBuffer(upiUrl, {
      type: "png",
      errorCorrectionLevel: "H",
      margin: 2,
      width: 500,
    });

    return qrBuffer;
  } catch (error) {
    throw new Error("Failed to generate QR code");
  }
};