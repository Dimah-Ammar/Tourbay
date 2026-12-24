const express = require("express");
const cors = require("cors");

const tourRoutes = require("./routes/tourRoutes");
const bookingRoutes = require("./routes/bookingRoutes");

const app = express();

const allowedOrigins = [
    "http://localhost:5173",
    process.env.FRONTEND_URL
].filter(Boolean);

// Middleware
app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        return callback(new Error("Not allowed by CORS"));
    }
}));

app.use(express.json());

// API Routes
app.use("/api/tours", tourRoutes);
app.use("/api/bookings", bookingRoutes);

// Health check route
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Tour Booking API is running!"
    });
});

module.exports = app;