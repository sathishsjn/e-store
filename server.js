
const express = require("express");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const cors = require("cors");



const app = express();

app.use(helmet());
app.use(express.json({ limit: "10kb" }));

// CORS Configuration
app.use(cors({
    origin: [
        "http://localhost:5500",
        "http://127.0.0.1:5500"
    ],
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type"]
}));

// Rate Limiting
const limiter = rateLimit({
    windowMs: 1 * 60 * 1000,
    max: 100,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many requests. Please try again later."
    }
});

app.use("/api", limiter);

const fruitRoutes = require("./routes/fruitRoutes");
const errorHandler = require("./middlewares/errorHandler");

app.use("/api/fruits", fruitRoutes);

// 404 Handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "API route not found"
    });
});

// Error Handler
app.use(errorHandler);

app.listen(3000, () => {
    console.log("Server running at http://localhost:3000");
});
