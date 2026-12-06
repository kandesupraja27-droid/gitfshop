
const API_URL = "https://gitfshop.onrender.com/api/auth/admin-login";

document.getElementById("admin-login-form").addEventListener(
    "submit",
    async function(event) {

        event.preventDefault();

        const email = document.getElementById("admin-email").value.trim();
        const password = document.getElementById("admin-password").value;

        const error = document.getElementById("login-error");

        error.textContent = "Checking login...";

        try {

            const response = await fetch(API_URL, {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    email: email,
                    password: password
                })
            });

            const data = await response.json();

            if (!response.ok) {
                error.textContent = data.message || "Invalid login.";
                return;
            }

            localStorage.setItem("giftifyAdminToken", data.token);

            localStorage.setItem(
                "giftifyAdmin",
                JSON.stringify(data.admin)
            );

            sessionStorage.setItem("giftifyAdminLoggedIn", "true");

            window.location.href = "admin.html";

        } catch (err) {

            error.textContent = "Cannot connect to the backend. Please try again.";

        }

    }
);
