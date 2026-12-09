
const registerForm = document.getElementById("registerForm");
const registerMessage = document.getElementById("registerMessage");
const registerButton = document.querySelector(".register-submit");

registerForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const fullName = document.getElementById("fullName").value.trim();
    const email = document.getElementById("email").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    // Frontend validation
    if (fullName.length < 3) {
        showMessage("Name must contain at least 3 characters.", "red");
        return;
    }

    if (!/^[0-9]{10}$/.test(phone)) {
        showMessage("Enter a valid 10-digit mobile number.", "red");
        return;
    }

    if (password.length < 8) {
        showMessage("Password must contain at least 8 characters.", "red");
        return;
    }

    if (password !== confirmPassword) {
        showMessage("Passwords do not match.", "red");
        return;
    }

    // Disable button during API request
    registerButton.disabled = true;
    registerButton.textContent = "Creating Account...";

    try {
        const response = await fetch(
            "http://localhost:3000/api/auth/register",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    fullName,
                    email,
                    phone,
                    password,
                    confirmPassword
                })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            showMessage(result.message || "Registration failed.", "red");
            return;
        }

        showMessage(
            "Account created successfully! Redirecting to login...",
            "#218c45"
        );

        registerForm.reset();

        setTimeout(() => {
            window.location.href = "login.html";
        }, 2000);

    } catch (error) {
        console.error("Registration Error:", error);

        showMessage(
            "Unable to connect to server. Please try again.",
            "red"
        );

    } finally {
        registerButton.disabled = false;
        registerButton.textContent = "Create Account";
    }
});

// MESSAGE FUNCTION
function showMessage(message, color) {
    registerMessage.textContent = message;
    registerMessage.style.color = color;
}
