
const express = require("express");
const router = express.Router();

const fruitController = require("../controllers/fruitController");

const {
    validateFruit,
    validateFruitId,
    checkValidation
} = require("../validators/fruitValidator");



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

// POST new fruit
router.post(
    "/",
    validateFruit,
    checkValidation,
    fruitController.addFruit
);

// PUT update fruit
router.put(
    "/:id",
    validateFruitId,
    validateFruit,
    checkValidation,
    fruitController.updateFruit
);

// DELETE fruit
router.delete(
    "/:id",
    validateFruitId,
    checkValidation,
    fruitController.deleteFruit
);

module.exports = router;
