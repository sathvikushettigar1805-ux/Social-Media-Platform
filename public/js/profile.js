let currentUser = null;
let profileUserId = null;
let isFollowing = false;

// ==========================
// GET CURRENT USER
// ==========================

async function getCurrentUser() {
    try {
        const response = await fetch("/api/auth/me");

        if (!response.ok) {
            window.location.href = "login.html";
            return false;
        }

        const data = await response.json();

        currentUser = data.user;

        console.log("Current user:", currentUser);

        return true;

    } catch (error) {
        console.error("Authentication error:", error);
        window.location.href = "login.html";
        return false;
    }
}

// ==========================
// LOAD PROFILE
// ==========================

async function loadProfile() {

    const urlParams = new URLSearchParams(
        window.location.search
    );

    const requestedUserId = urlParams.get("id");

    const userId =
        requestedUserId || currentUser.id;

    console.log("Loading profile:", userId);

    try {

        const response = await fetch(
            `/api/profile/${userId}`
        );

        const data = await response.json();

        console.log("Profile response:", data);

        if (!response.ok) {
            console.error(data.message);
            return;
        }

        profileUserId = data.user.id;

        // ==========================
        // PROFILE INFORMATION
        // ==========================

        document.getElementById("profileName").textContent =
            data.user.name;

        document.getElementById("profileEmail").textContent =
            data.user.email;

        document.getElementById("profileBio").textContent =
            data.user.bio || "No bio added yet.";

        // ==========================
        // PROFILE PICTURE
        // ==========================

        const profileImage =
            document.getElementById("profileImage");

        if (profileImage) {

            if (data.user.profilePicture) {

                profileImage.src =
                    data.user.profilePicture;

            } else {

                profileImage.src =
                    "/images/default-profile.png";
            }
        }

        // ==========================
        // FOLLOW / EDIT BUTTON
        // ==========================

        const followBtn =
            document.getElementById("followBtn");

        const editProfileBtn =
            document.getElementById("editProfileBtn");

        if (
            String(currentUser.id) ===
            String(data.user.id)
        ) {

            // Own profile

            if (followBtn) {
                followBtn.style.display = "none";
            }

            if (editProfileBtn) {
                editProfileBtn.style.display =
                    "inline-block";
            }

        } else {

            // Other user's profile

            if (followBtn) {
                followBtn.style.display =
                    "inline-block";
            }

            if (editProfileBtn) {
                editProfileBtn.style.display =
                    "none";
            }

            isFollowing =
                data.user.followers.some(
                    id =>
                        String(id) ===
                        String(currentUser.id)
                );

            updateFollowButton();

            if (followBtn) {

                followBtn.onclick =
                    async () => {

                        await toggleFollow();

                    };
            }
        }

        // ==========================
        // PROFILE STATS
        // ==========================

        document.getElementById("postCount").textContent =
    data.postCount || 0;

document.getElementById("followersCount").textContent =
    Array.isArray(data.user.followers)
        ? data.user.followers.length
        : 0;

document.getElementById("followingCount").textContent =
    Array.isArray(data.user.following)
        ? data.user.following.length
        : 0;

console.log("Followers:", data.user.followers);
console.log("Following:", data.user.following);

        // ==========================
        // POSTS
        // ==========================

        const profilePosts =
            document.getElementById("profilePosts");

        profilePosts.innerHTML = "";

        if (
            !data.posts ||
            data.posts.length === 0
        ) {

            profilePosts.innerHTML =
                "<p>No posts yet.</p>";

            return;
        }

        data.posts.forEach(post => {

            const postElement =
                document.createElement("div");

            postElement.className =
                "post-card";

            postElement.innerHTML = `

                <div class="post-header">

                    <strong>
                        ${escapeHTML(
                            post.user?.name ||
                            data.user.name
                        )}
                    </strong>

                </div>

                <p class="post-content">

                    ${escapeHTML(
                        post.content || ""
                    )}

                </p>

                <div class="post-footer">

                    <span>
                        ❤️ ${post.likes?.length || 0}
                    </span>

                    <span>
                        💬 ${post.comments?.length || 0}
                    </span>

                </div>

            `;

            profilePosts.appendChild(
                postElement
            );

        });

    } catch (error) {

        console.error(
            "Profile loading error:",
            error
        );
    }
}

// ==========================
// LOGOUT
// ==========================

const logoutBtn =
    document.getElementById("logoutBtn");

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
// UPDATE FOLLOW BUTTON
// ==========================

function updateFollowButton() {

    const followBtn =
        document.getElementById("followBtn");

    if (!followBtn) {
        return;
    }

    if (isFollowing) {

        followBtn.textContent =
            "Following";

        followBtn.classList.add(
            "following"
        );

    } else {

        followBtn.textContent =
            "Follow";

        followBtn.classList.remove(
            "following"
        );
    }
}

// ==========================
// FOLLOW / UNFOLLOW
// ==========================

async function toggleFollow() {

    try {

        const action =
            isFollowing
                ? "unfollow"
                : "follow";

        const response =
            await fetch(
                `/api/follow/${profileUserId}/${action}`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify({
                        userId:
                            currentUser.id
                    })
                }
            );

        const data =
            await response.json();

        if (!response.ok) {

            alert(
                data.message ||
                "Unable to update follow status."
            );

            return;
        }

        isFollowing =
            !isFollowing;

        updateFollowButton();

        document.getElementById(
            "followersCount"
        ).textContent =
            data.followersCount;

    } catch (error) {

        console.error(
            "Follow error:",
            error
        );
    }
}

// ==========================
// EDIT PROFILE ELEMENTS
// ==========================

const editProfileBtn =
    document.getElementById(
        "editProfileBtn"
    );

const editProfileForm =
    document.getElementById(
        "editProfileForm"
    );

const editName =
    document.getElementById(
        "editName"
    );

const editBio =
    document.getElementById(
        "editBio"
    );

const successPopup =
    document.getElementById(
        "successPopup"
    );

const successPopupOk =
    document.getElementById(
        "successPopupOk"
    );

const editProfilePicture =
    document.getElementById(
        "editProfilePicture"
    );

const saveProfileBtn =
    document.getElementById(
        "saveProfileBtn"
    );

const cancelEditBtn =
    document.getElementById(
        "cancelEditBtn"
    );

const editProfileMessage =
    document.getElementById(
        "editProfileMessage"
    );

// ==========================
// OPEN EDIT PROFILE
// ==========================

if (editProfileBtn) {

    editProfileBtn.addEventListener(
        "click",
        () => {

            if (
                String(currentUser.id) !==
                String(profileUserId)
            ) {
                return;
            }

            editName.value =
                document.getElementById(
                    "profileName"
                ).textContent;

            const currentBio =
                document.getElementById(
                    "profileBio"
                ).textContent;

            editBio.value =
                currentBio ===
                "No bio added yet."
                    ? ""
                    : currentBio;

            editProfileForm.style.display =
                "block";

            editProfileBtn.style.display =
                "none";

            editProfileMessage.textContent =
                "";
        }
    );
}

// ==========================
// CANCEL EDIT
// ==========================

if (cancelEditBtn) {

    cancelEditBtn.addEventListener(
        "click",
        () => {

            editProfileForm.style.display =
                "none";

            editProfileBtn.style.display =
                "inline-block";

            editProfileMessage.textContent =
                "";
        }
    );
}

// ==========================
// SAVE PROFILE
// ==========================

if (saveProfileBtn) {

    saveProfileBtn.addEventListener(
        "click",
        async () => {

            const name =
                editName.value.trim();

            const bio =
                editBio.value.trim();

            if (!name) {

                editProfileMessage.textContent =
                    "Name cannot be empty.";

                return;
            }

            try {

                const formData =
                    new FormData();

                formData.append(
                    "name",
                    name
                );

                formData.append(
                    "bio",
                    bio
                );

                if (
                    editProfilePicture &&
                    editProfilePicture.files.length > 0
                ) {

                    formData.append(
                        "profilePicture",
                        editProfilePicture.files[0]
                    );
                }

                const response =
                    await fetch(
                        `/api/profile/${currentUser.id}`,
                        {
                            method: "PUT",
                            body: formData
                        }
                    );

                const data =
                    await response.json();

                console.log(
                    "Update profile response:",
                    data
                );

                if (!response.ok) {

                    editProfileMessage.textContent =
                        data.message ||
                        "Unable to update profile.";

                    return;
                }

                // Update name

                document.getElementById(
                    "profileName"
                ).textContent =
                    data.user.name;

                // Update bio

                document.getElementById(
                    "profileBio"
                ).textContent =
                    data.user.bio ||
                    "No bio added yet.";

                // Update picture

                const profileImage =
                    document.getElementById(
                        "profileImage"
                    );

                if (
                    profileImage &&
                    data.user.profilePicture
                ) {

                    profileImage.src =
                        data.user.profilePicture;
                }

                // Clear file input

                if (editProfilePicture) {
                    editProfilePicture.value = "";
                }

                // Close form

                editProfileForm.style.display =
                    "none";

                editProfileBtn.style.display =
                    "inline-block";

                editProfileMessage.textContent =
                    "";

                // Success popup

                if (successPopup) {

                    successPopup.style.display =
                        "flex";
                }

            } catch (error) {

                console.error(
                    "Profile update error:",
                    error
                );

                editProfileMessage.textContent =
                    "Unable to update profile.";
            }
        }
    );
}

// ==========================
// SUCCESS POPUP
// ==========================

if (successPopupOk) {

    successPopupOk.addEventListener(
        "click",
        () => {

            successPopup.style.display =
                "none";

        }
    );
}

// ==========================
// ESCAPE HTML
// ==========================

function escapeHTML(value) {

    const div =
        document.createElement("div");

    div.textContent =
        value ?? "";

    return div.innerHTML;
}

// ==========================
// FOLLOWERS / FOLLOWING
// ==========================

const followersStat =
    document.getElementById(
        "followersStat"
    );

const followingStat =
    document.getElementById(
        "followingStat"
    );

const usersPopup =
    document.getElementById(
        "usersPopup"
    );

const usersPopupTitle =
    document.getElementById(
        "usersPopupTitle"
    );

const usersList =
    document.getElementById(
        "usersList"
    );

const usersPopupClose =
    document.getElementById(
        "usersPopupClose"
    );

// ==========================
// SHOW USERS
// ==========================

async function showUsers(type) {

    if (!profileUserId) {

        console.error(
            "Profile user ID is missing."
        );

        return;
    }

    usersPopupTitle.textContent =
        type === "followers"
            ? "Followers"
            : "Following";

    usersList.innerHTML =
        "<p>Loading...</p>";

    usersPopup.style.display =
        "flex";

    try {

        const response =
            await fetch(
                `/api/profile/${profileUserId}/users/${type}`
            );

        const data =
            await response.json();

        console.log(
            `${type} response:`,
            data
        );

        if (!response.ok) {

            usersList.innerHTML =
                `<p>${
                    data.message ||
                    "Unable to load users."
                }</p>`;

            return;
        }

        usersList.innerHTML = "";

        if (
            !Array.isArray(data) ||
            data.length === 0
        ) {

            usersList.innerHTML =
                `<p>No ${type} yet.</p>`;

            return;
        }

        data.forEach(user => {

            const userElement =
                document.createElement("div");

            userElement.className =
                "popup-user";

            const picture =
                user.profilePicture
                    ? user.profilePicture
                    : "/images/default-profile.png";

            userElement.innerHTML = `

                <img
                    src="${picture}"
                    alt="Profile Picture"
                    class="popup-user-picture"
                >

                <div class="popup-user-info">

                    <strong>
                        ${escapeHTML(
                            user.name ||
                            "User"
                        )}
                    </strong>

                    <span>
                        ${escapeHTML(
                            user.email ||
                            ""
                        )}
                    </span>

                </div>

            `;

            userElement.addEventListener(
                "click",
                () => {

                    window.location.href =
                        `profile.html?id=${user._id}`;

                }
            );

            usersList.appendChild(
                userElement
            );
        });

    } catch (error) {

        console.error(
            "Load users error:",
            error
        );

        usersList.innerHTML =
            "<p>Unable to load users.</p>";
    }
}

// ==========================
// FOLLOWERS CLICK
// ==========================

if (followersStat) {

    followersStat.addEventListener(
        "click",
        () => {

            showUsers("followers");

        }
    );
}

// ==========================
// FOLLOWING CLICK
// ==========================

if (followingStat) {

    followingStat.addEventListener(
        "click",
        () => {

            showUsers("following");

        }
    );
}

// ==========================
// CLOSE USERS POPUP
// ==========================

if (usersPopupClose) {

    usersPopupClose.addEventListener(
        "click",
        () => {

            usersPopup.style.display =
                "none";

        }
    );
}

// ==========================
// CLOSE POPUP OUTSIDE
// ==========================

if (usersPopup) {

    usersPopup.addEventListener(
        "click",
        event => {

            if (
                event.target ===
                usersPopup
            ) {

                usersPopup.style.display =
                    "none";
            }
        }
    );
}

// ==========================
// INITIALIZE PROFILE
// ==========================

async function initializeProfile() {

    console.log(
        "Initializing profile..."
    );

    const authenticated =
        await getCurrentUser();

    if (!authenticated) {
        return;
    }

    await loadProfile();
}

initializeProfile();