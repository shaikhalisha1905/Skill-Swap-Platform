const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const nodemailer = require("nodemailer");

const router = express.Router();


// ===============================
// EMAIL SETUP
// ===============================

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});


// ===============================
// REGISTER
// ===============================

router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        message: "Email already registered",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({
      name,
      email,
      password: hashedPassword,
    });

    await user.save();

    res.status(201).json({
      message: "Registration successful",
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
    });
  }
});


// ===============================
// LOGIN
// ===============================

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({
        message: "Invalid email or password",
      });
    }

    // Check whether the account is blocked
if (user.isBlocked) {
  return res.status(403).json({
    message: "Your account has been blocked by the admin. Please contact the administrator.",
  });
}
    const passwordMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatch) {
      return res.status(400).json({
        message: "Invalid email or password",
      });
    }

    res.json({
      message: "Login successful",
      user: {
         _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
      },
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
    });
  }
});


// ===============================
// FORGOT PASSWORD
// SEND CODE TO EMAIL
// ===============================

router.post("/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        message: "No account found with this email",
      });
    }


    // Generate 6 digit reset code

    const resetCode = Math.floor(
      100000 + Math.random() * 900000
    ).toString();


    // Code will expire after 10 minutes

    user.resetCode = resetCode;
    user.resetCodeExpiry = new Date(
      Date.now() + 10 * 60 * 1000
    );

    await user.save();


    // Send email

    await transporter.sendMail({
      from: `"SkillSwap" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "SkillSwap - Password Reset Code",
  
html: `
  <div style="
    font-family: Arial, Helvetica, sans-serif;
    max-width: 520px;
    margin: 20px auto;
    background-color: #ffffff;
    border: 1px solid #e5e7eb;
    border-radius: 14px;
    overflow: hidden;
    color: #1f2937;
  ">

    <!-- Header -->
    <div style="
      background-color: #172554;
      padding: 28px 20px;
      text-align: center;
    ">
      <h1 style="
        margin: 0;
        color: #ffffff;
        font-size: 30px;
        letter-spacing: 0.5px;
      ">
        Skill<span style="color: #60a5fa;">Swap</span>
      </h1>

      <p style="
        margin: 10px 0 0;
        color: #dbeafe;
        font-size: 14px;
      ">
        Learn. Share. Grow.
      </p>
    </div>

    <!-- Email Body -->
    <div style="padding: 30px 25px;">

      <h2 style="
        margin-top: 0;
        color: #172554;
        font-size: 23px;
      ">
        Reset Your Password
      </h2>

      <p style="font-size: 15px; line-height: 1.7;">
        Hello ${user.name},
      </p>

      <p style="font-size: 15px; line-height: 1.7;">
        We received a request to reset the password
        for your SkillSwap account.
      </p>

      <p style="
        font-size: 14px;
        color: #4b5563;
        text-align: center;
        margin-top: 28px;
      ">
        YOUR PASSWORD RESET CODE
      </p>

      <!-- OTP -->
      <div style="
        background-color: #eff6ff;
        border: 1px dashed #93c5fd;
        border-radius: 10px;
        padding: 20px 10px;
        text-align: center;
        margin: 15px 0 22px;
      ">
        <h1 style="
          margin: 0;
          color: #1d4ed8;
          font-size: 34px;
          letter-spacing: 8px;
        ">
          ${resetCode}
        </h1>
      </div>

      <p style="
        text-align: center;
        font-size: 14px;
        color: #374151;
        line-height: 1.6;
      ">
        This code is valid for
        <strong>10 minutes</strong>.
      </p>

      <div style="
        margin-top: 25px;
        padding: 14px;
        background-color: #fff7ed;
        border-radius: 8px;
        color: #9a3412;
        font-size: 13px;
        line-height: 1.6;
      ">
        <strong>Security Notice</strong><br>
        If you did not request a password reset,
        please ignore this email. Never share this
        code with anyone.
      </div>

      <p style="
        font-size: 14px;
        line-height: 1.7;
        margin-top: 25px;
      ">
        Regards,<br>
        <strong>SkillSwap Team</strong>
      </p>

    </div>

    <!-- Footer -->
    <div style="
      background-color: #f8fafc;
      border-top: 1px solid #e5e7eb;
      padding: 18px;
      text-align: center;
    ">
      <p style="
        margin: 0;
        font-size: 12px;
        color: #64748b;
      ">
        © ${new Date().getFullYear()} SkillSwap.
        All rights reserved.
      </p>

      <p style="
        margin: 8px 0 0;
        font-size: 12px;
        color: #64748b;
      ">
        Connecting learners. Sharing knowledge.
      </p>
    </div>

  </div>
`,
    });


    res.json({
      message: "Reset code sent to your email",
    });

  } catch (error) {

    console.error("Forgot password error:", error);

    res.status(500).json({
      message: "Unable to send reset code",
    });
  }
});


// ===============================
// RESET PASSWORD
// VERIFY CODE + CHANGE PASSWORD
// ===============================

router.post("/reset-password", async (req, res) => {

  try {

    const {
      email,
      resetCode,
      newPassword,
    } = req.body;


    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }


    // Check reset code

    if (user.resetCode !== resetCode) {

      return res.status(400).json({
        message: "Invalid reset code",
      });

    }


    // Check code expiry

    if (
      !user.resetCodeExpiry ||
      new Date() > user.resetCodeExpiry
    ) {

      return res.status(400).json({
        message: "Reset code has expired",
      });

    }


    // Hash new password

    const hashedPassword = await bcrypt.hash(
      newPassword,
      10
    );


    user.password = hashedPassword;


    // Remove reset code after successful reset

    user.resetCode = null;
    user.resetCodeExpiry = null;


    await user.save();


    res.json({
      message: "Password reset successfully",
    });

  } catch (error) {

    console.error("Reset password error:", error);

    res.status(500).json({
      message: "Unable to reset password",
    });

  }

});


module.exports = router;
