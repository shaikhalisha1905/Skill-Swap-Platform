const express = require("express");
const User = require("../models/User");

const router = express.Router();


// ==========================================
// GET USER PROFILE
// ==========================================
router.get("/:userId", async (req, res) => {
  try {
    const user = await User.findById(req.params.userId).select(
      "-password -resetCode -resetCodeExpiry"
    );

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    res.json(user);

  } catch (error) {
    console.error("Get profile error:", error);

    res.status(500).json({
      message: "Server error.",
    });
  }
});


// ==========================================
// UPDATE LEARNING & TEACHING SKILLS
// ==========================================
router.put("/:userId/preferences", async (req, res) => {
  try {
    const {
      skillsToLearn,
      skillsToTeach,
    } = req.body;

    const user = await User.findById(req.params.userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    user.skillsToLearn = Array.isArray(skillsToLearn)
      ? skillsToLearn
      : [];

    user.skillsToTeach = Array.isArray(skillsToTeach)
      ? skillsToTeach
      : [];

    await user.save();

    res.json({
      message: "Learning and teaching skills updated successfully.",
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        skillsToLearn: user.skillsToLearn,
        skillsToTeach: user.skillsToTeach,
      },
    });

  } catch (error) {
    console.error("Update preferences error:", error);

    res.status(500).json({
      message: "Server error.",
    });
  }
});


module.exports = router;