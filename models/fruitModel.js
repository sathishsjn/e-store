
const db = require("../config/db");

// Get all fruits
exports.getAllFruits = async () => {
    const [rows] = await db.execute(
        "SELECT * FROM fruits"
    );
    return rows;
};

// Get fruit by ID
exports.getFruitById = async (id) => {
    const [rows] = await db.execute(
        "SELECT * FROM fruits WHERE id = ?",
        [id]
    );
    return rows;
};

// Check duplicate fruit name
exports.getFruitByName = async (name, excludeId = null) => {
    let query = "SELECT * FROM fruits WHERE LOWER(TRIM(name)) = LOWER(TRIM(?))";
    const params = [name];

    if (excludeId !== null) {
        query += " AND id != ?";
        params.push(excludeId);
    }

    const [rows] = await db.execute(query, params);
    return rows;
};

// Add fruit with image
exports.addFruit = async (name, price, image = null) => {
    const [result] = await db.execute(
        "INSERT INTO fruits (name, price, image) VALUES (?, ?, ?)",
        [name, price, image]
    );

    return result.insertId;
};

// Update fruit and image
exports.updateFruit = async (id, name, price, image = null) => {
    const [result] = await db.execute(
        `UPDATE fruits
         SET name = ?, price = ?, image = COALESCE(?, image)
         WHERE id = ?`,
        [name, price, image, id]
    );

    return result;
};

// Delete fruit
exports.deleteFruit = async (id) => {
    const [result] = await db.execute(
        "DELETE FROM fruits WHERE id = ?",
        [id]
    );

    return result;
};

// Search fruits by name
exports.searchFruits = async (name) => {
    const [rows] = await db.execute(
        "SELECT * FROM fruits WHERE name LIKE ?",
        [`%${name}%`]
    );

    return rows;
};

// Get fruits with pagination
exports.getFruitsWithPagination = async (page, limit) => {
    const offset = (page - 1) * limit;

    const [rows] = await db.execute(
        "SELECT * FROM fruits LIMIT ? OFFSET ?",
        [limit, offset]
    );

    return rows;
};

// Sort fruits by price
exports.sortFruits = async (order) => {
    const sortOrder = order === "desc" ? "DESC" : "ASC";

    const [rows] = await db.execute(
        `SELECT * FROM fruits ORDER BY price ${sortOrder}`
    );

    return rows;
};
