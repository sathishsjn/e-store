
const bcrypt = require("bcryptjs");
const User = require("../models/userModel");

// CUSTOMER REGISTRATION
exports.register = async (req, res, next) => {
    try {
        const {
            fullName,
            email,
            phone,
            password,
            confirmPassword
        } = req.body;

        // Check required fields
        if (!fullName || !email || !phone || !password || !confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "All fields are required."
            });
        }

        // Validate name
        if (fullName.trim().length < 3) {
            return res.status(400).json({
                success: false,
                message: "Name must contain at least 3 characters."
            });
        }

        // Validate email
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email.trim())) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid email address."
            });
        }

        // Validate phone
        if (!/^[0-9]{10}$/.test(phone)) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid 10-digit mobile number."
            });
        }

        // Validate password
        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters."
            });
        }

        // Confirm password
        if (password !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "Passwords do not match."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        // Check existing email
        const existingUser = await User.findUserByEmail(normalizedEmail);

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email address is already registered."
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        // Create customer
        const result = await User.createUser(
            fullName.trim(),
            normalizedEmail,
            phone,
            hashedPassword
        );

        return res.status(201).json({
            success: true,
            message: "Customer account created successfully.",
            user: {
                id: result.insertId,
                fullName: fullName.trim(),
                email: normalizedEmail,
                role: "customer"
            }
        });

    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                success: false,
                message: "Email address is already registered."
            });
        }

        next(error);
    }
};


// USER LOGIN
exports.login = async (req, res) => {
    try {
        const { email, password, role } = req.body;

        if (!email || !password || !role) {
            return res.status(400).json({
                success: false,
                message: "Email, password and role are required"
            });
        }

        if (!["admin", "customer"].includes(role)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user role"
            });
        }

        const user = await User.findUserByEmail(email.trim().toLowerCase());

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const passwordMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!passwordMatch || user.role !== role) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        req.session.regenerate((error) => {
            if (error) {
                return res.status(500).json({
                    success: false,
                    message: "Session creation failed"
                });
            }

            req.session.user = {
                id: user.id,
                fullName: user.full_name,
                email: user.email,
                role: user.role
            };

            req.session.save((saveError) => {
                if (saveError) {
                    return res.status(500).json({
                        success: false,
                        message: "Session save failed"
                    });
                }

                return res.status(200).json({
                    success: true,
                    message: "Login successful",
                    user: req.session.user
                });
            });
        });

    } catch (error) {
        console.error("Login Error:", error);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

// CHECK LOGIN SESSION
exports.getCurrentUser = (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({
            success: false,
            message: "Please login first"
        });
    }

    res.status(200).json({
        success: true,
        user: req.session.user
    });
};

// USER LOGOUT
exports.logout = (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            return res.status(500).json({
                success: false,
                message: "Logout failed"
            });
        }

        res.clearCookie("fruitstore.sid");

        return res.status(200).json({
            success: true,
            message: "Logout successful"
        });
    });
};