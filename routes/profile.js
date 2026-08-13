const express = require("express");
const multer = require("multer");
const path = require("path");

const User = require("../models/User");
const Post = require("../models/Post");

const router = express.Router();

// ======================================================
// PROFILE IMAGE UPLOAD CONFIGURATION
// ======================================================

const storage = multer.diskStorage({

    destination: function (req, file, cb) {
        cb(null, "public/uploads");
    },

    filename: function (req, file, cb) {

        const uniqueName =
            Date.now() +
            "-" +
            Math.round(Math.random() * 1E9) +
            path.extname(file.originalname);

        cb(null, uniqueName);
    }

});

// ======================================================
// MULTER UPLOAD
// ======================================================

const upload = multer({

    storage: storage,

    fileFilter: function (req, file, cb) {

        if (file.mimetype.startsWith("image/")) {

            cb(null, true);

        } else {

            cb(
                new Error("Only image files are allowed.")
            );

        }
    },

    limits: {
        fileSize: 5 * 1024 * 1024
    }

});

// ======================================================
// GET FOLLOWERS
// ======================================================

router.get("/:id/users/followers", async (req, res) => {

    try {

        const user = await User.findById(req.params.id)
            .select("followers");

        if (!user) {

            return res.status(404).json({
                message: "User not found"
            });

        }

        const followerIds = user.followers || [];

        const users = await User.find({
            _id: { $in: followerIds }
        })
            .select("name email profilePicture");

        return res.json(users);

    } catch (error) {

        console.error(
            "Get followers error:",
            error
        );

        return res.status(500).json({
            message: "Server error"
        });
    }

});

// ======================================================
// GET FOLLOWING
// ======================================================

router.get("/:id/users/following", async (req, res) => {

    try {

        const user = await User.findById(req.params.id)
            .select("following");

        if (!user) {

            return res.status(404).json({
                message: "User not found"
            });

        }

        const followingIds = user.following || [];

        const users = await User.find({
            _id: { $in: followingIds }
        })
            .select("name email profilePicture");

        return res.json(users);

    } catch (error) {

        console.error(
            "Get following error:",
            error
        );

        return res.status(500).json({
            message: "Server error"
        });
    }

});

// ======================================================
// GET USER PROFILE
// ======================================================

router.get("/:id", async (req, res) => {

    try {

        const user = await User.findById(
            req.params.id
        ).select("-password");

        if (!user) {

            return res.status(404).json({
                message: "User not found"
            });

        }

        // Make sure these are always arrays
        const followers = user.followers || [];
        const following = user.following || [];

        // Get user's posts
        const posts = await Post.find({
            user: user._id
        })
            .populate(
                "user",
                "name email"
            )
            .populate(
                "comments.user",
                "name"
            )
            .sort({
                createdAt: -1
            });

        return res.json({

            user: {

                id: user._id,

                name: user.name,

                email: user.email,

                bio: user.bio,

                profilePicture:
                    user.profilePicture || "",

                followers: followers,

                following: following
            },

            posts: posts,

            postCount:
                posts.length
        });

    } catch (error) {

        console.error(
            "Profile error:",
            error
        );

        return res.status(500).json({
            message: "Server error"
        });
    }

});

// ======================================================
// UPDATE PROFILE
// ======================================================

router.put(
    "/:id",
    upload.single("profilePicture"),
    async (req, res) => {

        try {

            const user = await User.findById(
                req.params.id
            );

            if (!user) {

                return res.status(404).json({
                    message: "User not found"
                });

            }

            // ==================================================
            // UPDATE NAME
            // ==================================================

            if (req.body.name !== undefined) {

                const name =
                    req.body.name.trim();

                if (!name) {

                    return res.status(400).json({
                        message:
                            "Name cannot be empty"
                    });

                }

                user.name = name;
            }

            // ==================================================
            // UPDATE BIO
            // ==================================================

            if (req.body.bio !== undefined) {

                user.bio =
                    req.body.bio.trim();
            }

            // ==================================================
            // UPDATE PROFILE PICTURE
            // ==================================================

            if (req.file) {

                user.profilePicture =
                    "/uploads/" +
                    req.file.filename;
            }

            // ==================================================
            // SAVE
            // ==================================================

            await user.save();

            // Make sure arrays exist
            const followers =
                user.followers || [];

            const following =
                user.following || [];

            // ==================================================
            // RESPONSE
            // ==================================================

            return res.json({

                message:
                    "Profile updated successfully",

                user: {

                    id: user._id,

                    name: user.name,

                    email: user.email,

                    bio: user.bio,

                    profilePicture:
                        user.profilePicture || "",

                    followers:
                        followers,

                    following:
                        following
                }

            });

        } catch (error) {

            console.error(
                "Profile update error:",
                error
            );

            return res.status(500).json({

                message:
                    error.message ||
                    "Unable to update profile"
            });
        }

    }
);

// ======================================================
// EXPORT ROUTER
// ======================================================

module.exports = router;