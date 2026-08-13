const express = require("express");

const Notification =
    require("../models/Notification");

const router = express.Router();


// ==========================
// GET USER NOTIFICATIONS
// ==========================

router.get("/:userId", async (req, res) => {

    try {

        const notifications =
            await Notification.find({
                recipient: req.params.userId
            })
            .populate(
                "sender",
                "name email profilePicture"
            )
            .populate(
                "post",
                "content"
            )
            .sort({
                createdAt: -1
            });


        res.json(notifications);


    } catch (error) {

        console.error(
            "Get notifications error:",
            error
        );

        res.status(500).json({
            message: "Server error"
        });

    }

});


// ==========================
// GET UNREAD COUNT
// ==========================

router.get(
    "/:userId/unread-count",
    async (req, res) => {

        try {

            const count =
                await Notification.countDocuments({
                    recipient:
                        req.params.userId,

                    read: false
                });


            res.json({
                count: count
            });


        } catch (error) {

            console.error(
                "Unread notification count error:",
                error
            );

            res.status(500).json({
                message: "Server error"
            });

        }

    }
);


// ==========================
// MARK ONE NOTIFICATION AS READ
// ==========================

router.put("/:id/read", async (req, res) => {

    try {

        const notification =
            await Notification.findById(
                req.params.id
            );


        if (!notification) {

            return res.status(404).json({
                message:
                    "Notification not found"
            });

        }


        notification.read = true;

        await notification.save();


        res.json({

            message:
                "Notification marked as read",

            notification

        });


    } catch (error) {

        console.error(
            "Mark notification read error:",
            error
        );

        res.status(500).json({
            message: "Server error"
        });

    }

});


// ==========================
// MARK ALL NOTIFICATIONS AS READ
// ==========================

router.put(
    "/user/:userId/read-all",
    async (req, res) => {

        try {

            await Notification.updateMany(

                {
                    recipient:
                        req.params.userId,

                    read: false
                },

                {
                    $set: {
                        read: true
                    }
                }

            );


            res.json({

                message:
                    "All notifications marked as read"

            });


        } catch (error) {

            console.error(
                "Mark all notifications read error:",
                error
            );

            res.status(500).json({
                message: "Server error"
            });

        }

    }
);


module.exports = router;