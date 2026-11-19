const mongoose = require("mongoose");

const aiTripPlanSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        destination: {
            type: String,
            required: true,
            trim: true
        },

        startDate: {
            type: Date,
            required: true
        },

        endDate: {
            type: Date,
            required: true
        },

        numberOfDays: {
            type: Number,
            required: true,
            min: 1
        },

        budget: {
            type: Number,
            required: true,
            min: 0
        },

        travelType: {
            type: String,
            required: true,
            trim: true
        },

        groupType: {
            type: String,
            required: true,
            trim: true
        },

        plan: {
            type: mongoose.Schema.Types.Mixed,
            required: true
        },

        modelUsed: {
            type: String,
            default: ""
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model(
    "AITripPlan",
    aiTripPlanSchema
);