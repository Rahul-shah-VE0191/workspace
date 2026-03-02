const express = require("express");
const User = require("../models/User");
const {
    generateAccessToken,
    generateRefreshToken,
    verifyRefreshToken
} = require("../utils/jwt");
const router = express.Router();

// SIGNUP
router.post("/signup", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const exists = await User.findOne({ email });
        if (exists) return res.status(400).json({ message: "Email already exists" });

        const user = await User.create({ name, email, password });

        res.json({ message: "Signup successful" });
    } catch (err) {
        res.status(500).json({ message: "Signup failed", error: err.message });
    }
});

// LOGIN
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ message: "Invalid credentials" });

        const match = await user.comparePassword(password);
        if (!match) return res.status(400).json({ message: "Invalid credentials" });

        const payload = { userId: user._id, email: user.email };

        const accessToken = generateAccessToken(payload);
        const refreshToken = generateRefreshToken(payload);

        res.json({
            message: "Login successful",
            accessToken,
            refreshToken,
            user: { id: user._id, name: user.name, email: user.email }
        });

    } catch (err) {
        res.status(500).json({ message: "Login failed" });
    }
});

// REFRESH TOKEN
router.post("/refresh-token", (req, res) => {
    const { refreshToken } = req.body;

    if (!refreshToken)
        return res.status(401).json({ message: "Refresh token missing" });

    try {
        const data = verifyRefreshToken(refreshToken);
        const newAccessToken = generateAccessToken({ userId: data.userId, email: data.email });

        res.json({ accessToken: newAccessToken });
    } catch (err) {
        res.status(401).json({ message: "Invalid refresh token" });
    }
});

module.exports = router;
