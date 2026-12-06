
const API_URL = "https://gitfshop.onrender.com/api/auth";

// Switch to Login
function showLogin() {
    document.getElementById("register-form")
        .classList.add("hidden");

    document.getElementById("login-form")
        .classList.remove("hidden");
}

// Switch to Registration
function showRegister() {
    document.getElementById("login-form")
        .classList.add("hidden");

    document.getElementById("register-form")
        .classList.remove("hidden");
}


// CUSTOMER REGISTRATION
document.getElementById("registration")
    .addEventListener("submit", async function(event) {

        event.preventDefault();

        const name = document.getElementById("reg-name").value.trim();
        const email = document.getElementById("reg-email").value.trim();
        const password = document.getElementById("reg-password").value;

        try {
            const response = await fetch(`${API_URL}/register`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name,
                    email,
                    password
                })
            });

            const data = await response.json();

            if (!response.ok) {
                alert(data.message || "Registration failed.");
                return;
            }

            alert(data.message);

            document.getElementById("registration").reset();

            showLogin();

        } catch (error) {
            alert("Unable to connect to the server. Please try again.");
            console.error("Registration error:", error);
        }
    });


// CUSTOMER LOGIN
document.getElementById("login")
    .addEventListener("submit", async function(event) {

        event.preventDefault();

        const email = document.getElementById("login-email").value.trim();
        const password = document.getElementById("login-password").value;

        try {
            const response = await fetch(`${API_URL}/login`, {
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

            if (!response.ok) {
                alert(data.message || "Invalid email or password.");
                return;
            }

            // Save login information
            localStorage.setItem("giftifyToken", data.token);

            localStorage.setItem(
                "giftifyCurrentUser",
                JSON.stringify(data.user)
            );

            alert("Welcome to Giftify, " + data.user.name + "!");

            window.location.href = "index.html";

        } catch (error) {
            alert("Unable to connect to the server. Please try again.");
            console.error("Login error:", error);
        }
    });

function logout() {
    localStorage.removeItem("giftifyToken");
    localStorage.removeItem("giftifyCurrentUser");

    alert("You have logged out successfully!");

    window.location.href = "login.html";
}

// Display customer login status in the navigation
function updateNavigation() {
    const currentUser = JSON.parse(
        localStorage.getItem("giftifyCurrentUser")
    );

    const loginLink = document.getElementById("login-link");
    const userName = document.getElementById("user-name");
    const logoutLink = document.getElementById("logout-link");

    if (!loginLink || !userName || !logoutLink) {
        return;
    }

    if (currentUser && localStorage.getItem("giftifyToken")) {
        loginLink.style.display = "none";

        userName.textContent = "Hello, " + currentUser.name;
        userName.style.display = "inline";

        logoutLink.style.display = "inline";
    } else {
        loginLink.style.display = "inline";
        userName.style.display = "none";
        logoutLink.style.display = "none";
    }
}

// Customer logout
function logout() {
    localStorage.removeItem("giftifyToken");
    localStorage.removeItem("giftifyCurrentUser");

    alert("You have logged out successfully!");

    window.location.href = "login.html";
}

// Update navigation when page loads
document.addEventListener("DOMContentLoaded", updateNavigation);

function protectCustomerPage() {
    const token = localStorage.getItem("giftifyToken");

    if (!token) {
        alert("Please login before accessing checkout.");

        window.location.href = "login.html";
        return false;
    }

    return true;
}

