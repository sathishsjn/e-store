
const Fruit = require("../models/fruitModel");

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
exports.addFruit = async (req, res) => {
    try {
        const { name, price } = req.body;

        if (!name || !name.trim() || price === undefined ||
            !Number.isFinite(Number(price)) || Number(price) <= 0) {
            return res.status(400).json({
                message: "Valid name and positive price are required"
            });
        }

        const trimmedName = name.trim();

        // Check duplicate fruit
        const existingFruit = await Fruit.getFruitByName(trimmedName);

        if (existingFruit.length > 0) {
            return res.status(409).json({
                success: false,
                message: `${trimmedName} already exists in your store`
            });
        }

        const id = await Fruit.addFruit(trimmedName, price);

        res.status(201).json({
            success: true,
            message: "Fruit added successfully",
            id
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// PUT update fruit
exports.updateFruit = async (req, res) => {
    try {
        const { name, price } = req.body;
        const id = req.params.id;

        if (!name || !name.trim() || price === undefined ||
            !Number.isFinite(Number(price)) || Number(price) <= 0) {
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

        const result = await Fruit.updateFruit(
            id, trimmedName, price
        );

        if (result.affectedRows === 0) {
            const existing = await Fruit.getFruitById(id);

            if (existing.length === 0) {
                return res.status(404).json({
                    message: "Fruit not found"
                });
            }
        }

        res.json({
            success: true,
            message: "Fruit updated successfully"
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// DELETE fruit
exports.deleteFruit = async (req, res) => {
    try {
        const result = await Fruit.deleteFruit(req.params.id);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Fruit not found" });
        }

        res.json({ message: "Fruit deleted successfully" });
    } catch (error) {
        res.status(500).json({ error: error.message });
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