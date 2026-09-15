import nodemailer from 'nodemailer';


// ==========================================
// SMTP TRANSPORTER
// ==========================================

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === "true",

    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD,
    },
});


// ==========================================
// VERIFY SMTP CONNECTION
// ==========================================

const verifyMailConnection = async () => {
    try {
        await transporter.verify();

        console.log("✅ Mail server connected successfully");
    } catch (error) {
        console.error(
            "❌ Mail server connection failed:",
            error.message
        );
    }
};


// ==========================================
// SEND EMAIL - CENTRAL FUNCTION
// ==========================================

const sendMail = async ({
    to,
    subject,
    html,
    text = "",
    attachments = [],
}) => {
    try {
        const mail = await transporter.sendMail({
            from: process.env.MAIL_FROM,
            to,
            subject,
            text,
            html,
            attachments,
        });

        console.log(
            `📧 Email sent successfully to ${to}`
        );

        return {
            success: true,
            messageId: mail.messageId,
        };

    } catch (error) {
        console.error(
            `❌ Failed to send email to ${to}:`,
            error.message
        );

        throw error;
    }
};


// ==========================================
// OTP EMAIL TEMPLATE
// ==========================================

const otpEmailTemplate = ({
    name = "User",
    otp,
    expiresIn = "10 minutes",
}) => {
    return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">

    <meta name="viewport"
          content="width=device-width, initial-scale=1.0">

    <title>Email Verification</title>
</head>

<body style="
    margin:0;
    padding:0;
    background:#f4f6f8;
    font-family:Arial,Helvetica,sans-serif;
">

<table
    width="100%"
    cellpadding="0"
    cellspacing="0"
    style="padding:40px 15px;"
>

<tr>
<td align="center">

<table
    width="600"
    cellpadding="0"
    cellspacing="0"
    style="
        max-width:600px;
        width:100%;
        background:#ffffff;
        border-radius:12px;
        overflow:hidden;
        box-shadow:0 4px 20px rgba(0,0,0,0.08);
    "
>

<!-- Header -->

<tr>
<td style="
    background:#0c4b2f;
    padding:30px;
    text-align:center;
">

<h1 style="
    margin:0;
    color:#ffffff;
    font-size:28px;
">
    Sanatanlok
</h1>

<p style="
    margin:8px 0 0;
    color:#dceee5;
    font-size:14px;
">
    Kalyan Foundation
</p>

</td>
</tr>


<!-- Content -->

<tr>
<td style="padding:40px 35px;">

<h2 style="
    margin:0 0 20px;
    color:#222222;
    font-size:24px;
">
    Verify Your Email
</h2>

<p style="
    color:#555555;
    font-size:16px;
    line-height:1.6;
">
    Hello <strong>${name}</strong>,
</p>

<p style="
    color:#555555;
    font-size:16px;
    line-height:1.6;
">
    We received a request to verify your email address.
    Please use the OTP below to continue.
</p>


<!-- OTP -->

<table
    width="100%"
    cellpadding="0"
    cellspacing="0"
    style="margin:30px 0;"
>

<tr>
<td align="center">

<div style="
    display:inline-block;
    padding:18px 35px;
    background:#fff4e8;
    border:2px dashed #f26c0c;
    border-radius:10px;
">

<span style="
    color:#f26c0c;
    font-size:36px;
    font-weight:bold;
    letter-spacing:8px;
">
    ${otp}
</span>

</div>

</td>
</tr>

</table>


<p style="
    text-align:center;
    color:#777777;
    font-size:14px;
">
    This OTP will expire in
    <strong>${expiresIn}</strong>.
</p>


<p style="
    color:#777777;
    font-size:14px;
    line-height:1.6;
">
    If you did not request this verification code,
    you can safely ignore this email.
</p>

</td>
</tr>


<!-- Footer -->

<tr>
<td style="
    background:#f7f7f7;
    padding:25px;
    text-align:center;
">

<p style="
    margin:0;
    color:#777777;
    font-size:13px;
">
    © ${new Date().getFullYear()}
    Sanatanlok Kalyan Foundation
</p>

<p style="
    margin:8px 0 0;
    color:#999999;
    font-size:12px;
">
    This is an automated email. Please do not reply.
</p>

</td>
</tr>

</table>

</td>
</tr>

</table>

</body>
</html>
`;
};


// ==========================================
// WELCOME EMAIL TEMPLATE
// ==========================================

const welcomeEmailTemplate = ({
    name = "User",
}) => {
    return `
<!DOCTYPE html>
<html>

<head>
    <meta charset="UTF-8">

    <meta
        name="viewport"
        content="width=device-width, initial-scale=1.0"
    >

    <title>Welcome</title>
</head>

<body style="
    margin:0;
    padding:0;
    background:#f4f6f8;
    font-family:Arial,Helvetica,sans-serif;
">

<table
    width="100%"
    cellpadding="0"
    cellspacing="0"
    style="padding:40px 15px;"
>

<tr>
<td align="center">

<table
    width="600"
    cellpadding="0"
    cellspacing="0"
    style="
        max-width:600px;
        width:100%;
        background:#ffffff;
        border-radius:12px;
        overflow:hidden;
        box-shadow:0 4px 20px rgba(0,0,0,0.08);
    "
>

<!-- Header -->

<tr>
<td style="
    background:#0c4b2f;
    padding:35px;
    text-align:center;
">

<h1 style="
    margin:0;
    color:#ffffff;
    font-size:28px;
">
    Welcome to Sanatanlok
</h1>

<p style="
    margin:10px 0 0;
    color:#dceee5;
">
    Kalyan Foundation
</p>

</td>
</tr>


<!-- Content -->

<tr>
<td style="padding:40px 35px;">

<h2 style="
    margin:0 0 20px;
    color:#222222;
">
    Welcome, ${name}! 🙏
</h2>

<p style="
    color:#555555;
    font-size:16px;
    line-height:1.7;
">
    Thank you for creating an account with
    <strong>Sanatanlok Kalyan Foundation</strong>.
</p>

<p style="
    color:#555555;
    font-size:16px;
    line-height:1.7;
">
    We are happy to have you with us. Together,
    we can contribute towards education, healthcare,
    community welfare and the preservation of our
    cultural heritage.
</p>


<div style="
    margin:30px 0;
    padding:22px;
    background:#fff4e8;
    border-left:4px solid #f26c0c;
    border-radius:6px;
">

<p style="
    margin:0;
    color:#555555;
    font-size:15px;
    line-height:1.6;
">
    Your account has been successfully created.
    You can now explore our initiatives and get
    involved with our mission.
</p>

</div>


<p style="
    color:#555555;
    font-size:16px;
">
    Thank you for being a part of our journey.
</p>

<p style="
    color:#222222;
    font-weight:bold;
">
    Sanatanlok Kalyan Foundation
</p>

</td>
</tr>


<!-- Footer -->

<tr>
<td style="
    background:#f7f7f7;
    padding:25px;
    text-align:center;
">

<p style="
    margin:0;
    color:#777777;
    font-size:13px;
">
    © ${new Date().getFullYear()}
    Sanatanlok Kalyan Foundation
</p>

<p style="
    margin:8px 0 0;
    color:#999999;
    font-size:12px;
">
    This is an automated email.
</p>

</td>
</tr>

</table>

</td>
</tr>

</table>

</body>
</html>
`;
};


// ==========================================
// SEND OTP
// ==========================================

const sendOtpEmail = async ({
    to,
    name,
    otp,
    expiresIn = "10 minutes",
}) => {

    const html = otpEmailTemplate({
        name,
        otp,
        expiresIn,
    });

    return await sendMail({
        to,
        subject: "Verify Your Email - Sanatanlok",
        html,

        text: `
Hello ${name || "User"},

Your email verification OTP is: ${otp}

This OTP will expire in ${expiresIn}.

If you did not request this code, please ignore this email.

Sanatanlok Kalyan Foundation
        `,
    });
};


// ==========================================
// SEND WELCOME EMAIL
// ==========================================

const sendWelcomeEmail = async ({
    to,
    name,
}) => {

    const html = welcomeEmailTemplate({
        name,
    });

    return await sendMail({
        to,
        subject: "Welcome to Sanatanlok Kalyan Foundation",
        html,

        text: `
Hello ${name || "User"},

Welcome to Sanatanlok Kalyan Foundation!

Your account has been successfully created.

Thank you for being a part of our journey.

Sanatanlok Kalyan Foundation
        `,
    });
};

// ==========================================
// CONTACT US - ADMIN EMAIL TEMPLATE
// ==========================================

const contactAdminEmailTemplate = ({
    name,
    email,
    phone,
    subject,
    message,
}) => {
    return `
<!DOCTYPE html>
<html>

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <title>New Contact Enquiry</title>
</head>

<body style="
    margin:0;
    padding:0;
    background:#f4f6f8;
    font-family:Arial,Helvetica,sans-serif;
">

<table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 15px;">

<tr>
<td align="center">

<table
    width="600"
    cellpadding="0"
    cellspacing="0"
    style="
        max-width:600px;
        width:100%;
        background:#ffffff;
        border-radius:12px;
        overflow:hidden;
        box-shadow:0 4px 20px rgba(0,0,0,0.08);
    "
>

<!-- Header -->

<tr>
<td style="
    background:#0c4b2f;
    padding:30px;
    text-align:center;
">

<h1 style="
    margin:0;
    color:#ffffff;
    font-size:28px;
">
    New Contact Enquiry
</h1>

<p style="
    margin:8px 0 0;
    color:#dceee5;
    font-size:14px;
">
    Sanatanlok Kalyan Foundation
</p>

</td>
</tr>


<!-- Content -->

<tr>
<td style="padding:35px;">

<h2 style="
    margin:0 0 25px;
    color:#222222;
    font-size:22px;
">
    Contact Details
</h2>


<table width="100%" cellpadding="8" cellspacing="0">

<tr>
<td style="
    width:120px;
    font-weight:bold;
    color:#555555;
">
    Name
</td>

<td style="color:#222222;">
    ${name}
</td>
</tr>


<tr>
<td style="
    font-weight:bold;
    color:#555555;
">
    Email
</td>

<td style="color:#222222;">
    ${email}
</td>
</tr>


<tr>
<td style="
    font-weight:bold;
    color:#555555;
">
    Phone
</td>

<td style="color:#222222;">
    ${phone || "Not provided"}
</td>
</tr>


<tr>
<td style="
    font-weight:bold;
    color:#555555;
">
    Subject
</td>

<td style="color:#222222;">
    ${subject}
</td>
</tr>

</table>


<div style="
    margin-top:30px;
    padding:20px;
    background:#fff4e8;
    border-left:4px solid #f26c0c;
    border-radius:6px;
">

<h3 style="
    margin:0 0 12px;
    color:#222222;
">
    Message
</h3>

<p style="
    margin:0;
    color:#555555;
    font-size:15px;
    line-height:1.7;
    white-space:pre-line;
">
    ${message}
</p>

</div>

</td>
</tr>


<!-- Footer -->

<tr>
<td style="
    background:#f7f7f7;
    padding:25px;
    text-align:center;
">

<p style="
    margin:0;
    color:#777777;
    font-size:13px;
">
    © ${new Date().getFullYear()}
    Sanatanlok Kalyan Foundation
</p>

<p style="
    margin:8px 0 0;
    color:#999999;
    font-size:12px;
">
    This is an automated notification.
</p>

</td>
</tr>

</table>

</td>
</tr>

</table>

</body>
</html>
`;
};


// ==========================================
// CONTACT US - USER CONFIRMATION TEMPLATE
// ==========================================

const contactUserEmailTemplate = ({
    name,
    subject,
    message,
}) => {
    return `
<!DOCTYPE html>
<html>

<head>
    <meta charset="UTF-8">

    <meta
        name="viewport"
        content="width=device-width, initial-scale=1.0"
    >

    <title>Message Received</title>
</head>

<body style="
    margin:0;
    padding:0;
    background:#f4f6f8;
    font-family:Arial,Helvetica,sans-serif;
">

<table
    width="100%"
    cellpadding="0"
    cellspacing="0"
    style="padding:40px 15px;"
>

<tr>
<td align="center">

<table
    width="600"
    cellpadding="0"
    cellspacing="0"
    style="
        max-width:600px;
        width:100%;
        background:#ffffff;
        border-radius:12px;
        overflow:hidden;
        box-shadow:0 4px 20px rgba(0,0,0,0.08);
    "
>

<!-- Header -->

<tr>
<td style="
    background:#0c4b2f;
    padding:35px;
    text-align:center;
">

<h1 style="
    margin:0;
    color:#ffffff;
    font-size:28px;
">
    Sanatanlok
</h1>

<p style="
    margin:10px 0 0;
    color:#dceee5;
">
    Kalyan Foundation
</p>

</td>
</tr>


<!-- Content -->

<tr>
<td style="padding:40px 35px;">

<h2 style="
    margin:0 0 20px;
    color:#222222;
    font-size:24px;
">
    Thank You, ${name}! 🙏
</h2>


<p style="
    color:#555555;
    font-size:16px;
    line-height:1.7;
">
    We have successfully received your message.
</p>


<p style="
    color:#555555;
    font-size:16px;
    line-height:1.7;
">
    Our team will review your enquiry and get back to you
    as soon as possible.
</p>


<div style="
    margin:30px 0;
    padding:22px;
    background:#fff4e8;
    border-left:4px solid #f26c0c;
    border-radius:6px;
">

<p style="
    margin:0 0 10px;
    color:#222222;
    font-weight:bold;
">
    Subject
</p>

<p style="
    margin:0 0 20px;
    color:#555555;
">
    ${subject}
</p>


<p style="
    margin:0 0 10px;
    color:#222222;
    font-weight:bold;
">
    Your Message
</p>

<p style="
    margin:0;
    color:#555555;
    line-height:1.7;
    white-space:pre-line;
">
    ${message}
</p>

</div>


<p style="
    color:#555555;
    font-size:16px;
    line-height:1.7;
">
    Thank you for reaching out to
    <strong>Sanatanlok Kalyan Foundation</strong>.
</p>


<p style="
    color:#222222;
    font-weight:bold;
">
    Sanatanlok Kalyan Foundation
</p>

</td>
</tr>


<!-- Footer -->

<tr>
<td style="
    background:#f7f7f7;
    padding:25px;
    text-align:center;
">

<p style="
    margin:0;
    color:#777777;
    font-size:13px;
">
    © ${new Date().getFullYear()}
    Sanatanlok Kalyan Foundation
</p>

<p style="
    margin:8px 0 0;
    color:#999999;
    font-size:12px;
">
    This is an automated email. Please do not reply.
</p>

</td>
</tr>

</table>

</td>
</tr>

</table>

</body>
</html>
`;
};


// ==========================================
// SEND CONTACT US EMAIL
// ==========================================

const sendContactUsEmail = async ({
    name,
    email,
    phone,
    subject,
    message,
}) => {

    // --------------------------------------
    // Email to ADMIN
    // --------------------------------------

    const adminHtml = contactAdminEmailTemplate({
        name,
        email,
        phone,
        subject,
        message,
    });

    await sendMail({
        to: process.env.ADMIN_EMAIL,
        subject: `New Contact Enquiry: ${subject}`,
        html: adminHtml,

        text: `
New Contact Enquiry

Name: ${name}
Email: ${email}
Phone: ${phone || "Not provided"}
Subject: ${subject}

Message:
${message}
        `,
    });


    // --------------------------------------
    // Confirmation email to USER
    // --------------------------------------

    const userHtml = contactUserEmailTemplate({
        name,
        subject,
        message,
    });

    await sendMail({
        to: email,
        subject: "We Received Your Message - Sanatanlok",
        html: userHtml,

        text: `
Hello ${name},

Thank you for contacting Sanatanlok Kalyan Foundation.

We have successfully received your message.

Subject: ${subject}

Your Message:
${message}

Our team will review your enquiry and get back to you as soon as possible.

Thank you,
Sanatanlok Kalyan Foundation
        `,
    });

    return {
        success: true,
    };
};


const forgotPasswordEmailTemplate = ({
  name = "User",
  resetUrl,
  expiresIn = "15 minutes",
}) => {
  return `
<!DOCTYPE html>
<html>

<head>
  <meta charset="UTF-8">

  <meta
    name="viewport"
    content="width=device-width, initial-scale=1.0"
  >

  <title>Reset Your Password</title>
</head>

<body style="
  margin:0;
  padding:0;
  background:#f4f6f8;
  font-family:Arial,Helvetica,sans-serif;
">

<table
  width="100%"
  cellpadding="0"
  cellspacing="0"
  style="padding:40px 15px;"
>

<tr>
<td align="center">

<table
  width="600"
  cellpadding="0"
  cellspacing="0"
  style="
    max-width:600px;
    width:100%;
    background:#ffffff;
    border-radius:12px;
    overflow:hidden;
    box-shadow:0 4px 20px rgba(0,0,0,0.08);
  "
>

<!-- Header -->

<tr>

<td style="
  background:#0c4b2f;
  padding:30px;
  text-align:center;
">

<h1 style="
  margin:0;
  color:#ffffff;
  font-size:28px;
">
  Sanatanlok
</h1>

<p style="
  margin:8px 0 0;
  color:#dceee5;
  font-size:14px;
">
  Kalyan Foundation
</p>

</td>

</tr>


<!-- Content -->

<tr>

<td style="padding:40px 35px;">

<h2 style="
  margin:0 0 20px;
  color:#222222;
  font-size:24px;
">
  Reset Your Password
</h2>


<p style="
  color:#555555;
  font-size:16px;
  line-height:1.6;
">
  Hello <strong>${name}</strong>,
</p>


<p style="
  color:#555555;
  font-size:16px;
  line-height:1.6;
">

We received a request to reset the password
for your Sanatanlok Kalyan Foundation account.

</p>


<!-- Button -->

<table
  width="100%"
  cellpadding="0"
  cellspacing="0"
  style="margin:30px 0;"
>

<tr>

<td align="center">

<a
  href="${resetUrl}"
  target="_blank"
  style="
    display:inline-block;
    background:#f26c0c;
    color:#ffffff;
    text-decoration:none;
    padding:15px 30px;
    border-radius:8px;
    font-size:16px;
    font-weight:bold;
  "
>
  Reset Password
</a>

</td>

</tr>

</table>


<!-- Expiry -->

<div style="
  margin:25px 0;
  padding:18px;
  background:#fff4e8;
  border-left:4px solid #f26c0c;
  border-radius:6px;
">

<p style="
  margin:0;
  color:#555555;
  font-size:14px;
  line-height:1.6;
">

This password reset link will expire in
<strong>${expiresIn}</strong>.

</p>

</div>


<p style="
  color:#777777;
  font-size:14px;
  line-height:1.6;
">

If you did not request a password reset,
you can safely ignore this email.

</p>


<p style="
  color:#777777;
  font-size:14px;
  line-height:1.6;
">

For your security, never share this link with anyone.

</p>


<p style="
  color:#222222;
  font-weight:bold;
">

Sanatanlok Kalyan Foundation

</p>

</td>

</tr>


<!-- Footer -->

<tr>

<td style="
  background:#f7f7f7;
  padding:25px;
  text-align:center;
">

<p style="
  margin:0;
  color:#777777;
  font-size:13px;
">

© ${new Date().getFullYear()}
Sanatanlok Kalyan Foundation

</p>

<p style="
  margin:8px 0 0;
  color:#999999;
  font-size:12px;
">

This is an automated email.
Please do not reply.

</p>

</td>

</tr>

</table>

</td>
</tr>

</table>

</body>
</html>
`;
};

const sendForgotPasswordEmail = async ({
  to,
  name,
  resetUrl,
  expiresIn = "15 minutes",
}) => {

  const html = forgotPasswordEmailTemplate({
    name,
    resetUrl,
    expiresIn,
  });

  return await sendMail({
    to,

    subject:
      "Reset Your Password - Sanatanlok Kalyan Foundation",

    html,

    text: `
Hello ${name || "User"},

We received a request to reset your password.

Reset your password using the link below:

${resetUrl}

This link will expire in ${expiresIn}.

If you did not request this password reset,
you can safely ignore this email.

Sanatanlok Kalyan Foundation
    `,
  });
};

const donationRequestAdminEmailTemplate = ({
    tnxId,
    name,
    email,
    phone,
    frequency,
    address1,
    address2,
    zip,
    pan,
    isCompanyDonation,
    companyName,
    comment,
    amount,
}) => {
    return `
<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8" />

    <meta
        name="viewport"
        content="width=device-width, initial-scale=1.0"
    />

    <meta
        http-equiv="X-UA-Compatible"
        content="IE=edge"
    />

    <title>New Donation Request</title>
</head>

<body style="
    margin: 0;
    padding: 0;
    width: 100%;
    background-color: #f4f7f5;
    font-family: Arial, Helvetica, sans-serif;
    color: #333333;
">

    <table
        width="100%"
        cellpadding="0"
        cellspacing="0"
        border="0"
        role="presentation"
        style="
            width: 100%;
            background-color: #f4f7f5;
            padding: 30px 15px;
        "
    >

        <tr>
            <td align="center">

                <table
                    width="650"
                    cellpadding="0"
                    cellspacing="0"
                    border="0"
                    role="presentation"
                    style="
                        width: 100%;
                        max-width: 650px;
                        background-color: #ffffff;
                        border-radius: 12px;
                        overflow: hidden;
                        border: 1px solid #e5e7eb;
                    "
                >

                    <!-- HEADER -->

                    <tr>
                        <td
                            align="center"
                            style="
                                background-color: #07552f;
                                padding: 30px 20px;
                            "
                        >

                            <h1 style="
                                margin: 0;
                                color: #ffffff;
                                font-size: 25px;
                                line-height: 34px;
                                font-weight: 700;
                            ">
                                New Donation Request
                            </h1>

                            <p style="
                                margin: 8px 0 0;
                                color: #dca824;
                                font-size: 14px;
                                line-height: 22px;
                                font-weight: 600;
                            ">
                                Sanatanlok Kalyan Foundation
                            </p>

                        </td>
                    </tr>


                    <!-- ACTION REQUIRED -->

                    <tr>
                        <td
                            style="
                                padding: 20px 25px;
                                background-color: #fff8e6;
                                border-bottom: 1px solid #f0e1b8;
                            "
                        >

                            <h3 style="
                                margin: 0 0 8px;
                                color: #07552f;
                                font-size: 16px;
                            ">
                                Action Required
                            </h3>

                            <p style="
                                margin: 0;
                                color: #555555;
                                font-size: 13px;
                                line-height: 21px;
                            ">
                                A new donation request has been submitted
                                through the website. Please contact the donor
                                as soon as possible to assist them with
                                completing the donation process.
                            </p>

                        </td>
                    </tr>


                    <!-- DONATION SUMMARY -->

                    <tr>
                        <td
                            style="
                                padding: 25px 20px;
                                background-color: #fafcfb;
                                border-bottom: 1px solid #eeeeee;
                            "
                        >

                            <table
                                width="100%"
                                cellpadding="0"
                                cellspacing="0"
                                border="0"
                                role="presentation"
                            >

                                <tr>

                                    <!-- AMOUNT -->

                                    <td
                                        width="50%"
                                        align="center"
                                        style="
                                            padding: 10px;
                                            border-right: 1px solid #e5e7eb;
                                        "
                                    >

                                        <p style="
                                            margin: 0;
                                            color: #777777;
                                            font-size: 12px;
                                        ">
                                            Donation Amount
                                        </p>

                                        <h2 style="
                                            margin: 7px 0;
                                            color: #07552f;
                                            font-size: 32px;
                                            line-height: 38px;
                                        ">
                                            ₹${amount}
                                        </h2>

                                        <p style="
                                            margin: 0;
                                            color: #555555;
                                            font-size: 12px;
                                        ">
                                            ${
                                                frequency === "one-time"
                                                    ? "One-Time Donation"
                                                    : "Monthly Donation"
                                            }
                                        </p>

                                    </td>


                                    <!-- TRANSACTION ID -->

                                    <td
                                        width="50%"
                                        align="center"
                                        style="
                                            padding: 10px;
                                        "
                                    >

                                        <p style="
                                            margin: 0;
                                            color: #777777;
                                            font-size: 12px;
                                        ">
                                            Transaction ID
                                        </p>

                                        <div style="
                                            margin-top: 10px;
                                            padding: 12px 10px;
                                            background-color: #eaf5ef;
                                            border: 1px solid #cce5d7;
                                            border-radius: 8px;
                                        ">

                                            <p style="
                                                margin: 0;
                                                color: #07552f;
                                                font-size: 16px;
                                                line-height: 22px;
                                                font-weight: 700;
                                                letter-spacing: 1px;
                                                word-break: break-all;
                                            ">
                                                ${tnxId}
                                            </p>

                                        </div>

                                        <p style="
                                            margin: 7px 0 0;
                                            color: #888888;
                                            font-size: 10px;
                                        ">
                                            Keep this reference for payment
                                            tracking.
                                        </p>

                                    </td>

                                </tr>

                            </table>

                        </td>
                    </tr>


                    <!-- MAIN CONTENT -->

                    <tr>
                        <td style="
                            padding: 30px 25px;
                        ">

                            <!-- DONOR INFORMATION -->

                            <h2 style="
                                margin: 0 0 18px;
                                color: #07552f;
                                font-size: 18px;
                                line-height: 25px;
                            ">
                                Donor Information
                            </h2>


                            <table
                                width="100%"
                                cellpadding="0"
                                cellspacing="0"
                                border="0"
                                role="presentation"
                                style="
                                    border: 1px solid #e5e7eb;
                                "
                            >

                                <!-- TRANSACTION ID -->

                                <tr>

                                    <td style="
                                        width: 35%;
                                        padding: 13px 15px;
                                        background-color: #f8faf9;
                                        border-bottom: 1px solid #eeeeee;
                                        color: #666666;
                                        font-size: 13px;
                                        font-weight: 600;
                                    ">
                                        Transaction ID
                                    </td>

                                    <td style="
                                        padding: 13px 15px;
                                        border-bottom: 1px solid #eeeeee;
                                        color: #07552f;
                                        font-size: 13px;
                                        font-weight: 700;
                                        letter-spacing: 0.5px;
                                    ">
                                        ${tnxId}
                                    </td>

                                </tr>


                                <!-- NAME -->

                                <tr>

                                    <td style="
                                        width: 35%;
                                        padding: 13px 15px;
                                        background-color: #f8faf9;
                                        border-bottom: 1px solid #eeeeee;
                                        color: #666666;
                                        font-size: 13px;
                                        font-weight: 600;
                                    ">
                                        Name
                                    </td>

                                    <td style="
                                        padding: 13px 15px;
                                        border-bottom: 1px solid #eeeeee;
                                        color: #333333;
                                        font-size: 13px;
                                        font-weight: 600;
                                    ">
                                        ${name}
                                    </td>

                                </tr>


                                <!-- EMAIL -->

                                <tr>

                                    <td style="
                                        padding: 13px 15px;
                                        background-color: #f8faf9;
                                        border-bottom: 1px solid #eeeeee;
                                        color: #666666;
                                        font-size: 13px;
                                        font-weight: 600;
                                    ">
                                        Email
                                    </td>

                                    <td style="
                                        padding: 13px 15px;
                                        border-bottom: 1px solid #eeeeee;
                                        color: #333333;
                                        font-size: 13px;
                                    ">
                                        ${email}
                                    </td>

                                </tr>


                                <!-- PHONE -->

                                <tr>

                                    <td style="
                                        padding: 13px 15px;
                                        background-color: #f8faf9;
                                        border-bottom: 1px solid #eeeeee;
                                        color: #666666;
                                        font-size: 13px;
                                        font-weight: 600;
                                    ">
                                        Phone
                                    </td>

                                    <td style="
                                        padding: 13px 15px;
                                        border-bottom: 1px solid #eeeeee;
                                        color: #333333;
                                        font-size: 13px;
                                    ">
                                        ${phone || "Not provided"}
                                    </td>

                                </tr>


                                <!-- DONOR TYPE -->

                                <tr>

                                    <td style="
                                        padding: 13px 15px;
                                        background-color: #f8faf9;
                                        border-bottom: 1px solid #eeeeee;
                                        color: #666666;
                                        font-size: 13px;
                                        font-weight: 600;
                                    ">
                                        Donor Type
                                    </td>

                                    <td style="
                                        padding: 13px 15px;
                                        border-bottom: 1px solid #eeeeee;
                                        color: #333333;
                                        font-size: 13px;
                                    ">
                                        ${
                                            isCompanyDonation
                                                ? "Company Donation"
                                                : "Individual Donation"
                                        }
                                    </td>

                                </tr>


                                <!-- COMPANY -->

                                ${
                                    isCompanyDonation
                                        ? `
                                <tr>

                                    <td style="
                                        padding: 13px 15px;
                                        background-color: #f8faf9;
                                        border-bottom: 1px solid #eeeeee;
                                        color: #666666;
                                        font-size: 13px;
                                        font-weight: 600;
                                    ">
                                        Company Name
                                    </td>

                                    <td style="
                                        padding: 13px 15px;
                                        border-bottom: 1px solid #eeeeee;
                                        color: #333333;
                                        font-size: 13px;
                                    ">
                                        ${companyName || "Not provided"}
                                    </td>

                                </tr>
                                `
                                        : ""
                                }


                                <!-- PAN -->

                                <tr>

                                    <td style="
                                        padding: 13px 15px;
                                        background-color: #f8faf9;
                                        color: #666666;
                                        font-size: 13px;
                                        font-weight: 600;
                                    ">
                                        PAN
                                    </td>

                                    <td style="
                                        padding: 13px 15px;
                                        color: #333333;
                                        font-size: 13px;
                                        font-weight: 600;
                                    ">
                                        ${pan || "Not provided"}
                                    </td>

                                </tr>

                            </table>


                            <!-- ADDRESS -->

                            <h2 style="
                                margin: 30px 0 15px;
                                color: #07552f;
                                font-size: 18px;
                            ">
                                Address Details
                            </h2>

                            <div style="
                                padding: 15px;
                                background-color: #f8faf9;
                                border: 1px solid #e5e7eb;
                                border-radius: 6px;
                                color: #444444;
                                font-size: 13px;
                                line-height: 22px;
                            ">

                                ${address1 || "Not provided"}

                                ${
                                    address2
                                        ? `<br>${address2}`
                                        : ""
                                }

                                ${
                                    zip
                                        ? `<br><strong>PIN Code:</strong> ${zip}`
                                        : ""
                                }

                            </div>


                            <!-- COMMENT -->

                            <h2 style="
                                margin: 30px 0 15px;
                                color: #07552f;
                                font-size: 18px;
                            ">
                                Donor Message
                            </h2>

                            <div style="
                                padding: 15px;
                                background-color: #fffaf0;
                                border-left: 4px solid #dca824;
                                border-radius: 6px;
                                color: #555555;
                                font-size: 13px;
                                line-height: 22px;
                            ">
                                ${comment || "No additional message provided."}
                            </div>


                            <!-- CONTACT DONOR -->

                            <div style="
                                margin-top: 30px;
                                padding: 20px;
                                background-color: #07552f;
                                border-radius: 8px;
                            ">

                                <h3 style="
                                    margin: 0 0 8px;
                                    color: #ffffff;
                                    font-size: 16px;
                                ">
                                    Contact the Donor
                                </h3>

                                <p style="
                                    margin: 0;
                                    color: #e8f3ed;
                                    font-size: 13px;
                                    line-height: 21px;
                                ">
                                    Please contact
                                    <strong style="color: #ffffff;">
                                        ${name}
                                    </strong>
                                    as soon as possible using the contact
                                    details provided above to complete the
                                    donation process.

                                </p>

                            </div>

                        </td>
                    </tr>


                    <!-- FOOTER -->

                    <tr>

                        <td
                            align="center"
                            style="
                                padding: 22px 20px;
                                background-color: #f8faf9;
                                border-top: 1px solid #eeeeee;
                            "
                        >

                            <p style="
                                margin: 0;
                                color: #07552f;
                                font-size: 14px;
                                font-weight: 700;
                            ">
                                Sanatanlok Kalyan Foundation
                            </p>

                            <p style="
                                margin: 7px 0 0;
                                color: #888888;
                                font-size: 11px;
                                line-height: 18px;
                            ">
                                Donation Reference:
                                <strong>
                                    ${tnxId}
                                </strong>
                            </p>

                            <p style="
                                margin: 5px 0 0;
                                color: #888888;
                                font-size: 11px;
                                line-height: 18px;
                            ">
                                New donation request received from the
                                foundation website.
                            </p>

                        </td>

                    </tr>

                </table>

            </td>
        </tr>

    </table>

</body>

</html>
    `;
};


const sendDonationRequestEmail = async ({
    tnxId,
    name,
    email,
    phone,
    frequency,
    address1,
    address2,
    zip,
    pan,
    isCompanyDonation,
    companyName,
    comment,
    amount,
}) => {

    const adminHtml = donationRequestAdminEmailTemplate({
        tnxId,
        name,
        email,
        phone,
        frequency,
        address1,
        address2,
        zip,
        pan,
        isCompanyDonation,
        companyName,
        comment,
        amount,
    });

    await sendMail({
        to: process.env.ADMIN_EMAIL,
        subject: `New Donation Request: ₹${amount}`,
        html: adminHtml,
    });

    return {
        success: true,
    };
};


// ==========================================
// SEND MEMBERSHIP CARD EMAIL
// ==========================================

const sendMembershipCardEmail = async ({
    email,
    name,
    memberId,
    membershipType,
    generatedCard,
}) => {
    try {
        // ==========================================
        // VALIDATION
        // ==========================================

        if (!email) {
            throw new Error("Member email is required.");
        }

        if (!generatedCard?.buffer) {
            throw new Error("Membership card buffer is required.");
        }

        const memberName = name || "Valued Member";
        const idString = memberId || "N/A";
        const typeString = membershipType || "Volunteer";
        const fileName = generatedCard.fileName || `membership-card-${idString}.jpg`;
        const contentType = generatedCard.contentType || "image/jpeg";

        // ==========================================
        // ENHANCED EMAIL HTML
        // ==========================================

        const html = `
            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8" />
                <meta name="viewport" content="width=device-width, initial-scale=1.0" />
                <meta http-equiv="X-UA-Compatible" content="IE=edge" />
                <title>Membership Card</title>
                <style type="text/css">
                    body, table, td, a { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
                    table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
                    img { -ms-interpolation-mode: bicubic; border: 0; outline: none; text-decoration: none; }
                    body { height: 100% !important; margin: 0 !important; padding: 0 !important; width: 100% !important; background-color: #f1f5f9; }
                </style>
            </head>

            <body style="margin: 0; padding: 0; background-color: #f1f5f9; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">

                <!-- OUTER CONTAINER -->
                <table border="0" cellpadding="0" cellspacing="0" width="100%" style="table-layout: fixed;">
                    <tr>
                        <td align="center" style="padding: 40px 15px; background-color: #f1f5f9;">
                            
                            <!-- MAIN WRAPPER CARD -->
                            <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 600px; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.05); border: 1px solid #e2e8f0;">
                                
                                <!-- HEADER BADGE -->
                                <tr>
                                    <td align="center" style="background-color: #0f172a; padding: 32px 24px; border-bottom: 3px solid #10b981;">
                                        <p style="margin: 0 0 6px 0; color: #10b981; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 2px;">
                                            Official Digital Credential
                                        </p>
                                        <h1 style="margin: 0; color: #ffffff; font-size: 22px; font-weight: 800; tracking-tight: -0.02em;">
                                            Sanatanlok Kalyan Foundation
                                        </h1>
                                    </td>
                                </tr>

                                <!-- MAIN CONTENT -->
                                <tr>
                                    <td style="padding: 32px 28px;">
                                        
                                        <!-- GREETING -->
                                        <h2 style="margin: 0 0 12px 0; color: #0f172a; font-size: 20px; font-weight: 700;">
                                            Welcome, ${memberName}!
                                        </h2>
                                        
                                        <p style="margin: 0 0 24px 0; color: #475569; font-size: 14px; line-height: 1.6;">
                                            Congratulations and welcome to the <strong>Sanatanlok Kalyan Foundation</strong> family. Your official membership registration has been completed and verified.
                                        </p>

                                        <!-- MEMBER DETAILS TABLE -->
                                        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; margin-bottom: 24px;">
                                            <tr>
                                                <td style="padding: 16px 20px; border-bottom: 1px solid #e2e8f0;">
                                                    <table border="0" cellpadding="0" cellspacing="0" width="100%">
                                                        <tr>
                                                            <td style="color: #64748b; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">Member ID</td>
                                                            <td align="right" style="color: #0f172a; font-size: 14px; font-weight: 700; font-family: monospace;">${idString}</td>
                                                        </tr>
                                                    </table>
                                                </td>
                                            </tr>
                                            <tr>
                                                <td style="padding: 16px 20px; border-bottom: 1px solid #e2e8f0;">
                                                    <table border="0" cellpadding="0" cellspacing="0" width="100%">
                                                        <tr>
                                                            <td style="color: #64748b; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">Membership Type</td>
                                                            <td align="right" style="color: #0f172a; font-size: 14px; font-weight: 600;">${typeString}</td>
                                                        </tr>
                                                    </table>
                                                </td>
                                            </tr>
                                            <tr>
                                                <td style="padding: 16px 20px;">
                                                    <table border="0" cellpadding="0" cellspacing="0" width="100%">
                                                        <tr>
                                                            <td style="color: #64748b; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">Status</td>
                                                            <td align="right">
                                                                <span style="background-color: #d1fae5; color: #047857; font-size: 11px; font-weight: 700; padding: 4px 10px; border-radius: 20px; text-transform: uppercase; letter-spacing: 0.5px;">
                                                                    ● Active
                                                                </span>
                                                            </td>
                                                        </tr>
                                                    </table>
                                                </td>
                                            </tr>
                                        </table>

                                        <!-- EMBEDDED CARD PREVIEW -->
                                        <div style="text-align: center; margin-bottom: 24px;">
                                            <p style="margin: 0 0 12px 0; color: #0f172a; font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px;">
                                                Your Digital Membership Card
                                            </p>
                                            <div style="border-radius: 12px; overflow: hidden; border: 1px solid #cbd5e1; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
                                                <img src="cid:membership-card" alt="Membership Card Preview" style="width: 100%; max-width: 100%; height: auto; display: block;" />
                                            </div>
                                        </div>

                                        <!-- ATTACHMENT NOTICE BOX -->
                                        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #eff6ff; border: 1px solid #bfdbfe; border-radius: 10px; padding: 14px 16px; margin-bottom: 8px;">
                                            <tr>
                                                <td style="color: #1e40af; font-size: 13px; line-height: 1.5; text-align: center;">
                                                    📎 <strong>Note:</strong> A high-resolution copy of your membership card is also attached directly to this email for offline saving and printing.
                                                </td>
                                            </tr>
                                        </table>

                                    </td>
                                </tr>

                                <!-- FOOTER -->
                                <tr>
                                    <td align="center" style="background-color: #f8fafc; padding: 24px; border-top: 1px solid #e2e8f0;">
                                        <p style="margin: 0 0 6px 0; color: #64748b; font-size: 12px; font-weight: 600; letter-spacing: 1px; text-transform: uppercase;">
                                            Seva • Sanskar • Samaj • Kalyan
                                        </p>
                                        <p style="margin: 0; font-size: 12px;">
                                            <a href="https://sanatanlokkalyanfoundation.org" target="_blank" style="color: #0f172a; font-weight: 700; text-decoration: none;">
                                                sanatanlokkalyanfoundation.org
                                            </a>
                                        </p>
                                    </td>
                                </tr>

                            </table>

                        </td>
                    </tr>
                </table>

            </body>
            </html>
        `;

        // ==========================================
        // SEND EMAIL
        // ==========================================

        await sendMail({
            to: email,
            subject: "Your Official Sanatanlok Kalyan Foundation Membership Card",
            html,
            attachments: [
                {
                    filename: fileName,
                    content: generatedCard.buffer,
                    contentType: contentType,
                    cid: "membership-card", // Embeds image directly into <img src="cid:membership-card" />
                },
            ],
        });

        return {
            success: true,
        };

    } catch (error) {
        console.error(
            "❌ Membership card email error:",
            error.message
        );

        throw error;
    }
};



// ==========================================
// EXPORT
// ==========================================

export { 
    sendMail, 
    sendOtpEmail, 
    sendWelcomeEmail, 
    verifyMailConnection,
    sendContactUsEmail,
    sendForgotPasswordEmail,
    sendDonationRequestEmail,
    sendMembershipCardEmail
};