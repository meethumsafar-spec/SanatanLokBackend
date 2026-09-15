import path from "path";
import { fileURLToPath } from "url";
import {
    createCanvas,
    loadImage,
    registerFont,
} from "canvas";
import QRCode from "qrcode";

// ============================================================
// ES MODULE PATH
// ============================================================

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ============================================================
// SANATANLOK LOGO
// ============================================================

const LOGO_PATH = path.join(
    __dirname,
    "../images/sanatanlok.png"
);

// ============================================================
// GOTU FONT
// ============================================================

const FONT_PATH = path.join(
    __dirname,
    "../font/Gotu/Gotu-Regular.ttf"
);

registerFont(FONT_PATH, {
    family: "Gotu",
});

// ============================================================
// GENERATE MEMBERSHIP CARD
// ============================================================

export const generateMemberCard = async ({
    id,
    memberId,
    name,
    membershipType = "Volunteer",
    validFrom,
    validUntil,
    photo = null,
}) => {
    try {
        // ========================================================
        // VALIDATION
        // ========================================================

        if (!id || !memberId || !name) {
            throw new Error(
                "id, memberId and name are required"
            );
        }

        // ========================================================
        // CARD SIZE
        // ========================================================

        const width = 760;
        const height = 1080;

        // ========================================================
        // CREATE CANVAS
        // ========================================================

        const canvas = createCanvas(
            width,
            height
        );

        const ctx = canvas.getContext("2d");

        // ========================================================
        // SANATANLOK COLORS
        // ========================================================

        const ORANGE = "#f26c0c";
        const ORANGE_DARK = "#de6206";
        const ORANGE_BRIGHT = "#ff7a00";
        const ORANGE_LIGHT = "#ff9f43";
        const PEACH = "#ffd8b0";

        const BLUE_BG = "#e6f0ff";

        const NAVY = "#122b50";
        const NAVY_DARK = "#0c2140";

        const ACCENT_GREEN = "#0c4b2f";
        const DEEP_MAROON = "#5a0d0d";

        const WHITE = "#ffffff";
        const INK = "#222222";
        const DARK = "#0F172A";

        // ========================================================
        // FONT HELPER
        // ========================================================

        const gotu = (size) => `${size}px Gotu`;

        // ========================================================
        // HELPER - ROUNDED RECTANGLE
        // ========================================================

        const roundedRect = (
            x,
            y,
            w,
            h,
            radius
        ) => {
            ctx.beginPath();

            ctx.moveTo(
                x + radius,
                y
            );

            ctx.lineTo(
                x + w - radius,
                y
            );

            ctx.quadraticCurveTo(
                x + w,
                y,
                x + w,
                y + radius
            );

            ctx.lineTo(
                x + w,
                y + h - radius
            );

            ctx.quadraticCurveTo(
                x + w,
                y + h,
                x + w - radius,
                y + h
            );

            ctx.lineTo(
                x + radius,
                y + h
            );

            ctx.quadraticCurveTo(
                x,
                y + h,
                x,
                y + h - radius
            );

            ctx.lineTo(
                x,
                y + radius
            );

            ctx.quadraticCurveTo(
                x,
                y,
                x + radius,
                y
            );

            ctx.closePath();
        };

        // ========================================================
        // HELPER - DATE FORMAT
        // ========================================================

        const formatDate = (date) => {
            if (!date) {
                return "N/A";
            }

            return new Date(date).toLocaleDateString(
                "en-IN",
                {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                }
            );
        };

        // ========================================================
        // HELPER - TRUNCATE
        // ========================================================

        const truncate = (
            text,
            maxLength
        ) => {
            if (!text) {
                return "";
            }

            return text.length > maxLength
                ? `${text.substring(
                    0,
                    maxLength - 3
                )}...`
                : text;
        };

        // ========================================================
        // HELPER - TEXT FIT
        // ========================================================

        const fitText = (
            text,
            maxWidth,
            startSize,
            minSize = 14
        ) => {
            let size = startSize;

            while (size > minSize) {
                ctx.font = gotu(size);

                if (
                    ctx.measureText(text).width <=
                    maxWidth
                ) {
                    break;
                }

                size -= 1;
            }

            return size;
        };

        // ========================================================
        // OUTER CARD SHADOW
        // ========================================================

        ctx.shadowColor =
            "rgba(0, 0, 0, 0.28)";

        ctx.shadowBlur = 30;

        ctx.shadowOffsetY = 14;

        roundedRect(
            20,
            20,
            width - 40,
            height - 40,
            38
        );

        ctx.fillStyle = WHITE;

        ctx.fill();

        ctx.shadowColor =
            "transparent";

        ctx.shadowBlur = 0;

        ctx.shadowOffsetY = 0;

        // ========================================================
        // CLIP CARD
        // ========================================================

        ctx.save();

        roundedRect(
            20,
            20,
            width - 40,
            height - 40,
            38
        );

        ctx.clip();

        // ========================================================
        // MAIN BACKGROUND
        // ========================================================

        ctx.fillStyle = BLUE_BG;

        ctx.fillRect(
            20,
            20,
            width - 40,
            height - 40
        );

        // ========================================================
        // HEADER
        // ========================================================

        // Reduced from 320 to 245
        const headerHeight = 245;

        ctx.fillStyle = NAVY;

        ctx.fillRect(
            20,
            20,
            width - 40,
            headerHeight
        );

        // ========================================================
        // HEADER ORANGE DECORATION
        // ========================================================

        ctx.save();

        ctx.globalAlpha = 0.18;

        ctx.fillStyle = ORANGE_BRIGHT;

        // Large right circle

        ctx.beginPath();

        ctx.arc(
            700,
            65,
            190,
            0,
            Math.PI * 2
        );

        ctx.fill();

        // Large left circle

        ctx.beginPath();

        ctx.arc(
            25,
            220,
            145,
            0,
            Math.PI * 2
        );

        ctx.fill();

        ctx.restore();

        // ========================================================
        // HEADER ORANGE CURVE
        // ========================================================

        ctx.save();

        ctx.globalAlpha = 0.12;

        ctx.fillStyle = ORANGE_LIGHT;

        ctx.beginPath();

        ctx.moveTo(
            20,
            185
        );

        ctx.quadraticCurveTo(
            240,
            105,
            500,
            190
        );

        ctx.quadraticCurveTo(
            630,
            235,
            width - 20,
            145
        );

        ctx.lineTo(
            width - 20,
            headerHeight + 20
        );

        ctx.lineTo(
            20,
            headerHeight + 20
        );

        ctx.closePath();

        ctx.fill();

        ctx.restore();

        // ========================================================
        // SANATANLOK LOGO
        // ========================================================

        try {
            const logoImage =
                await loadImage(
                    LOGO_PATH
                );

            const logoSize = 88;

            ctx.drawImage(
                logoImage,
                48,
                50,
                logoSize,
                logoSize
            );
        } catch (error) {
            console.error(
                "Unable to load Sanatanlok logo:",
                error.message
            );

            // Fallback logo

            ctx.beginPath();

            ctx.arc(
                92,
                94,
                42,
                0,
                Math.PI * 2
            );

            ctx.fillStyle =
                ORANGE;

            ctx.fill();

            ctx.fillStyle =
                WHITE;

            ctx.font =
                gotu(23);

            ctx.textAlign =
                "center";

            ctx.fillText(
                "ॐ",
                92,
                103
            );

            ctx.textAlign =
                "left";
        }

        // ========================================================
        // FOUNDATION BRAND
        // ========================================================

        ctx.fillStyle =
            WHITE;

        ctx.font =
            gotu(28);

        ctx.fillText(
            "SANATANLOK",
            155,
            82
        );

        ctx.font =
            gotu(19);

        ctx.fillText(
            "KALYAN FOUNDATION",
            158,
            114
        );

        // ========================================================
        // BRAND LINE
        // ========================================================

        ctx.fillStyle =
            ORANGE_LIGHT;

        ctx.font =
            gotu(12);

        ctx.fillText(
            "SEVA • SANSKAR • SAMAJ • KALYAN",
            160,
            143
        );

        // ========================================================
        // HEADER DIVIDER
        // ========================================================

        ctx.strokeStyle =
            ORANGE;

        ctx.lineWidth = 3;

        ctx.beginPath();

        ctx.moveTo(
            158,
            160
        );

        ctx.lineTo(
            420,
            160
        );

        ctx.stroke();

        // ========================================================
        // MEMBERSHIP BADGE
        // Top row / right side
        // ========================================================

        const badgeWidth = 270;
        const badgeHeight = 58;

        const badgeX =
            width - badgeWidth - 55;

        const badgeY = 55;

        ctx.save();

        ctx.shadowColor =
            "rgba(0, 0, 0, 0.22)";

        ctx.shadowBlur = 12;

        ctx.shadowOffsetY = 5;

        roundedRect(
            badgeX,
            badgeY,
            badgeWidth,
            badgeHeight,
            29
        );

        ctx.fillStyle =
            ORANGE;

        ctx.fill();

        ctx.restore();

        ctx.fillStyle =
            WHITE;

        ctx.font =
            gotu(20);

        ctx.textAlign =
            "center";

        ctx.fillText(
            "MEMBERSHIP CARD",
            badgeX + badgeWidth / 2,
            badgeY + 37
        );

        ctx.textAlign =
            "left";

        // ========================================================
        // MEMBER PHOTO
        // ========================================================

        const photoX = 65;
        const photoY = 335;
        const photoSize = 190;

        // Photo outer container

        roundedRect(
            photoX,
            photoY,
            photoSize,
            photoSize,
            24
        );

        ctx.fillStyle =
            WHITE;

        ctx.fill();

        ctx.lineWidth = 4;

        ctx.strokeStyle =
            ORANGE;

        ctx.stroke();

        // ========================================================
        // DEFAULT AVATAR
        // ========================================================

        const drawDefaultAvatar = () => {
            const centerX =
                photoX +
                photoSize / 2;

            ctx.save();

            roundedRect(
                photoX + 6,
                photoY + 6,
                photoSize - 12,
                photoSize - 12,
                18
            );

            ctx.clip();

            ctx.fillStyle =
                "#dce8f5";

            ctx.fillRect(
                photoX,
                photoY,
                photoSize,
                photoSize
            );

            // Decorative circle

            ctx.beginPath();

            ctx.arc(
                centerX,
                photoY + 70,
                36,
                0,
                Math.PI * 2
            );

            ctx.fillStyle =
                NAVY;

            ctx.fill();

            // Body

            ctx.beginPath();

            ctx.moveTo(
                centerX - 68,
                photoY + 180
            );

            ctx.quadraticCurveTo(
                centerX - 60,
                photoY + 112,
                centerX,
                photoY + 104
            );

            ctx.quadraticCurveTo(
                centerX + 60,
                photoY + 112,
                centerX + 68,
                photoY + 180
            );

            ctx.closePath();

            ctx.fillStyle =
                ORANGE;

            ctx.fill();

            ctx.restore();
        };

        // ========================================================
        // PHOTO
        // ========================================================

        if (photo) {
            try {
                const image =
                    await loadImage(
                        photo
                    );

                const scale =
                    Math.max(
                        (photoSize - 12) /
                            image.width,

                        (photoSize - 12) /
                            image.height
                    );

                const imageWidth =
                    image.width * scale;

                const imageHeight =
                    image.height * scale;

                const imageX =
                    photoX +
                    (photoSize -
                        imageWidth) /
                        2;

                const imageY =
                    photoY +
                    (photoSize -
                        imageHeight) /
                        2;

                ctx.save();

                roundedRect(
                    photoX + 6,
                    photoY + 6,
                    photoSize - 12,
                    photoSize - 12,
                    18
                );

                ctx.clip();

                ctx.drawImage(
                    image,
                    imageX,
                    imageY,
                    imageWidth,
                    imageHeight
                );

                ctx.restore();
            } catch (error) {
                console.error(
                    "Unable to load member photo:",
                    error.message
                );

                drawDefaultAvatar();
            }
        } else {
            drawDefaultAvatar();
        }

        // ========================================================
        // PHOTO LABEL
        // ========================================================

        ctx.fillStyle =
            NAVY;

        ctx.font =
            gotu(11);

        ctx.textAlign =
            "center";

        ctx.fillText(
            "MEMBER",
            photoX +
                photoSize / 2,
            photoY +
                photoSize +
                25
        );

        ctx.textAlign =
            "left";

        // ========================================================
        // MEMBER INFORMATION
        // ========================================================

        // Moved slightly left because vertical line is removed
        const infoX = 300;

        // ========================================================
        // MEMBER NAME
        // ========================================================

        const safeName =
            truncate(
                name,
                25
            );

        const nameSize =
            fitText(
                safeName,
                395,
                29,
                19
            );

        ctx.fillStyle =
            NAVY_DARK;

        ctx.font =
            gotu(nameSize);

        ctx.fillText(
            safeName,
            infoX,
            370
        );

        // ========================================================
        // NAME UNDERLINE
        // ========================================================

        ctx.strokeStyle =
            ORANGE;

        ctx.lineWidth = 3;

        ctx.beginPath();

        ctx.moveTo(
            infoX,
            388
        );

        ctx.lineTo(
            infoX + 85,
            388
        );

        ctx.stroke();

        // ========================================================
        // MEMBER ID
        // ========================================================

        ctx.fillStyle =
            ORANGE_DARK;

        ctx.font =
            gotu(14);

        ctx.fillText(
            "MEMBER ID",
            infoX,
            430
        );

        ctx.fillStyle =
            DARK;

        ctx.font =
            gotu(17);

        ctx.fillText(
            memberId.toString(),
            infoX,
            458
        );

        // ========================================================
        // ROLE
        // ========================================================

        ctx.fillStyle =
            ORANGE_DARK;

        ctx.font =
            gotu(14);

        ctx.fillText(
            "MEMBERSHIP TYPE",
            infoX,
            500
        );

        const safeRole =
            truncate(
                membershipType,
                22
            );

        ctx.fillStyle =
            DARK;

        ctx.font =
            gotu(17);

        ctx.fillText(
            safeRole,
            infoX,
            528
        );

        // ========================================================
        // ACTIVE BADGE
        // ========================================================

        const activeX = infoX;
        const activeY = 550;
        const activeWidth = 130;
        const activeHeight = 42;

        roundedRect(
            activeX,
            activeY,
            activeWidth,
            activeHeight,
            21
        );

        ctx.fillStyle =
            ACCENT_GREEN;

        ctx.fill();

        ctx.fillStyle =
            WHITE;

        ctx.font =
            gotu(13);

        ctx.textAlign =
            "center";

        ctx.fillText(
            "ACTIVE",
            activeX +
                activeWidth / 2,
            activeY + 27
        );

        ctx.textAlign =
            "left";

        // ========================================================
        // DIVIDER
        // ========================================================

        ctx.strokeStyle =
            "rgba(18, 43, 80, 0.20)";

        ctx.lineWidth = 2;

        ctx.beginPath();

        ctx.moveTo(
            65,
            660
        );

        ctx.lineTo(
            width - 65,
            660
        );

        ctx.stroke();

        // ========================================================
        // VALID FROM
        // ========================================================

        ctx.fillStyle =
            ORANGE_DARK;

        ctx.font =
            gotu(14);

        ctx.fillText(
            "VALID FROM",
            75,
            708
        );

        ctx.fillStyle =
            NAVY_DARK;

        ctx.font =
            gotu(17);

        ctx.fillText(
            formatDate(validFrom),
            75,
            738
        );

        // ========================================================
        // VALID UNTIL
        // ========================================================

        ctx.fillStyle =
            ORANGE_DARK;

        ctx.font =
            gotu(14);

        ctx.fillText(
            "VALID UNTIL",
            365,
            708
        );

        ctx.fillStyle =
            NAVY_DARK;

        ctx.font =
            gotu(17);

        ctx.fillText(
            formatDate(validUntil),
            365,
            738
        );

        // ========================================================
        // SMALL DECORATIVE LINE
        // ========================================================

        ctx.strokeStyle =
            ORANGE_LIGHT;

        ctx.lineWidth = 2;

        ctx.beginPath();

        ctx.moveTo(
            75,
            760
        );

        ctx.lineTo(
            310,
            760
        );

        ctx.stroke();

        // ========================================================
        // LOWER MESSAGE
        // ========================================================

        ctx.fillStyle =
            NAVY_DARK;

        ctx.font =
            gotu(16);

        ctx.fillText(
            "सेवा से समाज, संस्कार से राष्ट्र",
            75,
            800
        );

        ctx.fillStyle =
            ORANGE_DARK;

        ctx.font =
            gotu(14);

        ctx.fillText(
            "Together for a stronger and compassionate society",
            75,
            832
        );

        // ========================================================
        // SMALL ORANGE DECORATION
        // ========================================================

        ctx.fillStyle =
            ORANGE;

        ctx.beginPath();

        ctx.arc(
            665,
            805,
            38,
            0,
            Math.PI * 2
        );

        ctx.globalAlpha =
            0.15;

        ctx.fill();

        ctx.globalAlpha =
            1;

        // ========================================================
        // FOOTER
        // ========================================================

        const footerTop = 955;

        // ========================================================
        // NAVY FOOTER CURVE
        // ========================================================

        ctx.beginPath();

        ctx.moveTo(
            20,
            footerTop
        );

        ctx.quadraticCurveTo(
            width * 0.25,
            footerTop - 45,
            width / 2,
            footerTop - 55
        );

        ctx.quadraticCurveTo(
            width * 0.75,
            footerTop - 45,
            width - 20,
            footerTop
        );

        ctx.lineTo(
            width - 20,
            height - 20
        );

        ctx.lineTo(
            20,
            height - 20
        );

        ctx.closePath();

        ctx.fillStyle =
            NAVY;

        ctx.fill();

        // ========================================================
        // ORANGE CURVE
        // ========================================================

        ctx.beginPath();

        ctx.moveTo(
            20,
            footerTop
        );

        ctx.quadraticCurveTo(
            width * 0.25,
            footerTop - 45,
            width / 2,
            footerTop - 55
        );

        ctx.quadraticCurveTo(
            width * 0.75,
            footerTop - 45,
            width - 20,
            footerTop
        );

        ctx.lineWidth = 8;

        ctx.strokeStyle =
            ORANGE;

        ctx.stroke();

        // ========================================================
        // INNER ORANGE LIGHT CURVE
        // ========================================================

        ctx.beginPath();

        ctx.moveTo(
            20,
            footerTop + 10
        );

        ctx.quadraticCurveTo(
            width * 0.25,
            footerTop - 20,
            width / 2,
            footerTop - 30
        );

        ctx.quadraticCurveTo(
            width * 0.75,
            footerTop - 20,
            width - 20,
            footerTop + 10
        );

        ctx.lineWidth = 2;

        ctx.strokeStyle =
            ORANGE_LIGHT;

        ctx.globalAlpha =
            0.45;

        ctx.stroke();

        ctx.globalAlpha =
            1;

        // ========================================================
        // FOOTER WEBSITE
        // ========================================================

        ctx.fillStyle =
            WHITE;

        ctx.font =
            gotu(14);

        ctx.fillText(
            "sanatanlokkalyanfoundation.org",
            65,
            1005
        );

        // ========================================================
        // FOOTER TAGLINE
        // ========================================================

        ctx.fillStyle =
            ORANGE_LIGHT;

        ctx.font =
            gotu(12);

        ctx.fillText(
            "Seva • Sanskar • Samaj • Kalyan",
            65,
            1035
        );

        // ========================================================
        // QR CODE
        // ========================================================

        const verificationUrl =
            `https://sanatanlokkalyanfoundation.org/verify-member/${id}`;

        const qrDataUrl =
            await QRCode.toDataURL(
                verificationUrl,
                {
                    width: 125,
                    margin: 1,
                    errorCorrectionLevel: "H",
                    color: {
                        dark: NAVY_DARK,
                        light: WHITE,
                    },
                }
            );

        const qrImage =
            await loadImage(
                qrDataUrl
            );

        // ========================================================
        // QR POSITION
        // ========================================================

        const qrSize = 125;

        const qrX =
            width -
            qrSize -
            70;

        const qrY = 790;

        // ========================================================
        // QR WHITE CONTAINER
        // ========================================================

        roundedRect(
            qrX - 14,
            qrY - 14,
            qrSize + 28,
            qrSize + 28,
            15
        );

        ctx.fillStyle =
            WHITE;

        ctx.fill();

        ctx.strokeStyle =
            ORANGE;

        ctx.lineWidth = 3;

        ctx.stroke();

        // ========================================================
        // QR IMAGE
        // ========================================================

        ctx.drawImage(
            qrImage,
            qrX,
            qrY,
            qrSize,
            qrSize
        );

        // ========================================================
        // QR LABEL
        // ========================================================

        ctx.fillStyle =
            NAVY;

        ctx.font =
            gotu(11);

        ctx.textAlign =
            "center";

        ctx.fillText(
            "SCAN TO VERIFY",
            qrX +
                qrSize / 2,
            qrY +
                qrSize +
                34
        );

        // ========================================================
        // QR SECOND LABEL
        // ========================================================

        ctx.fillStyle =
            ORANGE_DARK;

        ctx.font =
            gotu(9);

        ctx.fillText(
            "MEMBERSHIP",
            qrX +
                qrSize / 2,
            qrY +
                qrSize +
                50
        );

        ctx.textAlign =
            "left";

        // ========================================================
        // END CARD CLIP
        // ========================================================

        ctx.restore();

        // ========================================================
        // CREATE JPEG BUFFER
        // ========================================================

        const buffer =
            canvas.toBuffer(
                "image/jpeg",
                {
                    quality: 0.95,
                    progressive: true,
                }
            );

        // ========================================================
        // RETURN
        // ========================================================

        return {
            buffer,
            contentType: "image/jpeg",
            fileName: `${memberId}.jpg`,
        };
    } catch (error) {
        console.error(
            "Sanatanlok membership card generation error:",
            error
        );

        throw new Error(
            "Failed to generate Sanatanlok membership card"
        );
    }
};

// ============================================================
// DEFAULT EXPORT
// ============================================================

export default generateMemberCard;