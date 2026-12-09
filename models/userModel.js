
const db = require("../config/db");

// CREATE CUSTOMER
exports.createUser = async (fullName, email, phone, hashedPassword) => {
    const sql = `
        INSERT INTO users (full_name, email, phone, password, role)
        VALUES (?, ?, ?, ?, 'customer')
    `;

    const [result] = await db.execute(sql, [
        fullName,
        email,
        phone,
        hashedPassword
    ]);

    return result;
};

// FIND USER BY EMAIL
exports.findUserByEmail = async (email) => {
    const sql = `
        SELECT id, full_name, email, phone, password, role
        FROM users
        WHERE email = ?
        LIMIT 1
    `;

    const [rows] = await db.execute(sql, [email]);

    return rows[0] || null;
};

// FIND USER BY ID
exports.findUserById = async (id) => {
    const sql = `
        SELECT id, full_name, email, phone, role
        FROM users
        WHERE id = ?
        LIMIT 1
    `;

    const [rows] = await db.execute(sql, [id]);

    return rows[0] || null;
};
