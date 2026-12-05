
const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const router = express.Router();

const Skill = require("../models/Skill");
const User = require("../models/User");

// ===============================
// UPLOAD FOLDER
// ===============================

const uploadDir = path.join(__dirname, "../uploads");

fs.mkdirSync(uploadDir, { recursive: true });

// ===============================
// MULTER STORAGE
// ===============================

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },

  filename: function (req, file, cb) {
    const uniqueName =
      Date.now() + "-" + file.originalname;

    cb(null, uniqueName);
  },
});

// ===============================
// MULTER CONFIGURATION
// ===============================

const upload = multer({
  storage: storage,

  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB
  },

  fileFilter: function (req, file, cb) {
    const allowedTypes = [
      ".pdf",
      ".doc",
      ".docx",
      ".jpg",
      ".jpeg",
      ".png",
    ];

    const extension = path
      .extname(file.originalname)
      .toLowerCase();

    if (allowedTypes.includes(extension)) {
      cb(null, true);
    } else {
      cb(
        new Error(
          "Unsupported file format. Please upload PDF, DOC, DOCX, JPG, JPEG or PNG only."
        )
      );
    }
  },
});

// ===============================
// HANDLE FILE UPLOAD ERRORS
// ===============================

const handleSkillUpload = (req, res, next) => {
  upload.single("document")(req, res, (error) => {
    if (error) {
      if (error instanceof multer.MulterError) {
        if (error.code === "LIMIT_FILE_SIZE") {
          return res.status(400).json({
            message: "File size must not exceed 10 MB.",
          });
        }

        return res.status(400).json({
          message: "File upload failed. Please try again.",
        });
      }

      return res.status(400).json({
        message: error.message,
      });
    }

    next();
  });
};

// ===============================
// ADD SKILL
// ===============================

router.post(
  "/add",
  handleSkillUpload,
  async (req, res) => {
    try {
      const {
        userId,
        skill,
        category,
        description,
        additionalInfo,
      } = req.body;

      if (
        !userId ||
        !skill ||
        !category ||
        !description
      ) {
        return res.status(400).json({
          message: "All required fields must be filled",
        });
      }

      let document = "";

      if (req.file) {
        document = req.file.filename;
      }

      const newSkill = new Skill({
        userId,
        skill,
        category,
        description,
        additionalInfo: additionalInfo || "",
        document,
        status: "Pending",
      });

      await newSkill.save();

      res.status(201).json({
        message:
          "Skill added successfully. Waiting for admin approval.",
        skill: newSkill,
      });

    } catch (error) {
      console.error(error);

      res.status(500).json({
        message: "Server error",
      });
    }
  }
);

// ===============================
// GET MY SKILLS
// ===============================

router.get("/my-skills/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    const skills = await Skill.find({
      userId: userId,
    }).sort({ createdAt: -1 });

    res.json(skills);

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
    });
  }
});

// ===============================
// DELETE SKILL
// ===============================

router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const deletedSkill =
      await Skill.findByIdAndDelete(id);

    if (!deletedSkill) {
      return res.status(404).json({
        message: "Skill not found",
      });
    }

    res.json({
      message: "Skill deleted successfully",
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
    });
  }
});

// ===============================
// ADMIN - GET PENDING SKILLS
// ===============================

router.get("/admin/pending/:adminId", async (req, res) => {
  try {
    const { adminId } = req.params;

    const admin = await User.findById(adminId);

    if (!admin || admin.role !== "admin") {
      return res.status(403).json({
        message: "Admin access required",
      });
    }

    const skills = await Skill.find({
      status: "Pending",
    })
      .populate("userId", "name email")
      .sort({ createdAt: -1 });

    res.json(skills);

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
    });
  }
});

// ===============================
// ADMIN - APPROVE SKILL
// ===============================

router.put(
  "/admin/approve/:skillId/:adminId",
  async (req, res) => {
    try {
      const { skillId, adminId } = req.params;

      const admin = await User.findById(adminId);

      if (!admin || admin.role !== "admin") {
        return res.status(403).json({
          message: "Admin access required",
        });
      }

      const skill = await Skill.findById(skillId);

      if (!skill) {
        return res.status(404).json({
          message: "Skill not found",
        });
      }

      skill.status = "Approved";

      await skill.save();

      res.json({
        message: "Skill approved successfully",
      });

    } catch (error) {
      console.error(error);

      res.status(500).json({
        message: "Server error",
      });
    }
  }
);

// ===============================
// ADMIN - REJECT SKILL
// ===============================

router.put(
  "/admin/reject/:skillId/:adminId",
  async (req, res) => {
    try {
      const { skillId, adminId } = req.params;

      const admin = await User.findById(adminId);

      if (!admin || admin.role !== "admin") {
        return res.status(403).json({
          message: "Admin access required",
        });
      }

      const skill = await Skill.findById(skillId);

      if (!skill) {
        return res.status(404).json({
          message: "Skill not found",
        });
      }

      skill.status = "Rejected";

      await skill.save();

      res.json({
        message: "Skill rejected successfully",
      });

    } catch (error) {
      console.error(error);

      res.status(500).json({
        message: "Server error",
      });
    }
  }
);

// ===============================
// GET APPROVED SKILLS
// ===============================

router.get("/approved", async (req, res) => {
  try {
    const skills = await Skill.find({
      status: "Approved",
    })
      .populate(
        "userId",
        "name email skillsToLearn skillsToTeach"
      )
      .sort({ createdAt: -1 });

    res.json(skills);

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
    });
  }
});

// ===============================
// UPDATE SKILL
// ===============================

router.put(
  "/update/:id",
  handleSkillUpload,
  async (req, res) => {
    try {
      const { id } = req.params;

      const {
        skill,
        category,
        description,
        additionalInfo,
      } = req.body;

      if (
        !skill ||
        !category ||
        !description
      ) {
        return res.status(400).json({
          message: "All required fields must be filled",
        });
      }

      const existingSkill =
        await Skill.findById(id);

      if (!existingSkill) {
        return res.status(404).json({
          message: "Skill not found",
        });
      }

      existingSkill.skill = skill;
      existingSkill.category = category;
      existingSkill.description = description;
      existingSkill.additionalInfo =
        additionalInfo || "";

      if (req.file) {
        existingSkill.document =
          req.file.filename;
      }

      existingSkill.status = "Pending";

      await existingSkill.save();

      res.json({
        message:
          "Skill updated successfully! Waiting for admin approval.",
        skill: existingSkill,
      });

    } catch (error) {
      console.error(error);

      res.status(500).json({
        message: "Server error",
      });
    }
  }
);

module.exports = router;
