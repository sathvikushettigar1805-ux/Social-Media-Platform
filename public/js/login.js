const loginForm = document.getElementById("loginForm");
const message = document.getElementById("message");

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    try {

        const response = await fetch("/api/auth/login", {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                email,
                password
            })
        });

        const data = await response.json();

        if (response.ok) {

            message.textContent = data.message;
            message.className = "success";

            setTimeout(() => {
                window.location.href = "index.html";
            }, 1000);

        } else {

            message.textContent = data.message;
            message.className = "error";

        }

    } catch (error) {

        console.error("Login error:", error);

        message.textContent = "Unable to connect to server.";
        message.className = "error";
    }
});