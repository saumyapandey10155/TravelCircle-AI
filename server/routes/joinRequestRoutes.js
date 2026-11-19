const express = require("express");

const {
    sendJoinRequest,
    getTripJoinRequests,
    acceptJoinRequest,
    rejectJoinRequest
} = require("../controllers/joinRequestController");

const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.post(
    "/trips/:id/join",
    authMiddleware,
    sendJoinRequest
);

router.get(
    "/trips/:id/join-requests",
    authMiddleware,
    getTripJoinRequests
);

router.put(
    "/trips/join-requests/:requestId/accept",
    authMiddleware,
    acceptJoinRequest
);

router.put(
    "/trips/join-requests/:requestId/reject",
    authMiddleware,
    rejectJoinRequest
);

module.exports = router;