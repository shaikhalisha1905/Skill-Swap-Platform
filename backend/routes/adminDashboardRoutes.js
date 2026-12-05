
const express = require("express");
const router = express.Router();

const User = require("../models/User");
const Skill = require("../models/Skill");
const ExchangeRequest = require("../models/ExchangeRequest");

// ADMIN DASHBOARD STATISTICS
router.get("/dashboard/:adminId", async (req, res) => {
  try {
    const admin = await User.findById(req.params.adminId);

    if (!admin || admin.role !== "admin") {
      return res.status(403).json({
        message: "Access denied. Admin only.",
      });
    }

    // STUDENTS
    const totalStudents = await User.countDocuments({
      role: "student",
    });

    // SKILL STATISTICS
    const [
      totalSkills,
      pendingSkills,
      approvedSkills,
      rejectedSkills,
    ] = await Promise.all([
      Skill.countDocuments(),
      Skill.countDocuments({ status: "Pending" }),
      Skill.countDocuments({ status: "Approved" }),
      Skill.countDocuments({ status: "Rejected" }),
    ]);

    // ALL REQUESTS
    const [
      totalRequests,
      pendingRequests,
      acceptedRequests,
      rejectedRequests,
      learnRequests,
      notesRequests,
      exchangeRequests,
      acceptedExchangeRequests,
    ] = await Promise.all([
      ExchangeRequest.countDocuments(),
      ExchangeRequest.countDocuments({ status: "Pending" }),
      ExchangeRequest.countDocuments({ status: "Accepted" }),
      ExchangeRequest.countDocuments({ status: "Rejected" }),
      ExchangeRequest.countDocuments({ requestType: "Learn" }),
      ExchangeRequest.countDocuments({ requestType: "Notes" }),
      ExchangeRequest.countDocuments({ requestType: "Exchange" }),
      ExchangeRequest.countDocuments({
        requestType: "Exchange",
        status: "Accepted",
      }),
    ]);

    // STUDENT DETAILS
    const students = await User.find({ role: "student" })
      .select(
        "name email createdAt isBlocked skillsToTeach skillsToLearn"
      )
      .sort({ createdAt: -1 })
      .lean();

    const studentIds = students.map((student) => student._id);

    const studentSkills = await Skill.find({
      userId: { $in: studentIds },
    })
      .select("userId skill status")
      .lean();

    const studentsWithSkills = students.map((student) => ({
      ...student,

      skills: studentSkills
        .filter(
          (skill) =>
            skill.userId.toString() === student._id.toString()
        )
        .map((skill) => ({
          name: skill.skill,
          status: skill.status,
        })),
    }));

    // =====================================
    // SKILL MANAGEMENT
    // =====================================

    // FETCH ALL SKILLS
    const allSkills = await Skill.find()
      .sort({ createdAt: -1 })
      .lean();

    // FETCH STUDENTS AND THEIR LEARNING PREFERENCES
    const learningStudents = await User.find({
      role: "student",
    })
      .select("skillsToLearn")
      .lean();

    // NORMALIZE SKILL NAMES
    const normalizeSkill = (name) =>
      (name || "").trim().toLowerCase();

    // COUNT UNIQUE STUDENTS TEACHING EACH APPROVED SKILL
    const teachingMap = new Map();

    const approvedSkillRecords = await Skill.find({
      status: "Approved",
    })
      .select("userId skill")
      .lean();

    approvedSkillRecords.forEach((skill) => {
      const key = normalizeSkill(skill.skill);

      if (!key || !skill.userId) return;

      if (!teachingMap.has(key)) {
        teachingMap.set(key, new Set());
      }

      teachingMap.get(key).add(skill.userId.toString());
    });

    // COUNT UNIQUE STUDENTS WANTING TO LEARN EACH SKILL
    const learningMap = new Map();

    learningStudents.forEach((student, index) => {
      const studentId = student._id
        ? student._id.toString()
        : `student-${index}`;

      const uniqueSkills = new Set(
        (student.skillsToLearn || []).map(normalizeSkill)
      );

      uniqueSkills.forEach((skillName) => {
        if (!skillName) return;

        if (!learningMap.has(skillName)) {
          learningMap.set(skillName, new Set());
        }

        learningMap.get(skillName).add(studentId);
      });
    });

    // PREPARE SKILL MANAGEMENT DATA
    const skillsWithCounts = allSkills.map((skill) => {
      const key = normalizeSkill(skill.skill);

      return {
        ...skill,
        teachingCount: teachingMap.get(key)?.size || 0,
        learningCount: learningMap.get(key)?.size || 0,
      };
    });

    // RECENT SKILLS
    const recentSkills = await Skill.find()
      .populate("userId", "name email")
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();

    // RECENT REQUESTS (LATEST 6)
    const recentRequests = await ExchangeRequest.find()
      .populate("sender", "name")
      .populate("receiver", "name")
      .populate("requestedSkill", "skill")
      .sort({ createdAt: -1 })
      .limit(6)
      .lean();

    // RESPONSE
    res.json({
      stats: {
        totalStudents,
        totalSkills,
        pendingSkills,
        approvedSkills,
        rejectedSkills,
        totalRequests,
        pendingRequests,
        acceptedRequests,
        rejectedRequests,
        learnRequests,
        notesRequests,
        exchangeRequests,
        acceptedExchangeRequests,
      },

      students: studentsWithSkills,

      allSkills: skillsWithCounts,

      recentSkills,

      recentRequests,
    });

  } catch (error) {
    console.error("Admin dashboard error:", error);

    res.status(500).json({
      message: "Failed to load admin dashboard.",
    });
  }
});

// BLOCK / UNBLOCK STUDENT
router.patch("/students/:studentId/block", async (req, res) => {
  try {
    const { adminId, isBlocked } = req.body;

    const admin = await User.findById(adminId);

    if (!admin || admin.role !== "admin") {
      return res.status(403).json({
        message: "Access denied. Admin only.",
      });
    }

    if (typeof isBlocked !== "boolean") {
      return res.status(400).json({
        message: "isBlocked must be true or false.",
      });
    }

    const student = await User.findById(req.params.studentId);

    if (!student || student.role !== "student") {
      return res.status(404).json({
        message: "Student not found.",
      });
    }

    student.isBlocked = isBlocked;
    await student.save();

    return res.json({
      message: isBlocked
        ? "Student blocked successfully."
        : "Student unblocked successfully.",

      student: {
        _id: student._id,
        name: student.name,
        email: student.email,
        isBlocked: student.isBlocked,
      },
    });

  } catch (error) {
    console.error("Block/unblock student error:", error);

    return res.status(500).json({
      message: "Failed to update student status.",
    });
  }
});

module.exports = router;
