const express = require("express");
const Post = require("../models/Post");
const User = require("../models/User");
const Notification =
    require("../models/Notification");

const router = express.Router();


// ==========================
// CREATE POST
// ==========================

router.post("/", async (req, res) => {

    try {

        const { userId, content } = req.body;


        if (!userId || !content) {

            return res.status(400).json({
                message: "User ID and content are required"
            });

        }


        const user =
            await User.findById(userId);


        if (!user) {

            return res.status(404).json({
                message: "User not found"
            });

        }


        const post = new Post({
            user: userId,
            content
        });


        await post.save();


        const populatedPost =
            await Post.findById(post._id)
                .populate("user", "name email profilePicture");


        res.status(201).json({

            message:
                "Post created successfully",

            post: populatedPost

        });


    } catch (error) {

        console.error(
            "Create post error:",
            error
        );

        res.status(500).json({
            message: "Server error"
        });

    }

});


// ==========================
// GET ALL POSTS
// ==========================

router.get("/", async (req, res) => {

    try {

        const posts = await Post.find()
    .populate("user", "name email profilePicture")
    .populate("comments.user", "name")
    .sort({ createdAt: -1 });


        res.json(posts);


    } catch (error) {

        console.error(
            "Get posts error:",
            error
        );

        res.status(500).json({
            message: "Server error"
        });

    }

});


// ==========================
// LIKE / UNLIKE POST
// ==========================

router.post("/:id/like", async (req, res) => {

    try {

        const { userId } = req.body;


        if (!userId) {

            return res.status(400).json({
                message: "User ID is required"
            });

        }


        const post =
            await Post.findById(req.params.id);


        if (!post) {

            return res.status(404).json({
                message: "Post not found"
            });

        }


        const alreadyLiked =
            post.likes.some(
                id =>
                    id.toString() === userId
            );


        if (alreadyLiked) {

    // ==========================
    // UNLIKE
    // ==========================

    post.likes =
        post.likes.filter(
            id =>
                id.toString() !== userId
        );

} else {

    // ==========================
    // LIKE
    // ==========================

    post.likes.push(userId);


    // ==========================
    // CREATE NOTIFICATION
    // ==========================

    // Don't notify the user
    // when they like their own post

    if (
        post.user.toString() !==
        userId
    ) {

        const sender =
            await User.findById(userId);

        if (sender) {

            await Notification.create({

                recipient:
                    post.user,

                sender:
                    sender._id,

                type:
                    "like",

                post:
                    post._id,

                message:
                    `${sender.name} liked your post`

            });

        }

    }

}


        await post.save();


        res.json({

            message: alreadyLiked
                ? "Post unliked"
                : "Post liked",

            likes:
                post.likes.length

        });


    } catch (error) {

        console.error(
            "Like error:",
            error
        );

        res.status(500).json({
            message: "Server error"
        });

    }

});


// ==========================
// ADD COMMENT
// ==========================

router.post("/:id/comments", async (req, res) => {

    try {

        const {
            userId,
            text
        } = req.body;


        if (!userId || !text) {

            return res.status(400).json({
                message:
                    "User ID and comment are required"
            });

        }


        const post =
            await Post.findById(req.params.id);


        if (!post) {

            return res.status(404).json({
                message: "Post not found"
            });

        }


        const user =
            await User.findById(userId);


        if (!user) {

            return res.status(404).json({
                message: "User not found"
            });

        }


        post.comments.push({
    user: userId,
    text: text.trim()
});

await post.save();


// ==========================
// CREATE COMMENT NOTIFICATION
// ==========================

// Don't notify the user when
// they comment on their own post

if (
    post.user.toString() !==
    userId
) {

    const sender =
        await User.findById(userId);

    if (sender) {

        await Notification.create({

            recipient:
                post.user,

            sender:
                sender._id,

            type:
                "comment",

            post:
                post._id,

            message:
                `${sender.name} commented on your post`

        });

    }

}


        await post.save();


        const updatedPost =
            await Post.findById(post._id)
                .populate("user", "name email profilePicture")
                .populate("comments.user", "name");


        res.status(201).json({

            message:
                "Comment added successfully",

            post: updatedPost

        });


    } catch (error) {

        console.error(
            "Add comment error:",
            error
        );

        res.status(500).json({
            message: "Server error"
        });

    }

});


// ==========================
// DELETE POST
// ==========================

router.delete("/:id", async (req, res) => {

    try {

        const {
            userId
        } = req.body;


        if (!userId) {

            return res.status(400).json({
                message: "User ID is required"
            });

        }


        const post =
            await Post.findById(req.params.id);


        if (!post) {

            return res.status(404).json({
                message: "Post not found"
            });

        }


        // Check whether this post
        // belongs to the user

        if (
            post.user.toString() !==
            userId
        ) {

            return res.status(403).json({
                message:
                    "You can only delete your own posts"
            });

        }


        await Post.findByIdAndDelete(
            req.params.id
        );


        res.json({

            message:
                "Post deleted successfully"

        });


    } catch (error) {

        console.error(
            "Delete post error:",
            error
        );

        res.status(500).json({
            message: "Server error"
        });

    }

});


module.exports = router;