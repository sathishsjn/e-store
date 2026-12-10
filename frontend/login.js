
// ROLE SELECTION
const roleButtons = document.querySelectorAll(".role-btn");
const userRole = document.getElementById("userRole");
const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");
const registerLink = document.getElementById("registerLink");

let selectedRole = "customer";

// Switch between Customer and Admin
roleButtons.forEach(button => {
    button.addEventListener("click", () => {
        roleButtons.forEach(btn => btn.classList.remove("active"));

        button.classList.add("active");

        selectedRole = button.dataset.role;
        userRole.value = selectedRole;

        loginMessage.textContent = "";

        if (selectedRole === "admin") {
            registerLink.parentElement.style.display = "none";
        } else {
            registerLink.parentElement.style.display = "block";
        }
    });
});

// DISPLAY MESSAGE
function showMessage(message, color) {
    loginMessage.textContent = message;
    loginMessage.style.color = color;
}

// LOGIN FORM
loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    if (!email || !password) {
        showMessage("Please fill all fields.", "red");
        return;
    }

    const submitButton = loginForm.querySelector('button[type="submit"]');

    try {
        submitButton.disabled = true;
        submitButton.textContent = "Signing in...";

        const response = await fetch(
            "http://localhost:3000/api/auth/login",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "include",
                body: JSON.stringify({
                    email,
                    password,
                    role: selectedRole
                })
            }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
            showMessage(result.message || "Login failed.", "red");
            submitButton.disabled = false;
            submitButton.textContent = "Login";
            return;
        }

        showMessage("Login successful! Redirecting...", "#218c45");

        // ROLE-BASED REDIRECT
        if (result.user.role === "admin") {
            window.location.replace("admin.html");
        } else if (result.user.role === "customer") {
            window.location.replace("customer.html");
        } else {
            throw new Error("Invalid user role.");
        }

    } catch (error) {
        console.error("Login Error:", error);

        showMessage(
            error.message || "Unable to connect to server. Please try again.",
            "red"
        );

        submitButton.disabled = false;
        submitButton.textContent = "Login";
    }
});
