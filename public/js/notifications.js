let currentUser = null;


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
// LOAD NOTIFICATIONS
// ==========================

async function loadNotifications() {

    const notificationsList =
        document.getElementById(
            "notificationsList"
        );


    notificationsList.innerHTML =
        `<p class="loading-message">
            Loading notifications...
        </p>`;


    try {

        const response =
            await fetch(
                `/api/notifications/${currentUser.id}`
            );


        const notifications =
            await response.json();


        if (!response.ok) {

            notificationsList.innerHTML =
                `<p>
                    ${notifications.message ||
                    "Unable to load notifications."}
                </p>`;

            return;

        }


        notificationsList.innerHTML = "";


        if (
            !Array.isArray(notifications) ||
            notifications.length === 0
        ) {

            notificationsList.innerHTML =
                `<div class="no-notifications">
                    <div class="no-notifications-icon">
                        🔔
                    </div>

                    <h3>
                        No notifications yet
                    </h3>

                    <p>
                        When someone follows,
                        likes or comments on your
                        posts, you'll see it here.
                    </p>
                </div>`;

            return;

        }


        notifications.forEach(
            notification => {

                const item =
                    document.createElement(
                        "div"
                    );


                item.className =
                    "notification-item";


                if (!notification.read) {

                    item.classList.add(
                        "unread"
                    );

                }


                // ==========================
                // ICON
                // ==========================

                let icon = "🔔";


                if (
                    notification.type ===
                    "follow"
                ) {

                    icon = "👤";

                } else if (
                    notification.type ===
                    "like"
                ) {

                    icon = "❤️";

                } else if (
                    notification.type ===
                    "comment"
                ) {

                    icon = "💬";

                }


                // ==========================
                // SENDER
                // ==========================

                const senderName =
                    notification.sender?.name ||
                    "Someone";


                // ==========================
                // HTML
                // ==========================

                item.innerHTML = `

                    <div class="notification-icon">
                        ${icon}
                    </div>

                    <div class="notification-content">

                        <strong>
                            ${escapeHTML(
                                senderName
                            )}
                        </strong>

                        <p>
                            ${escapeHTML(
                                notification.message
                            )}
                        </p>

                        <small>
                            ${formatDate(
                                notification.createdAt
                            )}
                        </small>

                    </div>

                `;


                // ==========================
                // CLICK NOTIFICATION
                // ==========================

                item.addEventListener(
                    "click",
                    async () => {

                        if (
                            !notification.read
                        ) {

                            await markAsRead(
                                notification._id
                            );

                        }


                        // If notification
                        // belongs to a post,
                        // open home page.

                        if (
                            notification.post
                        ) {

                            window.location.href =
                                "index.html";

                        } else {

                            window.location.href =
                                `profile.html?id=${notification.sender._id}`;

                        }

                    }
                );


                notificationsList.appendChild(
                    item
                );

            }
        );


    } catch (error) {

        console.error(
            "Notification loading error:",
            error
        );


        notificationsList.innerHTML =
            `<p>
                Unable to load notifications.
            </p>`;

    }

}


// ==========================
// MARK ONE AS READ
// ==========================

async function markAsRead(
    notificationId
) {

    try {

        await fetch(
            `/api/notifications/${notificationId}/read`,
            {
                method: "PUT"
            }
        );

    } catch (error) {

        console.error(
            "Mark notification read error:",
            error
        );

    }

}


// ==========================
// MARK ALL AS READ
// ==========================

async function markAllAsRead() {

    try {

        const response =
            await fetch(
                `/api/notifications/user/${currentUser.id}/read-all`,
                {
                    method: "PUT"
                }
            );


        if (!response.ok) {

            return;

        }


        await loadNotifications();


    } catch (error) {

        console.error(
            "Mark all read error:",
            error
        );

    }

}


// ==========================
// LOGOUT
// ==========================

const logoutBtn =
    document.getElementById(
        "logoutBtn"
    );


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
// MARK ALL BUTTON
// ==========================

const markAllReadBtn =
    document.getElementById(
        "markAllReadBtn"
    );


if (markAllReadBtn) {

    markAllReadBtn.addEventListener(
        "click",
        markAllAsRead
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
// FORMAT DATE
// ==========================

function formatDate(dateString) {

    if (!dateString) {

        return "";

    }


    const date =
        new Date(dateString);


    return date.toLocaleString();

}


// ==========================
// INITIALIZE
// ==========================

async function initializeNotifications() {

    const authenticated =
        await getCurrentUser();


    if (!authenticated) {

        return;

    }


    await loadNotifications();

}


initializeNotifications();