const express = require("express");
const router = express.Router();

const {
    getAllBookings,
    getBooking,
    createBooking,
    updateBooking,
    deleteBooking
} = require("../controllers/bookingController");

// Booking API routes
router.get("/", getAllBookings);
router.get("/:id", getBooking);
router.post("/", createBooking);
router.put("/:id", updateBooking);
router.delete("/:id", deleteBooking);

module.exports = router;