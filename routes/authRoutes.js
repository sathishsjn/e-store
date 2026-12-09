
const express = require("express");
const router = express.Router();

const authController = require("../controllers/authController");

// CUSTOMER REGISTRATION
router.post("/register", authController.register);

// USER LOGIN
router.post("/login", authController.login);

// CHECK LOGIN SESSION
router.get("/me", authController.getCurrentUser);

// USER LOGOUT
router.post("/logout", authController.logout);

module.exports = router;
