const { generateAIContent } = require("../services/aiService");

const AITripPlan = require("../models/AITripPlan");

const testGemini = async (req, res) => {
  try {
    const result = await generateAIContent(
      "Say hello to TravelCircle AI in one short sentence.",
    );

    res.status(200).json({
      message: "Gemini connection successful",
      model: result.model,
      response: result.text,
    });
  } catch (error) {
    console.error("Gemini error:", error);

    res.status(500).json({
      message: "Gemini API error",
      error: error.message,
    });
  }
};

const generateTripPlan = async (req, res) => {
  try {
    const { destination, startDate, endDate, budget, travelType, groupType } =
      req.body;

    if (
      !destination ||
      !startDate ||
      !endDate ||
      !budget ||
      !travelType ||
      !groupType
    ) {
      return res.status(400).json({
        message: "All trip details are required",
      });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return res.status(400).json({
        message: "Invalid date format",
      });
    }

    if (end < start) {
      return res.status(400).json({
        message: "End date cannot be before start date",
      });
    }

    const differenceInTime = end.getTime() - start.getTime();

    const numberOfDays =
      Math.ceil(differenceInTime / (1000 * 60 * 60 * 24)) + 1;

    const prompt = `
You are TravelCircle AI,
an intelligent travel planning assistant.

Create a practical travel itinerary for this trip.

TRIP DETAILS:

Destination: ${destination}

Start Date: ${startDate}

End Date: ${endDate}

Number of Days: ${numberOfDays}

Total Budget: ₹${budget}

Travel Type: ${travelType}

Group Type: ${groupType}


Return ONLY valid JSON.

Do NOT use markdown.

Do NOT use code fences.

Do NOT write any explanation before or after the JSON.


The JSON must follow exactly this structure:

{
    "summary": "Short summary of the trip",
    "days": [
        {
            "day": 1,
            "title": "Day title",
            "morning": "Morning activity",
            "afternoon": "Afternoon activity",
            "evening": "Evening activity",
            "places": [
                "Place 1",
                "Place 2"
            ],
            "activities": [
                "Activity 1",
                "Activity 2"
            ],
            "food": [
                "Food suggestion 1",
                "Food suggestion 2"
            ],
            "estimatedCost": 0
        }
    ],
    "recommendedPlaces": [
        "Place 1",
        "Place 2"
    ],
    "mustTryFood": [
        "Food 1",
        "Food 2"
    ],
    "packingList": [
        "Item 1",
        "Item 2"
    ],
    "travelTips": [
        "Tip 1",
        "Tip 2"
    ],
    "safetyTips": [
        "Safety tip 1",
        "Safety tip 2"
    ],
    "budgetBreakdown": {
        "transport": 0,
        "accommodation": 0,
        "food": 0,
        "activities": 0,
        "emergencyBuffer": 0,
        "total": 0
    }
}


IMPORTANT RULES:

1. Generate exactly ${numberOfDays} days.
2. Day numbers must start from 1 and end at ${numberOfDays}.
3. estimatedCost must be a number.
4. All budget values must be numbers, not strings.
5. Keep the estimated total within ₹${budget}.
6. The budget is per person.
7. Prices should be approximate.
8. Do not invent exact hotel availability.
9. Do not invent exact transport schedules.
10. Consider the ${travelType} travel style.
11. Consider the ${groupType} group.
12. Keep the itinerary practical.
13. Return ONLY JSON.
`;

    const result = await generateAIContent(prompt, {
      responseMimeType: "application/json",
    });

    let tripPlan;

    try {
      tripPlan = JSON.parse(result.text);
    } catch (parseError) {
      console.error("AI JSON parsing error:", parseError);

      return res.status(500).json({
        message: "AI returned invalid JSON",
      });
    }

    const savedPlan = await AITripPlan.create({
      user: req.user.userId,

      destination,
      startDate,
      endDate,
      numberOfDays,
      budget,
      travelType,
      groupType,

      plan: tripPlan,

      modelUsed: result.model,
    });

    res.status(200).json({
      message: "AI trip plan generated and saved successfully",

      savedPlanId: savedPlan._id,

      modelUsed: result.model,

      tripDetails: {
        destination,
        startDate,
        endDate,
        numberOfDays,
        budget,
        travelType,
        groupType,
      },

      tripPlan,
    });
  } catch (error) {
    console.error("AI Trip Planner error:", error);

    res.status(503).json({
      message: "AI service is temporarily unavailable",

      error:
        "All configured Gemini models are currently unavailable. Please try again shortly.",
    });
  }
};

const getMyAITripPlans = async (req, res) => {
  try {
    const userId = req.user.userId;

    const plans = await AITripPlan.find({
      user: userId,
    })
      .sort({
        createdAt: -1,
      })
      .select(
        "destination startDate endDate numberOfDays budget travelType groupType modelUsed createdAt",
      );

    res.status(200).json({
      message: "AI trip plans fetched successfully",

      count: plans.length,

      plans,
    });
  } catch (error) {
    console.error("Get AI trip plans error:", error);

    res.status(500).json({
      message: "Server error while fetching AI trip plans",
    });
  }
};

const getSingleAITripPlan = async (req, res) => {
  try {
    const userId = req.user.userId;
    const planId = req.params.id;

    const plan = await AITripPlan.findOne({
      _id: planId,
      user: userId,
    });

    if (!plan) {
      return res.status(404).json({
        message: "AI trip plan not found",
      });
    }

    res.status(200).json({
      message: "AI trip plan fetched successfully",
      plan,
    });
  } catch (error) {
    console.error("Get single AI trip plan error:", error);

    if (error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid AI trip plan ID",
      });
    }

    res.status(500).json({
      message: "Server error while fetching AI trip plan",
    });
  }
};

const deleteAITripPlan = async (req, res) => {
  try {
    const userId = req.user.userId;
    const planId = req.params.id;

    const deletedPlan = await AITripPlan.findOneAndDelete({
      _id: planId,
      user: userId,
    });

    if (!deletedPlan) {
      return res.status(404).json({
        message: "AI trip plan not found",
      });
    }

    res.status(200).json({
      message: "AI trip plan deleted successfully",
      deletedPlanId: deletedPlan._id,
    });
  } catch (error) {
    console.error("Delete AI trip plan error:", error);

    if (error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid AI trip plan ID",
      });
    }

    res.status(500).json({
      message: "Server error while deleting AI trip plan",
    });
  }
};
module.exports = {
    testGemini,
    generateTripPlan,
    getMyAITripPlans,
    getSingleAITripPlan,
    deleteAITripPlan
};
