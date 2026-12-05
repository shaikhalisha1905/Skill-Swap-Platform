
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const authRoutes = require("./routes/authRoutes");
const skillRoutes = require("./routes/skillRoutes");
const contactRoutes = require("./routes/contactRoutes");
const exchangeRoutes = require("./routes/exchangeRoutes");
const profileRoutes = require("./routes/profileRoutes");
const notesDocumentRoutes = require("./routes/notesDocumentRoutes");

const app = express();

app.use(cors());
app.use(express.json());

// Uploaded files are no longer served publicly from /uploads.

app.use("/api/auth", authRoutes);
app.use("/api/skills", skillRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/exchange", exchangeRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/notes-document", notesDocumentRoutes);
app.use("/api/admin", require("./routes/adminDashboardRoutes"));

app.get("/", (req, res) => {
  res.send("Skill-Swap Backend is running");
});

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected successfully");

    app.listen(5000, () => {
      console.log("Server running on http://localhost:5000");
    });
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error);
  });
