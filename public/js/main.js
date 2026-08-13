let currentUser = null;
let deletePostId = null;


// ==========================
// GET CURRENT USER
// ==========================

async function getCurrentUser() {

    try {

        const response =
            await fetch("/api/auth/me");

        if (!response.ok) {

            window.location.href =
                "login.html";

            return false;
        }


        const data =
            await response.json();


        currentUser =
            data.user;


        console.log(
            "Logged in user:",
            currentUser
        );


        return true;


    } catch (error) {

        console.error(
            "Authentication error:",
            error
        );


        window.location.href =
            "login.html";


        return false;

    }

}


// ==========================
// INITIALIZE PAGE
// ==========================

document.addEventListener(
    "DOMContentLoaded",
    async () => {

        console.log(
            "SocialConnect main.js loaded"
        );


        // ==========================
        // GET HTML ELEMENTS
        // ==========================

        const postsContainer =
            document.getElementById(
                "postsContainer"
            );


        const postBtn =
            document.getElementById(
                "postBtn"
            );


        const postContent =
            document.getElementById(
                "postContent"
            );


        const postMessage =
            document.getElementById(
                "postMessage"
            );


        const logoutBtn =
            document.getElementById(
                "logoutBtn"
            );


        const userSearch =
            document.getElementById(
                "userSearch"
            );


        const searchResults =
            document.getElementById(
                "searchResults"
            );


        // ==========================
        // DELETE POPUP ELEMENTS
        // ==========================

        const deletePopup =
            document.getElementById(
                "deletePopup"
            );


        const deleteCancelBtn =
            document.getElementById(
                "deleteCancelBtn"
            );


        const deleteConfirmBtn =
            document.getElementById(
                "deleteConfirmBtn"
            );


        // ==========================
        // CHECK LOGIN
        // ==========================

        const authenticated =
            await getCurrentUser();


        if (!authenticated) {

            return;

        }


        // ==========================
        // LOAD POSTS
        // ==========================

        async function loadPosts() {

            if (!postsContainer) {

                console.error(
                    "postsContainer not found."
                );

                return;

            }


            try {

                postsContainer.innerHTML =
                    "<p>Loading posts...</p>";


                const response =
                    await fetch(
                        "/api/posts"
                    );


                if (!response.ok) {

                    throw new Error(
                        "Failed to load posts"
                    );

                }


                const posts =
                    await response.json();


                postsContainer.innerHTML =
                    "";


                if (
                    !Array.isArray(posts) ||
                    posts.length === 0
                ) {

                    postsContainer.innerHTML =
                        "<p>No posts yet. Be the first to post!</p>";

                    return;

                }


                posts.forEach(post => {

                    const postElement =
                        document.createElement(
                            "div"
                        );


                    postElement.className =
                        "post-card";


                    const postUserId =
                        post.user?._id ||
                        post.user?.id;


                    const currentUserId =
                        currentUser.id ||
                        currentUser._id;


                    const isOwner =
                        String(postUserId) ===
                        String(currentUserId);


                    postElement.innerHTML = `

                        <div class="post-header">

    <div class="post-user">

        <img
            class="post-profile-picture"
            src="${
                post.user?.profilePicture ||
                '/images/default-profile.png'
            }"
            alt="Profile Picture"
        >

        <strong>
            ${escapeHTML(
                post.user?.name || "User"
            )}
        </strong>

    </div>

</div>


                        <p class="post-content">

                            ${escapeHTML(
                                post.content ||
                                ""
                            )}

                        </p>


                        <div class="post-footer">


                            <button
                                class="like-btn"
                                type="button"
                            >

                                ❤️ ${
                                    post.likes?.length ||
                                    0
                                }

                            </button>


                            <span>

                                💬 ${
                                    post.comments?.length ||
                                    0
                                }

                            </span>


                            ${
                                isOwner
                                ?
                                `
                                <button
                                    class="delete-btn"
                                    type="button"
                                >
                                    🗑️ Delete
                                </button>
                                `
                                :
                                ""
                            }


                        </div>


                        <!-- COMMENTS -->

                        <div class="comments-section">


                            <div class="comments-list">

                                ${
                                    !post.comments ||
                                    post.comments.length === 0

                                    ?

                                    "<p class='no-comments'>No comments yet.</p>"

                                    :

                                    post.comments
                                        .map(
                                            comment => `

                                                <div class="comment">

                                                    <strong>
                                                        ${escapeHTML(
                                                            comment.user?.name ||
                                                            "User"
                                                        )}
                                                    </strong>

                                                    <span>
                                                        ${escapeHTML(
                                                            comment.text ||
                                                            ""
                                                        )}
                                                    </span>

                                                </div>

                                            `
                                        )
                                        .join("")
                                }

                            </div>


                            <!-- COMMENT FORM -->

                            <div class="comment-form">


                                <input
                                    type="text"
                                    class="comment-input"
                                    placeholder="Write a comment..."
                                >


                                <button
                                    class="comment-btn"
                                    type="button"
                                >
                                    Comment
                                </button>


                            </div>


                        </div>

                    `;


                    postsContainer.appendChild(
                        postElement
                    );


                    // ==========================
                    // LIKE BUTTON
                    // ==========================

                    const likeButton =
                        postElement.querySelector(
                            ".like-btn"
                        );


                    if (likeButton) {

                        likeButton.addEventListener(
                            "click",
                            () => {

                                likePost(
                                    post._id
                                );

                            }
                        );

                    }


                    // ==========================
                    // DELETE BUTTON
                    // ==========================

                    const deleteButton =
                        postElement.querySelector(
                            ".delete-btn"
                        );


                    if (deleteButton) {

                        deleteButton.addEventListener(
                            "click",
                            () => {

                                deletePostId =
                                    post._id;


                                if (deletePopup) {

                                    deletePopup.style.display =
                                        "flex";

                                }

                            }
                        );

                    }


                    // ==========================
                    // COMMENT BUTTON
                    // ==========================

                    const commentButton =
                        postElement.querySelector(
                            ".comment-btn"
                        );


                    const commentInput =
                        postElement.querySelector(
                            ".comment-input"
                        );


                    if (
                        commentButton &&
                        commentInput
                    ) {

                        commentButton.addEventListener(
                            "click",
                            () => {

                                addComment(
                                    post._id,
                                    commentInput.value
                                );

                            }
                        );

                    }

                });


            } catch (error) {

                console.error(
                    "Error loading posts:",
                    error
                );


                postsContainer.innerHTML =
                    "<p>Unable to load posts. Please refresh the page.</p>";

            }

        }


        // ==========================
        // CLOSE DELETE POPUP
        // ==========================

        function closeDeletePopup() {

            if (deletePopup) {

                deletePopup.style.display =
                    "none";

            }


            deletePostId = null;

        }


        // ==========================
        // CANCEL DELETE
        // ==========================

        if (deleteCancelBtn) {

            deleteCancelBtn.addEventListener(
                "click",
                () => {

                    closeDeletePopup();

                }
            );

        }


        // ==========================
        // CONFIRM DELETE
        // ==========================

        if (deleteConfirmBtn) {

            deleteConfirmBtn.addEventListener(
                "click",
                async () => {

                    if (!deletePostId) {

                        return;

                    }


                    try {

                        deleteConfirmBtn.disabled =
                            true;


                        deleteConfirmBtn.textContent =
                            "Deleting...";


                        const userId =
                            currentUser.id ||
                            currentUser._id;


                        const response =
                            await fetch(
                                `/api/posts/${deletePostId}`,
                                {
                                    method: "DELETE",

                                    headers: {
                                        "Content-Type":
                                            "application/json"
                                    },

                                    body: JSON.stringify({
                                        userId:
                                            userId
                                    })
                                }
                            );


                        const data =
                            await response.json();


                        if (!response.ok) {

                            alert(
                                data.message ||
                                "Unable to delete post."
                            );

                            return;

                        }


                        // Close popup

                        closeDeletePopup();


                        // Reload posts

                        await loadPosts();


                    } catch (error) {

                        console.error(
                            "Delete post error:",
                            error
                        );


                        alert(
                            "Unable to delete post. Please try again."
                        );


                    } finally {

                        deleteConfirmBtn.disabled =
                            false;


                        deleteConfirmBtn.textContent =
                            "Delete";

                    }

                }
            );

        }


        // ==========================
        // LIKE / UNLIKE POST
        // ==========================

        async function likePost(postId) {

            try {

                const userId =
                    currentUser.id ||
                    currentUser._id;


                const response =
                    await fetch(
                        `/api/posts/${postId}/like`,
                        {
                            method: "POST",

                            headers: {
                                "Content-Type":
                                    "application/json"
                            },

                            body: JSON.stringify({
                                userId:
                                    userId
                            })
                        }
                    );


                const data =
                    await response.json();


                if (response.ok) {

                    await loadPosts();

                } else {

                    console.error(
                        data.message
                    );

                }


            } catch (error) {

                console.error(
                    "Like error:",
                    error
                );

            }

        }


        // ==========================
        // ADD COMMENT
        // ==========================

        async function addComment(
            postId,
            text
        ) {

            text =
                text.trim();


            if (!text) {

                return;

            }


            try {

                const userId =
                    currentUser.id ||
                    currentUser._id;


                const response =
                    await fetch(
                        `/api/posts/${postId}/comments`,
                        {
                            method: "POST",

                            headers: {
                                "Content-Type":
                                    "application/json"
                            },

                            body: JSON.stringify({
                                userId:
                                    userId,

                                text:
                                    text
                            })
                        }
                    );


                const data =
                    await response.json();


                if (response.ok) {

                    await loadPosts();

                } else {

                    console.error(
                        data.message
                    );

                }


            } catch (error) {

                console.error(
                    "Comment error:",
                    error
                );

            }

        }


        // ==========================
        // CREATE POST
        // ==========================

        if (postBtn) {

            postBtn.addEventListener(
                "click",
                async () => {

                    const content =
                        postContent.value.trim();


                    if (!content) {

                        postMessage.textContent =
                            "Please write something before posting.";

                        postMessage.className =
                            "error";

                        return;

                    }


                    try {

                        const userId =
                            currentUser.id ||
                            currentUser._id;


                        const response =
                            await fetch(
                                "/api/posts",
                                {
                                    method: "POST",

                                    headers: {
                                        "Content-Type":
                                            "application/json"
                                    },

                                    body: JSON.stringify({
                                        userId:
                                            userId,

                                        content:
                                            content
                                    })
                                }
                            );


                        const data =
                            await response.json();


                        if (response.ok) {

                            postMessage.textContent =
                                "Post created successfully!";

                            postMessage.className =
                                "success";


                            postContent.value =
                                "";


                            await loadPosts();


                        } else {

                            postMessage.textContent =
                                data.message ||
                                "Unable to create post.";

                            postMessage.className =
                                "error";

                        }


                    } catch (error) {

                        console.error(
                            "Create post error:",
                            error
                        );


                        postMessage.textContent =
                            "Unable to create post.";

                        postMessage.className =
                            "error";

                    }

                }
            );

        }


        // ==========================
        // LOGOUT
        // ==========================

        if (logoutBtn) {

            logoutBtn.addEventListener(
                "click",
                async () => {

                    try {

                        await fetch(
                            "/api/auth/logout",
                            {
                                method: "POST"
                            }
                        );


                        window.location.href =
                            "login.html";


                    } catch (error) {

                        console.error(
                            "Logout error:",
                            error
                        );


                        window.location.href =
                            "login.html";

                    }

                }
            );

        }


        // ==========================
        // USER SEARCH
        // ==========================

        if (
            userSearch &&
            searchResults
        ) {

            userSearch.addEventListener(
                "input",
                async () => {

                    const query =
                        userSearch.value.trim();


                    if (!query) {

                        searchResults.innerHTML =
                            "";

                        return;

                    }


                    try {

                        const response =
                            await fetch(
                                `/api/users/search?q=${encodeURIComponent(query)}`
                            );


                        if (!response.ok) {

                            throw new Error(
                                "Search request failed"
                            );

                        }


                        const users =
                            await response.json();


                        searchResults.innerHTML =
                            "";


                        if (
                            !Array.isArray(users) ||
                            users.length === 0
                        ) {

                            searchResults.innerHTML = `

                                <div class="search-user">

                                    <span>
                                        No users found.
                                    </span>

                                </div>

                            `;

                            return;

                        }


                        users.forEach(user => {

                            const userElement =
                                document.createElement(
                                    "div"
                                );


                            userElement.className =
                                "search-user";


                            userElement.innerHTML = `

                                <strong>
                                    ${escapeHTML(
                                        user.name
                                    )}
                                </strong>

                                <span>
                                    ${escapeHTML(
                                        user.email
                                    )}
                                </span>

                            `;


                            userElement.addEventListener(
                                "click",
                                () => {

                                    window.location.href =
                                        `profile.html?id=${user._id}`;

                                }
                            );


                            searchResults.appendChild(
                                userElement
                            );

                        });


                    } catch (error) {

                        console.error(
                            "User search error:",
                            error
                        );


                        searchResults.innerHTML = `

                            <div class="search-user">

                                <span>
                                    Search failed. Please try again.
                                </span>

                            </div>

                        `;

                    }

                }
            );

        }


        // ==========================
        // ESCAPE HTML
        // ==========================

        function escapeHTML(value) {

            const div =
                document.createElement(
                    "div"
                );


            div.textContent =
                value ?? "";


            return div.innerHTML;

        }


        // ==========================
        // START PAGE
        // ==========================

        await loadPosts();

    }
);