const db = require("./config/db");

async function testConnection() {
    try {
        const connection = await db.getConnection();

        console.log("MySQL Connected Successfully!");

        connection.release();
        await db.end();
    } catch (error) {
        console.log("Database Connection Failed:");
        console.log(error.message);
    }
}

testConnection();