const express = require("express");
const router = express.Router();

const User = require("../models/User");

// Get all users
router.get("/", async (req, res) => {
    try {
        const users = await User.find()
            .select("_id name email");

        res.json(users);

    } catch (error) {
        console.error("Get users error:", error);

        res.status(500).json({
            message: "Server error"
        });
    }
});

// ==========================
// SEARCH USERS
// ==========================

router.get("/search", async (req, res) => {

    try {

        const query = req.query.q;

        if (!query) {

            return res.json([]);

        }

        const users = await User.find({
            name: {
                $regex: query,
                $options: "i"
            }
        })
        .select("_id name email")
        .limit(10);

        res.json(users);

    } catch (error) {

        console.error(
            "User search error:",
            error
        );

        res.status(500).json({
            message: "Server error"
        });

    }

});

module.exports = router;