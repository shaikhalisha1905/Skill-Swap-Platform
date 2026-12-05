
const express = require("express");
const nodemailer = require("nodemailer");

const router = express.Router();

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Escape user input before placing it inside HTML email
const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (char) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[char];
  });

router.post("/send", async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof subject !== "string" ||
      typeof message !== "string" ||
      !name.trim() ||
      !email.trim() ||
      !subject.trim() ||
      !message.trim()
    ) {
      return res.status(400).json({
        message: "Please fill in all fields.",
      });
    }

    if (
      name.length > 100 ||
      email.length > 254 ||
      subject.length > 150 ||
      message.length > 3000
    ) {
      return res.status(400).json({
        message: "One or more fields exceed the allowed length.",
      });
    }

    const safeName = escapeHtml(name.trim());
    const safeEmail = escapeHtml(email.trim());
    const safeSubject = escapeHtml(subject.trim());
    const safeMessage = escapeHtml(message.trim());

    await transporter.sendMail({
      from: `"SkillSwap Contact" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_USER,
      replyTo: email.trim(),
      subject: `SkillSwap Contact: ${subject.trim()}`,

      text: `
New message received through SkillSwap Contact Us.

Name: ${name.trim()}
Email: ${email.trim()}
Subject: ${subject.trim()}

Message:
${message.trim()}
      `,

      html: `
        <div style="
          font-family: Arial, Helvetica, sans-serif;
          max-width: 600px;
          margin: 20px auto;
          border: 1px solid #e5e7eb;
          border-radius: 14px;
          overflow: hidden;
          color: #1f2937;
        ">

          <div style="
            background: #172554;
            padding: 25px;
            text-align: center;
          ">
            <h1 style="
              color: #ffffff;
              margin: 0;
              font-size: 28px;
            ">
              Skill<span style="color: #60a5fa;">Swap</span>
            </h1>

            <p style="color: #dbeafe; margin-bottom: 0;">
              New Contact Form Message
            </p>
          </div>

          <div style="padding: 25px;">

            <h2 style="color: #172554; margin-top: 0;">
              You have received a new message!
            </h2>

            <p style="color: #64748b; line-height: 1.6;">
              Someone has contacted SkillSwap through
              the website contact form.
            </p>

            <div style="
              background: #f8fafc;
              border-radius: 10px;
              padding: 18px;
              margin: 20px 0;
            ">
              <p><strong>Name:</strong> ${safeName}</p>
              <p><strong>Email:</strong> ${safeEmail}</p>
              <p><strong>Subject:</strong> ${safeSubject}</p>
            </div>

            <h3 style="color: #172554;">Message</h3>

            <div style="
              background: #eff6ff;
              border-left: 4px solid #5544d9;
              padding: 18px;
              border-radius: 6px;
              line-height: 1.8;
              white-space: pre-wrap;
              overflow-wrap: anywhere;
            ">${safeMessage}</div>

            <p style="margin-top: 25px; line-height: 1.7;">
              You can reply directly to this email to
              respond to the sender.
            </p>

          </div>

          <div style="
            background: #f8fafc;
            border-top: 1px solid #e5e7eb;
            padding: 16px;
            text-align: center;
            color: #64748b;
            font-size: 12px;
          ">
            SkillSwap — Learn. Share. Grow.
          </div>

        </div>
      `,
    });

    res.status(200).json({
      message: "Your message has been sent successfully.",
    });
  } catch (error) {
    console.error("Contact email error:", error);

    res.status(500).json({
      message: "Failed to send message.",
    });
  }
});

module.exports = router;
