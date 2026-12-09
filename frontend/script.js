
// NAVBAR ACTIVE LINK
const navLinks = document.querySelectorAll(".nav-links a");

navLinks.forEach(link => {
    link.addEventListener("click", function () {
        navLinks.forEach(item => item.classList.remove("active"));

        this.classList.add("active");
    });
});

// LOGIN BUTTON
const loginButton = document.querySelector(".login-button");

loginButton.addEventListener("click", function () {
    window.location.href = "login.html";
});
