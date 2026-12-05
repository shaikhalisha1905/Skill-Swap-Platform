
const mongoose = require("mongoose");

const exchangeRequestSchema = new mongoose.Schema(
  {
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    requestedSkill: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Skill",
      required: true,
    },

    offeredSkill: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Skill",
      default: null,
    },

    requestType: {
      type: String,
      enum: ["Learn", "Notes", "Exchange"],
      required: true,
    },

    status: {
      type: String,
      enum: ["Pending", "Accepted", "Rejected"],
      default: "Pending",
    },

    learningPlan: {
      type: String,
      default: "",
    },

    meetingDate: {
      type: Date,
      default: null,
    },

    meetingTime: {
      type: String,
      default: "",
    },

    meetingMode: {
      type: String,
      enum: ["Online", "In person"],
      default: "Online",
    },

    // Online meeting platform
    meetingPlatform: {
      type: String,
      enum: ["", "Google Meet", "Zoom", "Microsoft Teams"],
      default: "",
    },

    // Online meeting URL
    meetingLink: {
      type: String,
      default: "",
    },

    // In-person meeting location
    meetingLocation: {
      type: String,
      default: "",
    },

    // Optional contact information
    contactDetails: {
      type: String,
      default: "",
      maxlength: 200,
    },

    exchangeStatus: {
      type: String,
      enum: ["Not Started", "In Progress", "Completed"],
      default: "Not Started",
    },

    completionConfirmations: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model(
  "ExchangeRequest",
  exchangeRequestSchema
);
