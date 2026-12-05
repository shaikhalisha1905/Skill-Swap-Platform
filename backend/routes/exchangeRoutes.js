const express = require("express");
const mongoose = require("mongoose");

const ExchangeRequest = require("../models/ExchangeRequest");
const Skill = require("../models/Skill");
const Feedback = require("../models/Feedback");
const router = express.Router();


// ==========================================
// SEND REQUEST
// ==========================================
router.post("/send", async (req, res) => {
  try {
    const {
      sender,
      requestedSkill,
      offeredSkill,
      requestType,
    } = req.body;

    if (!sender || !requestedSkill || !requestType) {
      return res.status(400).json({
        message: "Required information is missing.",
      });
    }

    if (
      !mongoose.Types.ObjectId.isValid(sender) ||
      !mongoose.Types.ObjectId.isValid(requestedSkill)
    ) {
      return res.status(400).json({
        message: "Invalid sender or requested skill ID.",
      });
    }

    const skill = await Skill.findById(requestedSkill);

    if (!skill) {
      return res.status(404).json({
        message: "Requested skill not found.",
      });
    }

    if (skill.status !== "Approved") {
      return res.status(400).json({
        message: "This skill is not approved.",
      });
    }

    if (skill.userId.toString() === sender.toString()) {
      return res.status(400).json({
        message: "You cannot request your own skill.",
      });
    }

    const allowedTypes = ["Learn", "Notes", "Exchange"];

    if (!allowedTypes.includes(requestType)) {
      return res.status(400).json({
        message: "Invalid request type.",
      });
    }

    if (
      (requestType === "Learn" || requestType === "Notes") &&
      offeredSkill
    ) {
      return res.status(400).json({
        message: "Offered skill is not required for this request.",
      });
    }

    let finalOfferedSkill = null;

    if (requestType === "Exchange") {
      if (!offeredSkill) {
        return res.status(400).json({
          message: "Please select a skill to offer in exchange.",
        });
      }

      if (!mongoose.Types.ObjectId.isValid(offeredSkill)) {
        return res.status(400).json({
          message: "Invalid offered skill.",
        });
      }

      const offered = await Skill.findById(offeredSkill);

      if (!offered) {
        return res.status(404).json({
          message: "Offered skill not found.",
        });
      }

      if (offered.userId.toString() !== sender.toString()) {
        return res.status(403).json({
          message: "You can only offer your own skill.",
        });
      }

      if (offered.status !== "Approved") {
        return res.status(400).json({
          message: "Your offered skill is not approved.",
        });
      }

      if (offered._id.toString() === requestedSkill.toString()) {
        return res.status(400).json({
          message: "You cannot exchange the same skill.",
        });
      }

      finalOfferedSkill = offered._id;
    }

    const existingRequest = await ExchangeRequest.findOne({
      sender,
      receiver: skill.userId,
      requestedSkill,
      requestType,
      status: "Pending",
    });

    if (existingRequest) {
      return res.status(400).json({
        message: "You already have a pending request.",
      });
    }

    const newRequest = new ExchangeRequest({
      sender,
      receiver: skill.userId,
      requestedSkill,
      offeredSkill: finalOfferedSkill,
      requestType,
      status: "Pending",
    });

    await newRequest.save();

    return res.status(201).json({
      message: "Request sent successfully.",
      request: newRequest,
    });
  } catch (error) {
    console.error("Send request error:", error);

    return res.status(500).json({
      message: "Server error while sending request.",
    });
  }
});


// ==========================================
// RECEIVED REQUESTS
// ==========================================
router.get("/received/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        message: "Invalid user ID.",
      });
    }

    const requests = await ExchangeRequest.find({
      receiver: userId,
    })
      .populate("sender", "name email")
      .populate(
        "requestedSkill",
        "skill category description document"
      )
      .populate("offeredSkill", "skill category")
      .sort({ createdAt: -1 });

    return res.json(requests);
  } catch (error) {
    console.error("Received requests error:", error);

    return res.status(500).json({
      message: "Server error while fetching received requests.",
    });
  }
});


// ==========================================
// SENT REQUESTS
// ==========================================
router.get("/sent/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        message: "Invalid user ID.",
      });
    }

    const requests = await ExchangeRequest.find({
      sender: userId,
    })
      .populate("receiver", "name email")
      .populate(
        "requestedSkill",
        "skill category description"
      )
      .populate("offeredSkill", "skill category")
      .sort({ createdAt: -1 });

    return res.json(requests);
  } catch (error) {
    console.error("Sent requests error:", error);

    return res.status(500).json({
      message: "Server error while fetching sent requests.",
    });
  }
});


// ==========================================
// ACCEPT REQUEST
// ==========================================
router.put("/accept/:requestId", async (req, res) => {
  try {
    const { requestId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(requestId)) {
      return res.status(400).json({
        message: "Invalid request ID.",
      });
    }

    const request = await ExchangeRequest.findById(requestId);

    if (!request) {
      return res.status(404).json({
        message: "Request not found.",
      });
    }

    if (request.status !== "Pending") {
      return res.status(400).json({
        message: "This request has already been processed.",
      });
    }

    request.status = "Accepted";

    await request.save();

    return res.json({
      message: "Request accepted successfully.",
      request,
    });
  } catch (error) {
    console.error("Accept request error:", error);

    return res.status(500).json({
      message: "Server error while accepting request.",
    });
  }
});


// ==========================================
// REJECT REQUEST
// ==========================================
router.put("/reject/:requestId", async (req, res) => {
  try {
    const { requestId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(requestId)) {
      return res.status(400).json({
        message: "Invalid request ID.",
      });
    }

    const request = await ExchangeRequest.findById(requestId);

    if (!request) {
      return res.status(404).json({
        message: "Request not found.",
      });
    }

    if (request.status !== "Pending") {
      return res.status(400).json({
        message: "This request has already been processed.",
      });
    }

    request.status = "Rejected";

    await request.save();

    return res.json({
      message: "Request rejected successfully.",
      request,
    });
  } catch (error) {
    console.error("Reject request error:", error);

    return res.status(500).json({
      message: "Server error while rejecting request.",
    });
  }
});


// ==========================================
// GET EXCHANGE DETAILS
// ==========================================
router.get("/details/:requestId", async (req, res) => {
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

    const request = await ExchangeRequest.findById(requestId)
      .populate("sender", "name email")
      .populate("receiver", "name email")
      .populate(
        "requestedSkill",
        "skill category description"
      )
      .populate(
        "offeredSkill",
        "skill category description"
      );

    if (!request) {
      return res.status(404).json({
        message: "Exchange request not found.",
      });
    }

    const senderId = request.sender?._id?.toString();
    const receiverId = request.receiver?._id?.toString();

    const isParticipant =
      senderId === userId || receiverId === userId;

    if (!isParticipant) {
      return res.status(403).json({
        message: "You are not part of this exchange.",
      });
    }

    if (
      request.requestType !== "Exchange" ||
      request.status !== "Accepted"
    ) {
      return res.status(400).json({
        message: "Only accepted skill exchanges can be viewed here.",
      });
    }

    return res.json(request);
  } catch (error) {
    console.error("Get exchange details error:", error);

    return res.status(500).json({
      message: "Server error while fetching exchange details.",
    });
  }
});


// ==========================================
// UPDATE EXCHANGE DETAILS
// ==========================================
router.put("/details/:requestId", async (req, res) => {
  try {
    const { requestId } = req.params;

    const {
      userId,
      learningPlan,
      meetingDate,
      meetingTime,
      meetingMode,
      meetingPlatform,
      meetingLink,
      meetingLocation,
      contactDetails,
    } = req.body;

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
        message: "Exchange request not found.",
      });
    }

    const isParticipant =
      request.sender.toString() === userId ||
      request.receiver.toString() === userId;

    if (!isParticipant) {
      return res.status(403).json({
        message: "You are not part of this exchange.",
      });
    }

    if (
      request.requestType !== "Exchange" ||
      request.status !== "Accepted"
    ) {
      return res.status(400).json({
        message: "Only accepted skill exchanges can be updated.",
      });
    }

    if (request.exchangeStatus === "Completed") {
      return res.status(400).json({
        message: "Completed exchanges cannot be edited.",
      });
    }

    if (
      typeof learningPlan !== "string" ||
      learningPlan.trim().length > 2000
    ) {
      return res.status(400).json({
        message: "Learning plan must be under 2000 characters.",
      });
    }

    if (!["Online", "In person"].includes(meetingMode)) {
      return res.status(400).json({
        message: "Invalid meeting mode.",
      });
    }

    if (
      meetingTime &&
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(meetingTime)
    ) {
      return res.status(400).json({
        message: "Invalid meeting time.",
      });
    }

    let parsedDate = null;

    if (meetingDate) {
      parsedDate = new Date(meetingDate);

      if (Number.isNaN(parsedDate.getTime())) {
        return res.status(400).json({
          message: "Invalid meeting date.",
        });
      }
    }

    const safeContact =
      typeof contactDetails === "string"
        ? contactDetails.trim()
        : "";

    if (safeContact.length > 200) {
      return res.status(400).json({
        message: "Contact details must be under 200 characters.",
      });
    }

    let safePlatform = "";
    let safeLink = "";
    let safeLocation = "";

    if (meetingMode === "Online") {
      const allowedPlatforms = [
        "Google Meet",
        "Zoom",
        "Microsoft Teams",
      ];

      if (!allowedPlatforms.includes(meetingPlatform)) {
        return res.status(400).json({
          message: "Please select a valid online platform.",
        });
      }

      if (
        typeof meetingLink !== "string" ||
        !meetingLink.trim()
      ) {
        return res.status(400).json({
          message: "Please enter the online meeting link.",
        });
      }

      try {
        const parsedLink = new URL(meetingLink.trim());

        if (
          parsedLink.protocol !== "https:" ||
          !parsedLink.hostname.includes(".")
        ) {
          throw new Error("A valid HTTPS URL is required.");
        }
      } catch {
        return res.status(400).json({
          message: "Please enter a valid HTTPS meeting link.",
        });
      }

      if (meetingLink.trim().length > 500) {
        return res.status(400).json({
          message: "Meeting link is too long.",
        });
      }

      safePlatform = meetingPlatform;
      safeLink = meetingLink.trim();
    } else {
      if (
        typeof meetingLocation !== "string" ||
        !meetingLocation.trim()
      ) {
        return res.status(400).json({
          message: "Please enter the meeting location.",
        });
      }

      if (meetingLocation.trim().length > 300) {
        return res.status(400).json({
          message: "Meeting location is too long.",
        });
      }

      safeLocation = meetingLocation.trim();
    }

    request.learningPlan = learningPlan.trim();
    request.meetingDate = parsedDate;
    request.meetingTime = meetingTime || "";
    request.meetingMode = meetingMode;

    request.meetingPlatform = safePlatform;
    request.meetingLink = safeLink;
    request.meetingLocation = safeLocation;
    request.contactDetails = safeContact;

    request.exchangeStatus = "In Progress";

    await request.save();

    return res.json({
      message: "Exchange details saved successfully.",
      request,
    });
  } catch (error) {
    console.error("Update exchange details error:", error);

    return res.status(500).json({
      message: "Server error while saving exchange details.",
    });
  }
});


// ==========================================
// CONFIRM EXCHANGE COMPLETION
// ==========================================
router.put("/complete/:requestId", async (req, res) => {
  try {
    const { requestId } = req.params;
    const { userId } = req.body;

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
        message: "Exchange request not found.",
      });
    }

    const isParticipant =
      request.sender.toString() === userId ||
      request.receiver.toString() === userId;

    if (!isParticipant) {
      return res.status(403).json({
        message: "You are not part of this exchange.",
      });
    }

    if (
      request.requestType !== "Exchange" ||
      request.status !== "Accepted"
    ) {
      return res.status(400).json({
        message: "This is not an accepted skill exchange.",
      });
    }

    if (request.exchangeStatus === "Completed") {
      return res.json({
        message: "This exchange is already completed.",
        request,
      });
    }

    const alreadyConfirmed =
      request.completionConfirmations.some(
        (id) => id.toString() === userId
      );

    if (!alreadyConfirmed) {
      request.completionConfirmations.push(userId);
    }

    const senderConfirmed =
      request.completionConfirmations.some(
        (id) =>
          id.toString() === request.sender.toString()
      );

    const receiverConfirmed =
      request.completionConfirmations.some(
        (id) =>
          id.toString() === request.receiver.toString()
      );

    if (senderConfirmed && receiverConfirmed) {
      request.exchangeStatus = "Completed";
    } else {
      request.exchangeStatus = "In Progress";
    }

    await request.save();

    return res.json({
      message:
        request.exchangeStatus === "Completed"
          ? "Both students confirmed. Exchange completed!"
          : "Your confirmation is saved. Waiting for the other student.",
      request,
    });
  } catch (error) {
    console.error("Complete exchange error:", error);

    return res.status(500).json({
      message: "Server error while confirming completion.",
    });
  }
});


/* ==========================================
   SUBMIT FEEDBACK
   POST /api/exchange/feedback/:requestId
========================================== */
router.post("/feedback/:requestId", async (req, res) => {
  try {
    const { requestId } = req.params;
    const { userId, rating, comment } = req.body;

    if (
      !mongoose.Types.ObjectId.isValid(requestId) ||
      !mongoose.Types.ObjectId.isValid(userId)
    ) {
      return res.status(400).json({
        message: "Invalid exchange or user ID.",
      });
    }

    if (
      !Number.isInteger(rating) ||
      rating < 1 ||
      rating > 5
    ) {
      return res.status(400).json({
        message: "Please select a rating from 1 to 5.",
      });
    }

    if (
      typeof comment !== "string" ||
      comment.trim().length < 3 ||
      comment.trim().length > 500
    ) {
      return res.status(400).json({
        message: "Feedback must be between 3 and 500 characters.",
      });
    }

    const request = await ExchangeRequest.findById(requestId);

    if (!request) {
      return res.status(404).json({
        message: "Exchange request not found.",
      });
    }

    const senderId = request.sender.toString();
    const receiverId = request.receiver.toString();

    let reviewee;

    if (senderId === userId) {
      reviewee = receiverId;
    } else if (receiverId === userId) {
      reviewee = senderId;
    } else {
      return res.status(403).json({
        message: "You are not part of this exchange.",
      });
    }

    if (
      request.requestType !== "Exchange" ||
      request.status !== "Accepted" ||
      request.exchangeStatus !== "Completed"
    ) {
      return res.status(400).json({
        message: "Feedback is allowed only after a completed skill exchange.",
      });
    }

    const confirmedByBoth =
      request.completionConfirmations.some(
        (id) => id.toString() === senderId
      ) &&
      request.completionConfirmations.some(
        (id) => id.toString() === receiverId
      );

    if (!confirmedByBoth) {
      return res.status(400).json({
        message: "Both students must confirm completion first.",
      });
    }

    const existing = await Feedback.findOne({
      exchangeRequest: requestId,
      reviewer: userId,
    });

    if (existing) {
      return res.status(409).json({
        message: "You have already reviewed this exchange.",
      });
    }

    const feedback = await Feedback.create({
      exchangeRequest: requestId,
      reviewer: userId,
      reviewee,
      rating,
      comment: comment.trim(),
    });

    return res.status(201).json({
      message: "Feedback submitted successfully!",
      feedback,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "You have already reviewed this exchange.",
      });
    }

    console.error("Submit feedback error:", error);

    return res.status(500).json({
      message: "Unable to submit feedback.",
    });
  }
});


/* ==========================================
   GET FEEDBACK RECEIVED BY A STUDENT
   GET /api/exchange/feedback/user/:userId
========================================== */
router.get("/feedback/user/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        message: "Invalid user ID.",
      });
    }

    const reviews = await Feedback.find({
      reviewee: userId,
    })
      .populate("reviewer", "name")
      .populate("exchangeRequest", "requestedSkill requestType")
      .sort({ createdAt: -1 });

    const totalReviews = reviews.length;

    const averageRating = totalReviews
      ? Number(
          (
            reviews.reduce((sum, review) => sum + review.rating, 0) /
            totalReviews
          ).toFixed(1)
        )
      : 0;

    return res.json({
      averageRating,
      totalReviews,
      reviews,
    });
  } catch (error) {
    console.error("Get feedback error:", error);

    return res.status(500).json({
      message: "Unable to load student feedback.",
    });
  }
});


/* ==========================================
   GET COMPLETED EXCHANGES A STUDENT CAN REVIEW
   GET /api/exchange/feedback/eligible/:userId
========================================== */
router.get("/feedback/eligible/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        message: "Invalid user ID.",
      });
    }

    const completedRequests = await ExchangeRequest.find({
      $or: [
        { sender: userId },
        { receiver: userId },
      ],
      requestType: "Exchange",
      status: "Accepted",
      exchangeStatus: "Completed",
      completionConfirmations: userId,
    })
      .populate("sender", "name email")
      .populate("receiver", "name email")
      .populate("requestedSkill", "skill")
      .populate("offeredSkill", "skill")
      .sort({ updatedAt: -1 });

    const existingReviews = await Feedback.find({
      reviewer: userId,
      exchangeRequest: {
        $in: completedRequests.map((request) => request._id),
      },
    }).select("exchangeRequest");

    const reviewedIds = new Set(
      existingReviews.map((review) =>
        review.exchangeRequest.toString()
      )
    );

    const eligible = completedRequests.filter(
      (request) => !reviewedIds.has(request._id.toString())
    );

    return res.json(eligible);
  } catch (error) {
    console.error("Eligible feedback error:", error);

    return res.status(500).json({
      message: "Unable to load exchanges awaiting feedback.",
    });
  }
});


// ==========================================
// EXPORT ROUTER
// ==========================================
module.exports = router;