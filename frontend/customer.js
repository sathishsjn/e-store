
const welcomeUser = document.getElementById("welcomeUser");
const userDetails = document.getElementById("userDetails");
const logoutBtn = document.getElementById("logoutBtn");

// CHECK CUSTOMER SESSION
async function checkCustomerSession() {
    try {
        const response = await fetch(
            "http://localhost:3000/api/auth/me",
            {
                method: "GET",
                credentials: "include"
            }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
            window.location.href = "login.html";
            return;
        }

        // CUSTOMER ROLE CHECK
        if (result.user.role !== "customer") {
            window.location.href = "login.html";
            return;
        }

        welcomeUser.textContent = `Welcome, ${result.user.fullName}`;

        userDetails.innerHTML = `
            <strong>Name:</strong> ${result.user.fullName}<br><br>
            <strong>Email:</strong> ${result.user.email}<br><br>
            <strong>Account Type:</strong> Customer
        `;

    } catch (error) {
        console.error("Session Error:", error);
        userDetails.textContent = "Unable to verify your session.";
    }
}

// CUSTOMER LOGOUT
logoutBtn.addEventListener("click", async () => {
    try {
        const response = await fetch(
            "http://localhost:3000/api/auth/logout",
            {
                method: "POST",
                credentials: "include"
            }
        );

        const result = await response.json();

        if (response.ok && result.success) {
            window.location.href = "login.html";
        } else {
            alert(result.message || "Logout failed");
        }

    } catch (error) {
        console.error("Logout Error:", error);
        alert("Unable to connect to server.");
    }
});

// RUN SESSION CHECK
checkCustomerSession();
