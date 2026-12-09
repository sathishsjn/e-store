
const { body, param, validationResult } = require("express-validator");

// Validate fruit ID
const validateFruitId = [
    param("id")
        .isInt({ min: 1 })
        .withMessage("Fruit ID must be a positive integer")
];

// Validate fruit data
const validateFruit = [
    body("name")
        .trim()
        .notEmpty()
        .withMessage("Fruit name is required")
        .isLength({ max: 100 })
        .withMessage("Fruit name must not exceed 100 characters"),

    body("price")
        .notEmpty()
        .withMessage("Price is required")
        .bail()
        .isFloat({ min: 0 })
        .withMessage("Price must be a valid non-negative number")
];

const checkValidation = (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            errors: errors.array().map(error => ({
                field: error.path,
                message: error.msg
            }))
        });
    }

    next();
};

module.exports = {
    validateFruit,
    validateFruitId,
    checkValidation
};
