const mongoose = require("mongoose");
const Tour = require("../models/Tour");

// Get all tours with search and filters
const getAllTours = async(req, res) => {
    try {
        const { location, minPrice, maxPrice, startDate, endDate } = req.query;

        const filter = {};

        // Filter by location
        if (location) {
            filter.$or = [
                { city: { $regex: location, $options: "i" } },
                { country: { $regex: location, $options: "i" } }
            ];
        }

        // Filter by minimum price
        if (minPrice !== undefined) {
            const minimum = Number(minPrice);

            if (!Number.isFinite(minimum) || minimum < 0) {
                return res.status(400).json({
                    success: false,
                    message: "Minimum price must be a valid non-negative number"
                });
            }

            filter.price = { $gte: minimum };
        }

        // Filter by maximum price
        if (maxPrice !== undefined) {
            const maximum = Number(maxPrice);

            if (!Number.isFinite(maximum) || maximum < 0) {
                return res.status(400).json({
                    success: false,
                    message: "Maximum price must be a valid non-negative number"
                });
            }

            if (filter.price) {
                filter.price.$lte = maximum;
            } else {
                filter.price = { $lte: maximum };
            }
        }

        // Validate price range
        if (
            filter.price &&
            filter.price.$gte !== undefined &&
            filter.price.$lte !== undefined &&
            filter.price.$gte > filter.price.$lte
        ) {
            return res.status(400).json({
                success: false,
                message: "Minimum price cannot exceed maximum price"
            });
        }

        // Validate dates
        const isValidDate = (date) =>
            /^\d{4}-\d{2}-\d{2}$/.test(date) &&
            !isNaN(Date.parse(date)) &&
            new Date(date).toISOString().slice(0, 10) === date;

        if (startDate && !isValidDate(startDate)) {
            return res.status(400).json({
                success: false,
                message: "Invalid start date. Use YYYY-MM-DD format"
            });
        }

        if (endDate && !isValidDate(endDate)) {
            return res.status(400).json({
                success: false,
                message: "Invalid end date. Use YYYY-MM-DD format"
            });
        }

        if (startDate && endDate && startDate > endDate) {
            return res.status(400).json({
                success: false,
                message: "Start date cannot be later than end date"
            });
        }

        // Filter by overlapping tour dates
        if (endDate) {
            filter.startDate = {
                $lte: new Date(`${endDate}T00:00:00.000Z`)
            };
        }

        if (startDate) {
            filter.endDate = {
                $gte: new Date(`${startDate}T00:00:00.000Z`)
            };
        }

        const tours = await Tour.find(filter);

        res.status(200).json({
            success: true,
            count: tours.length,
            data: tours
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to retrieve tours",
            error: error.message
        });
    }
};

// Get a single tour
const getTour = async(req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid tour ID"
            });
        }

        const tour = await Tour.findById(req.params.id);

        if (!tour) {
            return res.status(404).json({
                success: false,
                message: "Tour not found"
            });
        }

        res.status(200).json({
            success: true,
            data: tour
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to retrieve tour",
            error: error.message
        });
    }
};

// Create a new tour
const createTour = async(req, res) => {
    try {
        const { startDate } = req.body;

        // Get today's date in Pakistan
        const todayParts = new Intl.DateTimeFormat("en-GB", {
            timeZone: "Asia/Karachi",
            year: "numeric",
            month: "2-digit",
            day: "2-digit"
        }).formatToParts(new Date());

        const today = [
            todayParts.find(part => part.type === "year").value,
            todayParts.find(part => part.type === "month").value,
            todayParts.find(part => part.type === "day").value
        ].join("-");

        // Validate the submitted start date
        if (!startDate || isNaN(new Date(startDate).getTime())) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid tour start date"
            });
        }

        const submittedStartDate = new Date(startDate)
            .toISOString()
            .slice(0, 10);

        // Prevent creating tours with past dates
        if (submittedStartDate < today) {
            return res.status(400).json({
                success: false,
                message: "Tour start date cannot be in the past"
            });
        }

        const newTour = new Tour(req.body);
        const savedTour = await newTour.save();

        res.status(201).json({
            success: true,
            message: "Tour created successfully",
            data: savedTour
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: "Failed to create tour",
            error: error.message
        });
    }
};

// Update a tour
const updateTour = async(req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid tour ID"
            });
        }

        // Find the existing tour
        const existingTour = await Tour.findById(req.params.id);

        if (!existingTour) {
            return res.status(404).json({
                success: false,
                message: "Tour not found"
            });
        }

        // Apply the submitted changes
        Object.assign(existingTour, req.body);

        // Save and run document-level validation
        const updatedTour = await existingTour.save();

        res.status(200).json({
            success: true,
            message: "Tour updated successfully",
            data: updatedTour
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: "Failed to update tour",
            error: error.message
        });
    }
};

// Delete a tour
const deleteTour = async(req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid tour ID"
            });
        }

        const deletedTour = await Tour.findByIdAndDelete(req.params.id);

        if (!deletedTour) {
            return res.status(404).json({
                success: false,
                message: "Tour not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Tour deleted successfully"
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to delete tour",
            error: error.message
        });
    }
};

module.exports = {
    getAllTours,
    getTour,
    createTour,
    updateTour,
    deleteTour
};