
// HIDE DASHBOARD UNTIL SESSION VERIFICATION
document.documentElement.style.visibility = "hidden";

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
                credentials: "include",
                cache: "no-store"
            }
        );

        const result = await response.json();

        if (
            !response.ok ||
            !result.success ||
            !result.user ||
            result.user.role !== "customer"
        ) {
            window.location.replace("login.html");
            return false;
        }

        welcomeUser.textContent = `Welcome, ${result.user.fullName}`;

        userDetails.textContent = "";

        const name = document.createElement("strong");
        name.textContent = "Name: ";

        const email = document.createElement("strong");
        email.textContent = "Email: ";

        const account = document.createElement("strong");
        account.textContent = "Account Type: ";

        userDetails.append(
            name,
            document.createTextNode(result.user.fullName),
            document.createElement("br"),
            document.createElement("br"),
            email,
            document.createTextNode(result.user.email),
            document.createElement("br"),
            document.createElement("br"),
            account,
            document.createTextNode("Customer")
        );

        return true;

    } catch (error) {
        console.error("Session Error:", error);
        window.location.replace("login.html");
        return false;
    }
}

// CUSTOMER LOGOUT
logoutBtn.addEventListener("click", async () => {
    const confirmLogout = confirm("Are you sure you want to logout?");

    if (!confirmLogout) return;

    logoutBtn.disabled = true;
    logoutBtn.textContent = "Logging out...";

    try {
        const response = await fetch(
            "http://localhost:3000/api/auth/logout",
            {
                method: "POST",
                credentials: "include"
            }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || "Logout failed");
        }

        window.location.replace("login.html");

    } catch (error) {
        console.error("Logout Error:", error);
        alert(error.message || "Unable to connect to server.");

        logoutBtn.disabled = false;
        logoutBtn.textContent = "Logout";
    }
});

// INITIAL SESSION VERIFICATION
(async function () {
    const isCustomer = await checkCustomerSession();

    if (isCustomer) {
        document.documentElement.style.visibility = "visible";
    }
})();

// RECHECK SESSION WHEN RETURNING TO PAGE
window.addEventListener("pageshow", async function (event) {
    if (event.persisted) {
        document.documentElement.style.visibility = "hidden";

        const isCustomer = await checkCustomerSession();

        if (isCustomer) {
            document.documentElement.style.visibility = "visible";
        }
    }
});
