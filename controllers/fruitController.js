
const Fruit = require("../models/fruitModel");

const fs = require("fs");
const path = require("path");

// GET all fruits
exports.getAllFruits = async (req, res) => {
    try {
        const fruits = await Fruit.getAllFruits();
        res.json(fruits);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// GET fruit by ID
exports.getFruitById = async (req, res) => {
    try {
        const fruits = await Fruit.getFruitById(req.params.id);

        if (fruits.length === 0) {
            return res.status(404).json({ message: "Fruit not found" });
        }

        res.json(fruits[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// POST new fruit

// POST new fruit with image
exports.addFruit = async (req, res) => {
    try {
        const { name, price } = req.body;
        const image = req.file ? req.file.filename : null;

        if (
            !name ||
            !name.trim() ||
            price === undefined ||
            !Number.isFinite(Number(price)) ||
            Number(price) <= 0
        ) {
            if (image) {
                const imagePath = path.join(__dirname, "..", "uploads", image);
                if (fs.existsSync(imagePath)) fs.unlinkSync(imagePath);
            }

            return res.status(400).json({
                message: "Valid name and positive price are required"
            });
        }

        const trimmedName = name.trim();

        // Check duplicate fruit
        const existingFruit = await Fruit.getFruitByName(trimmedName);

        if (existingFruit.length > 0) {
            if (image) {
                const imagePath = path.join(__dirname, "..", "uploads", image);
                if (fs.existsSync(imagePath)) fs.unlinkSync(imagePath);
            }

            return res.status(409).json({
                success: false,
                message: `${trimmedName} already exists in your store`
            });
        }

        // Save fruit with image
        const id = await Fruit.addFruit(
            trimmedName,
            price,
            image
        );

        res.status(201).json({
            success: true,
            message: "Fruit added successfully",
            id,
            image
        });

    } catch (error) {
        if (req.file) {
            const imagePath = path.join(
                __dirname, "..", "uploads", req.file.filename
            );

            if (fs.existsSync(imagePath)) {
                fs.unlinkSync(imagePath);
            }
        }

        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};


// PUT update fruit

// PUT update fruit with image
exports.updateFruit = async (req, res) => {
    try {
        const { name, price } = req.body;
        const id = req.params.id;
        const newImage = req.file ? req.file.filename : null;

        if (
            !name ||
            !name.trim() ||
            price === undefined ||
            !Number.isFinite(Number(price)) ||
            Number(price) <= 0
        ) {
            return res.status(400).json({
                message: "Valid name and positive price are required"
            });
        }

        const trimmedName = name.trim();

        // Check duplicate excluding current fruit
        const existingFruit = await Fruit.getFruitByName(trimmedName, id);

        if (existingFruit.length > 0) {
            return res.status(409).json({
                success: false,
                message: `${trimmedName} already exists in your store`
            });
        }

        // Get current fruit details
        const currentFruit = await Fruit.getFruitById(id);

        if (currentFruit.length === 0) {
            return res.status(404).json({
                message: "Fruit not found"
            });
        }

        const oldImage = currentFruit[0].image;

        // Update fruit
        const result = await Fruit.updateFruit(
            id,
            trimmedName,
            price,
            newImage
        );

        if (result.affectedRows === 0) {
            const existing = await Fruit.getFruitById(id);

            if (existing.length === 0) {
                return res.status(404).json({
                    message: "Fruit not found"
                });
            }
        }

        // Delete old image only after successful update
        if (newImage && oldImage) {
            const oldImagePath = path.join(
                __dirname, "..", "uploads", oldImage
            );

            if (fs.existsSync(oldImagePath)) {
                fs.unlinkSync(oldImagePath);
            }
        }

        res.json({
            success: true,
            message: "Fruit updated successfully",
            image: newImage || oldImage
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};


// DELETE fruit

// DELETE fruit and its image
exports.deleteFruit = async (req, res) => {
    try {
        const id = req.params.id;

        // Get fruit details before deleting
        const fruits = await Fruit.getFruitById(id);

        if (fruits.length === 0) {
            return res.status(404).json({
                message: "Fruit not found"
            });
        }

        const image = fruits[0].image;

        // Delete fruit from database
        await Fruit.deleteFruit(id);

        // Delete associated image file
        if (image) {
            const imagePath = path.join(
                __dirname,
                "..",
                "uploads",
                path.basename(image)
            );

            if (fs.existsSync(imagePath)) {
                fs.unlinkSync(imagePath);
            }
        }

        res.json({
            success: true,
            message: "Fruit deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};


// SEARCH fruits by name
exports.searchFruits = async (req, res) => {
    try {
        const { name } = req.query;

        if (!name || !name.trim()) {
            return res.status(400).json({
                message: "Please enter a fruit name"
            });
        }

        const fruits = await Fruit.searchFruits(name);

        res.status(200).json({
            success: true,
            data: fruits
        });

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
};

// GET fruits with pagination
exports.getFruitsWithPagination = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 5;

        if (page < 1 || limit < 1 || limit > 100) {
            return res.status(400).json({
                success: false,
                message: "Invalid page or limit"
            });
        }

        const fruits = await Fruit.getFruitsWithPagination(page, limit);

        res.status(200).json({
            success: true,
            page,
            limit,
            data: fruits
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// SORT fruits by price
exports.sortFruits = async (req, res) => {
    try {
        const order = req.query.order || "asc";

        if (!["asc", "desc"].includes(order.toLowerCase())) {
            return res.status(400).json({
                success: false,
                message: "Order must be asc or desc"
            });
        }

        const fruits = await Fruit.sortFruits(order.toLowerCase());

        res.status(200).json({
            success: true,
            order: order.toLowerCase(),
            data: fruits
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};