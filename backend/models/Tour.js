const mongoose = require("mongoose");

const tourSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    city: {
        type: String,
        required: true,
        trim: true
    },
    address: {
        type: String,
        required: true,
        trim: true
    },
    distance: {
        type: Number,
        required: true,
        min: [0, "Distance cannot be negative"]
    },
    duration: {
        type: Number,
        required: true,
        min: 1
    },
    startDate: {
        type: Date,
        required: true
    },
    endDate: {
        type: Date,
        required: true
    },
    departure: {
        type: String,
        required: true,
        trim: true
    },
    arrival: {
        type: String,
        required: true,
        trim: true
    },
    itinerary: [{
        day: {
            type: Number,
            required: true,
            min: 1
        },
        title: {
            type: String,
            required: true,
            trim: true
        },
        desc: {
            type: String,
            required: true,
            trim: true
        }
    }],
    facilities: {
        type: [String],
        default: []
    },
    country: {
        type: String,
        required: false,
        trim: true
    },
    photo: {
        type: String,
        required: true
    },
    photos: {
        type: [String],
        default: []
    },
    desc: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true,
        min: [0, "Price cannot be negative"]
    },
    maxGroupSize: {
        type: Number,
        required: true,
        min: [1, "Maximum group size must be at least 1"],
        validate: {
            validator: Number.isInteger,
            message: "Maximum group size must be a whole number"
        }
    },
    featured: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

// Validate related tour fields before saving
tourSchema.pre("validate", function() {
    const start = this.startDate;
    const end = this.endDate;

    if (
        start instanceof Date &&
        end instanceof Date &&
        !isNaN(start.getTime()) &&
        !isNaN(end.getTime())
    ) {
        const startDay = Date.UTC(
            start.getUTCFullYear(),
            start.getUTCMonth(),
            start.getUTCDate()
        );

        const endDay = Date.UTC(
            end.getUTCFullYear(),
            end.getUTCMonth(),
            end.getUTCDate()
        );

        if (endDay < startDay) {
            this.invalidate(
                "endDate",
                "End date cannot be earlier than start date"
            );
        }

        const calculatedDuration =
            Math.round((endDay - startDay) / (1000 * 60 * 60 * 24)) + 1;

        if (this.duration !== calculatedDuration) {
            this.invalidate(
                "duration",
                `Duration must be ${calculatedDuration} days based on the selected dates`
            );
        }
    }

    const itineraryDays = (this.itinerary || []).map(
        item => item.day
    );

    const hasUniqueDays =
        new Set(itineraryDays).size === itineraryDays.length;

    if (!hasUniqueDays) {
        this.invalidate(
            "itinerary",
            "Itinerary cannot contain duplicate day numbers"
        );
    }

    const areDaysWithinDuration = itineraryDays.every(
        day => Number.isInteger(day) &&
        day >= 1 &&
        day <= this.duration
    );

    if (!areDaysWithinDuration) {
        this.invalidate(
            "itinerary",
            "Itinerary days must be within the tour duration"
        );
    }
});

module.exports = mongoose.model("Tour", tourSchema);