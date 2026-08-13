const express = require("express");
const router = express.Router();

const User = require("../models/User");
const Notification = require("../models/Notification");


// ==========================
// FOLLOW USER
// ==========================

router.post("/:userId/follow", async (req, res) => {

    try {

        const currentUserId = req.body.userId;
        const targetUserId = req.params.userId;


        // Cannot follow yourself

        if (String(currentUserId) === String(targetUserId)) {

            return res.status(400).json({
                message: "You cannot follow yourself"
            });

        }


        // Find users

        const currentUser =
            await User.findById(currentUserId);

        const targetUser =
            await User.findById(targetUserId);


        // Check users

        if (!currentUser || !targetUser) {

            return res.status(404).json({
                message: "User not found"
            });

        }


        // Check if already following

        if (
            currentUser.following.some(
                id =>
                    String(id) ===
                    String(targetUserId)
            )
        ) {

            return res.status(400).json({
                message:
                    "Already following this user"
            });

        }


        // ==========================
        // ADD FOLLOW RELATIONSHIP
        // ==========================

        currentUser.following.push(
            targetUser._id
        );

        targetUser.followers.push(
            currentUser._id
        );


        // Save both users

        await currentUser.save();
        await targetUser.save();


        // ==========================
        // CREATE NOTIFICATION
        // ==========================

        await Notification.create({

            recipient:
                targetUser._id,

            sender:
                currentUser._id,

            type:
                "follow",

            message:
                `${currentUser.name} started following you.`

        });


        // ==========================
        // RESPONSE
        // ==========================

        res.json({

            message:
                "User followed successfully",

            followersCount:
                targetUser.followers.length,

            followingCount:
                currentUser.following.length

        });


    } catch (error) {

        console.error(
            "Follow error:",
            error
        );

        res.status(500).json({
            message: "Server error"
        });

    }

});


// ==========================
// UNFOLLOW USER
// ==========================

router.post("/:userId/unfollow", async (req, res) => {

    try {

        const currentUserId = req.body.userId;
        const targetUserId = req.params.userId;


        // Find users

        const currentUser =
            await User.findById(currentUserId);

        const targetUser =
            await User.findById(targetUserId);


        // Check users

        if (!currentUser || !targetUser) {

            return res.status(404).json({
                message: "User not found"
            });

        }


        // ==========================
        // REMOVE FROM FOLLOWING
        // ==========================

        currentUser.following =
            currentUser.following.filter(
                id =>
                    String(id) !==
                    String(targetUserId)
            );


        // ==========================
        // REMOVE FROM FOLLOWERS
        // ==========================

        targetUser.followers =
            targetUser.followers.filter(
                id =>
                    String(id) !==
                    String(currentUserId)
            );


        // Save both users

        await currentUser.save();
        await targetUser.save();


        // ==========================
        // RESPONSE
        // ==========================

        res.json({

            message:
                "User unfollowed successfully",

            followersCount:
                targetUser.followers.length,

            followingCount:
                currentUser.following.length

        });


    } catch (error) {

        console.error(
            "Unfollow error:",
            error
        );

        res.status(500).json({
            message: "Server error"
        });

    }

});


module.exports = router;