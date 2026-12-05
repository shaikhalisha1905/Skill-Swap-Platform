
const express = require("express");
const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");

const ExchangeRequest = require("../models/ExchangeRequest");
const Skill = require("../models/Skill");

const router = express.Router();

const uploadsDirectory = path.resolve(__dirname, "..", "uploads");

router.get("/:requestId", async (req, res) => {
  try {
    const { requestId } = req.params;
    const { userId } = req.query;

    if (
      !mongoose.Types.ObjectId.isValid(requestId) ||
      !mongoose.Types.ObjectId.isValid(userId)
    ) {
      return res.status(400).json({
        message: "Invalid request or user ID.",
      });
    }

    const request = await ExchangeRequest.findById(requestId);

    if (!request) {
      return res.status(404).json({
        message: "Request not found.",
      });
    }

    if (request.requestType !== "Notes") {
      return res.status(403).json({
        message: "This request is not a Notes request.",
      });
    }

    if (request.status !== "Accepted") {
      return res.status(403).json({
        message: "Document is available only after the Notes request is accepted.",
      });
    }

    if (request.sender.toString() !== userId.toString()) {
      return res.status(403).json({
        message: "You are not authorized to download these notes.",
      });
    }

    const skill = await Skill.findById(request.requestedSkill);

    if (!skill || !skill.document) {
      return res.status(404).json({
        message: "No document is available for this skill.",
      });
    }

    const filename = path.basename(skill.document);
    const filePath = path.resolve(uploadsDirectory, filename);

    if (
      !filePath.startsWith(uploadsDirectory + path.sep) ||
      !fs.existsSync(filePath) ||
      !fs.statSync(filePath).isFile()
    ) {
      return res.status(404).json({
        message: "Document file not found.",
      });
    }

    return res.download(filePath, filename, (error) => {
      if (error && !res.headersSent) {
        console.error("Notes download error:", error);
        res.status(500).json({
          message: "Unable to download the document.",
        });
      }
    });
  } catch (error) {
    console.error("Notes document route error:", error);

    if (!res.headersSent) {
      res.status(500).json({
        message: "Server error while accessing the document.",
      });
    }
  }
});

module.exports = router;
