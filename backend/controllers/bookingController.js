const Booking = require("../models/Booking");
const Tour = require("../models/Tour");
const mongoose = require("mongoose");

// Get all bookings
const getAllBookings = async(req, res) => {
    try {
        const bookings = await Booking.find()
            .populate("tour", "title city price photo startDate endDate")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: bookings.length,
            data: bookings
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to retrieve bookings",
            error: error.message
        });
    }
};

// Get a single booking
const getBooking = async(req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking ID"
            });
        }

        const booking = await Booking.findById(req.params.id)
            .populate("tour", "title city price photo startDate endDate");

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }

        res.status(200).json({
            success: true,
            data: booking
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to retrieve booking",
            error: error.message
        });
    }
};

// Create a new booking
const createBooking = async(req, res) => {
    try {
        const { userName, userEmail, tour, guestSize, bookAt } = req.body;

        // Validate customer information
        if (
            typeof userName !== "string" ||
            typeof userEmail !== "string" ||
            !userName.trim() ||
            !userEmail.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Customer name and email are required"
            });
        }

        // Validate customer name
        const namePattern = /^[\p{L}\s]+$/u;

        if (!namePattern.test(userName.trim())) {
            return res.status(400).json({
                success: false,
                message: "Name can contain letters and spaces only"
            });
        }

        // Validate email format
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(userEmail.trim())) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid email address"
            });
        }

        // Validate booking date
        const bookingDate = new Date(bookAt);

        if (isNaN(bookingDate.getTime()) || bookingDate <= new Date()) {
            return res.status(400).json({
                success: false,
                message: "Booking date must be a valid future date"
            });
        }

        // Validate guest count
        if (!Number.isInteger(Number(guestSize)) ||
            Number(guestSize) < 1
        ) {
            return res.status(400).json({
                success: false,
                message: "Guest size must be a positive whole number"
            });
        }

        // Check whether the selected tour exists
        const selectedTour = await Tour.findById(tour);

        if (!selectedTour) {
            return res.status(404).json({
                success: false,
                message: "Tour not found"
            });
        }

        // Check whether booking date falls within tour dates
        const bookingDay = new Date(bookingDate);
        bookingDay.setUTCHours(0, 0, 0, 0);

        const tourStartDate = new Date(selectedTour.startDate);
        tourStartDate.setUTCHours(0, 0, 0, 0);

        const tourEndDate = new Date(selectedTour.endDate);
        tourEndDate.setUTCHours(0, 0, 0, 0);

        if (
            bookingDay < tourStartDate ||
            bookingDay > tourEndDate
        ) {
            return res.status(400).json({
                success: false,
                message: "Booking date must be within the tour's scheduled dates"
            });
        }

        // Check maximum group size
        if (Number(guestSize) > selectedTour.maxGroupSize) {
            return res.status(400).json({
                success: false,
                message: `Maximum group size for this tour is ${selectedTour.maxGroupSize}`
            });
        }

        // Calculate total price on the server
        const totalPrice = selectedTour.price * Number(guestSize);

        const newBooking = new Booking({
            userName: userName.trim(),
            userEmail: userEmail.trim(),
            tour,
            guestSize: Number(guestSize),
            bookAt: bookingDate,
            totalPrice
        });

        const savedBooking = await newBooking.save();

        res.status(201).json({
            success: true,
            message: "Booking created successfully",
            data: savedBooking
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: "Failed to create booking",
            error: error.message
        });
    }
};

// Update a booking
const updateBooking = async(req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking ID"
            });
        }

        const { userName, userEmail, tour, guestSize, bookAt } = req.body;

        // Validate customer information
        if (
            (userName !== undefined &&
                (typeof userName !== "string" || !userName.trim())) ||
            (userEmail !== undefined &&
                (typeof userEmail !== "string" || !userEmail.trim()))
        ) {
            return res.status(400).json({
                success: false,
                message: "Customer name and email cannot be empty"
            });
        }

        // Validate customer name
        const namePattern = /^[\p{L}\s]+$/u;

        if (
            userName !== undefined &&
            !namePattern.test(userName.trim())
        ) {
            return res.status(400).json({
                success: false,
                message: "Name can contain letters and spaces only"
            });
        }

        // Validate email format
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (
            userEmail !== undefined &&
            !emailPattern.test(userEmail.trim())
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid email address"
            });
        }

        const existingBooking = await Booking.findById(req.params.id);

        if (!existingBooking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }

        const updatedGuestSize = guestSize !== undefined ?
            guestSize :
            existingBooking.guestSize;

        const updatedBookAt = bookAt !== undefined ?
            bookAt :
            existingBooking.bookAt;

        // Validate guest count
        if (!Number.isInteger(Number(updatedGuestSize)) ||
            Number(updatedGuestSize) < 1
        ) {
            return res.status(400).json({
                success: false,
                message: "Guest size must be a positive whole number"
            });
        }

        // Validate booking date
        const bookingDate = new Date(updatedBookAt);

        if (
            isNaN(bookingDate.getTime()) ||
            bookingDate <= new Date()
        ) {
            return res.status(400).json({
                success: false,
                message: "Booking date must be a valid future date"
            });
        }

        // Find the selected tour
        const selectedTour = await Tour.findById(
            tour !== undefined ? tour : existingBooking.tour
        );

        if (!selectedTour) {
            return res.status(404).json({
                success: false,
                message: "Tour not found"
            });
        }

        // Check whether booking date falls within tour dates
        const bookingDay = new Date(bookingDate);
        bookingDay.setUTCHours(0, 0, 0, 0);

        const tourStartDate = new Date(selectedTour.startDate);
        tourStartDate.setUTCHours(0, 0, 0, 0);

        const tourEndDate = new Date(selectedTour.endDate);
        tourEndDate.setUTCHours(0, 0, 0, 0);

        if (
            bookingDay < tourStartDate ||
            bookingDay > tourEndDate
        ) {
            return res.status(400).json({
                success: false,
                message: "Booking date must be within the tour's scheduled dates"
            });
        }

        // Check maximum group size
        if (Number(updatedGuestSize) > selectedTour.maxGroupSize) {
            return res.status(400).json({
                success: false,
                message: `Maximum group size for this tour is ${selectedTour.maxGroupSize}`
            });
        }

        // Update booking details
        existingBooking.userName = userName !== undefined ?
            userName.trim() :
            existingBooking.userName;

        existingBooking.userEmail = userEmail !== undefined ?
            userEmail.trim() :
            existingBooking.userEmail;

        existingBooking.tour = tour !== undefined ?
            tour :
            existingBooking.tour;

        existingBooking.guestSize = Number(updatedGuestSize);
        existingBooking.bookAt = bookingDate;

        // Recalculate total price
        existingBooking.totalPrice =
            selectedTour.price * Number(updatedGuestSize);

        const savedBooking = await existingBooking.save();

        res.status(200).json({
            success: true,
            message: "Booking updated successfully",
            data: savedBooking
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: "Failed to update booking",
            error: error.message
        });
    }
};

// Delete a booking
const deleteBooking = async(req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking ID"
            });
        }

        const booking = await Booking.findById(req.params.id);

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }

        // Get the associated tour
        const tour = await Tour.findById(booking.tour);

        if (!tour) {
            return res.status(404).json({
                success: false,
                message: "Associated tour not found"
            });
        }

        // Check whether departure is within the next 3 days
        const currentDate = new Date();
        const departureDate = new Date(tour.startDate);

        const daysUntilDeparture =
            (departureDate - currentDate) / (1000 * 60 * 60 * 24);

        if (daysUntilDeparture <= 3) {
            return res.status(400).json({
                success: false,
                message: "Booking cannot be cancelled within 3 days of departure"
            });
        }

        await Booking.findByIdAndDelete(req.params.id);

        res.status(200).json({
            success: true,
            message: "Booking deleted successfully"
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to delete booking",
            error: error.message
        });
    }
};

module.exports = {
    getAllBookings,
    getBooking,
    createBooking,
    updateBooking,
    deleteBooking
};