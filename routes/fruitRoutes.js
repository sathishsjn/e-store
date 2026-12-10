
const express = require("express");
const router = express.Router();

const fruitController = require("../controllers/fruitController");
const upload = require("../middlewares/uploadMiddleware");


const {
    validateFruit,
    validateFruitId,
    checkValidation
} = require("../validators/fruitValidator");

const {
    requireAdmin
} = require("../middlewares/authMiddleware");

router.get("/search", fruitController.searchFruits);

// GET fruits with pagination
router.get("/pagination", fruitController.getFruitsWithPagination);

// SORT fruits by price
router.get("/sort", fruitController.sortFruits);

// GET all fruits
router.get("/", fruitController.getAllFruits);

// GET fruit by ID
router.get(
    "/:id",
    validateFruitId,
    checkValidation,
    fruitController.getFruitById
);

// POST new fruit - ADMIN ONLY
router.post(
    "/",
    requireAdmin,
    upload.single("image"),
    validateFruit,
    checkValidation,
    fruitController.addFruit
);

// PUT update fruit - ADMIN ONLY
// PUT update fruit - ADMIN ONLY
router.put(
    "/:id",
    requireAdmin,
    upload.single("image"),
    validateFruitId,
    validateFruit,
    checkValidation,
    fruitController.updateFruit
);

// DELETE fruit - ADMIN ONLY
router.delete(
    "/:id",
    requireAdmin,
    validateFruitId,
    checkValidation,
    fruitController.deleteFruit
);

module.exports = router;
