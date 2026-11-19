const express = require("express");

const {
    registerUser,
    loginUser,
    forgotPassword,
    resetPassword
} = require("../controllers/authController");

const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();


// Register
router.post("/register", registerUser);


// Login
router.post("/login", loginUser);

router.post("/forgot-password", forgotPassword);


router.post("/reset-password", resetPassword);


// Protected test route
router.get("/me", authMiddleware, (req, res) => {

    res.status(200).json({
        message: "Authentication successful",
        user: req.user
    });

});


module.exports = router;