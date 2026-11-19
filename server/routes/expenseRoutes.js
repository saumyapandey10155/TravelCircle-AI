
const express = require("express");
const mongoose = require("mongoose");

const Expense = require("../models/Expense");
const Trip = require("../models/Trip");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Check whether the logged-in user belongs to the trip
const checkTripMembership = async (req, res, next) => {
  try {
    const { tripId } = req.params;
    const userId = req.user.userId || req.user.id || req.user._id;

    if (!mongoose.isValidObjectId(tripId)) {
      return res.status(400).json({
        message: "Invalid trip ID",
      });
    }

    const trip = await Trip.findById(tripId);

    if (!trip) {
      return res.status(404).json({
        message: "Trip not found",
      });
    }

    const isCreator =
      String(trip.creator) === String(userId);

    const isMember = (trip.members || []).some(
      (member) => String(member._id || member) === String(userId)
    );

    if (!isCreator && !isMember) {
      return res.status(403).json({
        message: "Only trip members can access expenses",
      });
    }

    req.trip = trip;
    next();
  } catch (error) {
    console.error("Trip membership error:", error);

    return res.status(500).json({
      message: "Failed to verify trip membership",
    });
  }
};

// GET /api/expenses/:tripId
// Fetch expenses for a trip
router.get(
  "/:tripId",
  authMiddleware,
  checkTripMembership,
  async (req, res) => {
    try {
      const expenses = await Expense.find({
        trip: req.trip._id,
      })
        .populate("paidBy", "name email")
        .populate("splitAmong", "name email")
        .sort({ createdAt: -1 });

      return res.status(200).json({
        expenses,
      });
    } catch (error) {
      console.error("Fetch expenses error:", error);

      return res.status(500).json({
        message: "Failed to fetch expenses",
      });
    }
  }
);

// POST /api/expenses/:tripId
// Add a new expense
router.post(
  "/:tripId",
  authMiddleware,
  checkTripMembership,
  async (req, res) => {
    try {
      const userId = String(
        req.user.userId || req.user.id || req.user._id
      );

      const title =
        typeof req.body.title === "string"
          ? req.body.title.trim()
          : "";

      const amount = Number(req.body.amount);
      const paidBy = req.body.paidBy || userId;
      const splitAmong = req.body.splitAmong;
      const notes =
        typeof req.body.notes === "string"
          ? req.body.notes.trim()
          : "";

      if (!title) {
        return res.status(400).json({
          message: "Expense title is required",
        });
      }

      if (title.length > 100) {
        return res.status(400).json({
          message: "Title cannot exceed 100 characters",
        });
      }

      if (
        req.body.amount === "" ||
        req.body.amount === null ||
        req.body.amount === undefined ||
        !Number.isFinite(amount) ||
        amount <= 0
      ) {
        return res.status(400).json({
          message: "Amount must be greater than zero",
        });
      }

      if (!mongoose.isValidObjectId(paidBy)) {
        return res.status(400).json({
          message: "Invalid payer ID",
        });
      }

      if (
        !Array.isArray(splitAmong) ||
        splitAmong.length === 0 ||
        splitAmong.some((id) => !mongoose.isValidObjectId(id))
      ) {
        return res.status(400).json({
          message: "Select at least one valid member to split the expense",
        });
      }

      if (new Set(splitAmong.map(String)).size !== splitAmong.length) {
        return res.status(400).json({
          message: "A member cannot be included more than once",
        });
      }

      if (notes.length > 500) {
        return res.status(400).json({
          message: "Notes cannot exceed 500 characters",
        });
      }

      const tripMemberIds = new Set([
        String(req.trip.creator),
        ...(req.trip.members || []).map((member) =>
          String(member._id || member)
        ),
      ]);

      if (!tripMemberIds.has(String(paidBy))) {
        return res.status(400).json({
          message: "The payer must belong to this trip",
        });
      }

      const invalidMembers = splitAmong.filter(
        (id) => !tripMemberIds.has(String(id))
      );

      if (invalidMembers.length > 0) {
        return res.status(400).json({
          message: "All selected members must belong to this trip",
        });
      }

      const expense = await Expense.create({
        trip: req.trip._id,
        title,
        amount,
        paidBy,
        splitAmong,
        notes,
      });

      const populatedExpense = await Expense.findById(expense._id)
        .populate("paidBy", "name email")
        .populate("splitAmong", "name email");

      return res.status(201).json({
        message: "Expense added successfully",
        expense: populatedExpense,
      });
    } catch (error) {
      console.error("Add expense error:", error);

      return res.status(500).json({
        message: "Failed to add expense",
      });
    }
  }
);

module.exports = router;
