const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
    },

    password: {
      type: String,
      required: true,
    },

    role: {
      type: String,
      enum: ["student", "admin"],
      default: "student",
    },

    // Block or unblock a user
    isBlocked: {
      type: Boolean,
      default: false,
    },

    // Skills that the student wants to learn
    skillsToLearn: {
      type: [String],
      default: [],
    },

    // Skills that the student can teach
    skillsToTeach: {
      type: [String],
      default: [],
    },

    resetCode: {
      type: String,
      default: null,
    },

    resetCodeExpiry: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("User", userSchema);