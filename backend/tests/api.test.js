require("dotenv").config({ quiet: true });

const mongoose = require("mongoose");
const request = require("supertest");
const app = require("../app");

const Tour = require("../models/Tour");
const Booking = require("../models/Booking");

// Database connection
beforeAll(async() => {
    console.log("Connecting to MongoDB test database...");
    console.log(
        "Test database URI exists:",
        Boolean(process.env.MONGODB_TEST_URI)
    );

    try {
        await mongoose.connect(process.env.MONGODB_TEST_URI, {
            serverSelectionTimeoutMS: 30000,
            connectTimeoutMS: 30000,
            family: 4
        });

        console.log("MongoDB test database connected!");
    } catch (error) {
        console.error("MongoDB connection error:", error.message);
        throw error;
    }
});

// Clean test data after every test
afterEach(async() => {
    if (mongoose.connection.readyState === 1) {
        await Booking.deleteMany({});
        await Tour.deleteMany({});
    }
}, 60000);

// Close database connection
afterAll(async() => {
    if (mongoose.connection.readyState !== 0) {
        await mongoose.disconnect();
    }
});

// Reusable valid tour data
const validTour = {
    title: "Test Hunza Adventure",
    city: "Hunza",
    address: "Karimabad",
    distance: 250,
    duration: 3,
    startDate: "2027-06-10",
    endDate: "2027-06-12",
    departure: "Islamabad",
    arrival: "Hunza",
    itinerary: [
        { day: 1, title: "Arrival", desc: "Explore Hunza." },
        { day: 2, title: "Sightseeing", desc: "Visit local attractions." },
        { day: 3, title: "Departure", desc: "Return journey." }
    ],
    facilities: ["Hotel", "Breakfast"],
    country: "Pakistan",
    photo: "https://example.com/hunza.jpg",
    photos: [],
    desc: "A test tour for integration testing.",
    price: 18000,
    maxGroupSize: 12,
    featured: false
};

describe("Tour Booking API Integration Tests", () => {

    // Root API test
    test("API should be running", async() => {
        const response = await request(app).get("/");

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
    });

    // ==========================================
    // TOUR API TESTS
    // ==========================================

    describe("Tour API", () => {

        // GET ALL TOURS

        test("should fetch all tours", async() => {
            const response = await request(app).get("/api/tours");

            expect(response.statusCode).toBe(200);
            expect(response.body.success).toBe(true);
            expect(Array.isArray(response.body.data)).toBe(true);
        });

        test("should filter tours by location", async() => {
            await Tour.create(validTour);

            const response = await request(app)
                .get("/api/tours")
                .query({ location: "hunza" });

            expect(response.statusCode).toBe(200);
            expect(response.body.count).toBe(1);
            expect(response.body.data[0].city).toBe("Hunza");
        });

        test("should filter tours by country", async() => {
            await Tour.create(validTour);

            const response = await request(app)
                .get("/api/tours")
                .query({ location: "pakistan" });

            expect(response.statusCode).toBe(200);
            expect(response.body.count).toBe(1);
            expect(response.body.data[0].country).toBe("Pakistan");
        });

        test("should filter tours by minimum price", async() => {
            await Tour.create(validTour);

            const response = await request(app)
                .get("/api/tours")
                .query({ minPrice: 15000 });

            expect(response.statusCode).toBe(200);
            expect(response.body.count).toBe(1);
        });

        test("should filter tours by maximum price", async() => {
            await Tour.create(validTour);

            const response = await request(app)
                .get("/api/tours")
                .query({ maxPrice: 20000 });

            expect(response.statusCode).toBe(200);
            expect(response.body.count).toBe(1);
        });

        test("should filter tours by minimum and maximum price", async() => {
            await Tour.create(validTour);

            const response = await request(app)
                .get("/api/tours")
                .query({
                    minPrice: 15000,
                    maxPrice: 20000
                });

            expect(response.statusCode).toBe(200);
            expect(response.body.count).toBe(1);
        });

        test("should return no tours when they do not match the price filter", async() => {
            await Tour.create(validTour);

            const response = await request(app)
                .get("/api/tours")
                .query({ minPrice: 25000 });

            expect(response.statusCode).toBe(200);
            expect(response.body.count).toBe(0);
        });

        test("should reject an invalid minimum price", async() => {
            const response = await request(app)
                .get("/api/tours")
                .query({ minPrice: -100 });

            expect(response.statusCode).toBe(400);
            expect(response.body.success).toBe(false);
            expect(response.body.message).toBe(
                "Minimum price must be a valid non-negative number"
            );
        });

        test("should reject an invalid maximum price", async() => {
            const response = await request(app)
                .get("/api/tours")
                .query({ maxPrice: "invalid" });

            expect(response.statusCode).toBe(400);
            expect(response.body.success).toBe(false);
            expect(response.body.message).toBe(
                "Maximum price must be a valid non-negative number"
            );
        });

        test("should reject when minimum price exceeds maximum price", async() => {
            const response = await request(app)
                .get("/api/tours")
                .query({
                    minPrice: 30000,
                    maxPrice: 20000
                });

            expect(response.statusCode).toBe(400);
            expect(response.body.success).toBe(false);
            expect(response.body.message).toBe(
                "Minimum price cannot exceed maximum price"
            );
        });

        test("should reject an invalid start date filter", async() => {
            const response = await request(app)
                .get("/api/tours")
                .query({ startDate: "invalid-date" });

            expect(response.statusCode).toBe(400);
            expect(response.body.success).toBe(false);
            expect(response.body.message).toBe(
                "Invalid start date. Use YYYY-MM-DD format"
            );
        });

        test("should reject an invalid end date filter", async() => {
            const response = await request(app)
                .get("/api/tours")
                .query({ endDate: "2027-13-40" });

            expect(response.statusCode).toBe(400);
            expect(response.body.success).toBe(false);
            expect(response.body.message).toBe(
                "Invalid end date. Use YYYY-MM-DD format"
            );
        });

        test("should reject when start date is later than end date", async() => {
            const response = await request(app)
                .get("/api/tours")
                .query({
                    startDate: "2027-06-15",
                    endDate: "2027-06-10"
                });

            expect(response.statusCode).toBe(400);
            expect(response.body.success).toBe(false);
            expect(response.body.message).toBe(
                "Start date cannot be later than end date"
            );
        });

        test("should filter tours by overlapping dates", async() => {
            await Tour.create(validTour);

            const response = await request(app)
                .get("/api/tours")
                .query({
                    startDate: "2027-06-11",
                    endDate: "2027-06-13"
                });

            expect(response.statusCode).toBe(200);
            expect(response.body.count).toBe(1);
        });

        test("should return no tours when dates do not overlap", async() => {
            await Tour.create(validTour);

            const response = await request(app)
                .get("/api/tours")
                .query({
                    startDate: "2027-06-20",
                    endDate: "2027-06-25"
                });

            expect(response.statusCode).toBe(200);
            expect(response.body.count).toBe(0);
        });

        // CREATE TOUR

        test("should create a new tour", async() => {
            const response = await request(app)
                .post("/api/tours")
                .send(validTour);

            expect(response.statusCode).toBe(201);
            expect(response.body.success).toBe(true);
            expect(response.body.data.title).toBe(validTour.title);
        });

        test("should reject a tour with missing required fields", async() => {
            const response = await request(app)
                .post("/api/tours")
                .send({
                    title: "Incomplete Tour"
                });

            expect(response.statusCode).toBe(400);
            expect(response.body.success).toBe(false);
            expect(response.body.message).toBe(
                "Please provide a valid tour start date"
            );
        });

        test("should reject a tour with an invalid start date", async() => {
            const response = await request(app)
                .post("/api/tours")
                .send({
                    ...validTour,
                    startDate: "invalid-date"
                });

            expect(response.statusCode).toBe(400);
            expect(response.body.success).toBe(false);
            expect(response.body.message).toBe(
                "Please provide a valid tour start date"
            );
        });

        test("should reject a tour with a past start date", async() => {
            const pakistanTodayParts = new Intl.DateTimeFormat("en-GB", {
                timeZone: "Asia/Karachi",
                year: "numeric",
                month: "2-digit",
                day: "2-digit"
            }).formatToParts(new Date());

            const pakistanToday = [
                pakistanTodayParts.find(part => part.type === "year").value,
                pakistanTodayParts.find(part => part.type === "month").value,
                pakistanTodayParts.find(part => part.type === "day").value
            ].join("-");

            const yesterday = new Date(`${pakistanToday}T00:00:00.000Z`);
            yesterday.setUTCDate(yesterday.getUTCDate() - 1);

            const pastDate = yesterday.toISOString().slice(0, 10);

            const response = await request(app)
                .post("/api/tours")
                .send({
                    ...validTour,
                    startDate: pastDate
                });

            expect(response.statusCode).toBe(400);
            expect(response.body.success).toBe(false);
            expect(response.body.message).toBe(
                "Tour start date cannot be in the past"
            );
        });

        // GET TOUR BY ID

        test("should fetch a tour by ID", async() => {
            const createdTour = await request(app)
                .post("/api/tours")
                .send(validTour);

            const tourId = createdTour.body.data._id;

            const response = await request(app)
                .get(`/api/tours/${tourId}`);

            expect(response.statusCode).toBe(200);
            expect(response.body.success).toBe(true);
            expect(response.body.data._id).toBe(tourId);
        });

        test("should reject fetching a tour with an invalid ID", async() => {
            const response = await request(app)
                .get("/api/tours/invalid-id");

            expect(response.statusCode).toBe(400);
            expect(response.body.success).toBe(false);
            expect(response.body.message).toBe("Invalid tour ID");
        });

        test("should return 404 when fetching a tour that does not exist", async() => {
            const missingTourId = new mongoose.Types.ObjectId();

            const response = await request(app)
                .get(`/api/tours/${missingTourId}`);

            expect(response.statusCode).toBe(404);
            expect(response.body.success).toBe(false);
            expect(response.body.message).toBe("Tour not found");
        });

        // UPDATE TOUR

        test("should update a tour", async() => {
            const createdTour = await request(app)
                .post("/api/tours")
                .send(validTour);

            const tourId = createdTour.body.data._id;

            const response = await request(app)
                .put(`/api/tours/${tourId}`)
                .send({ price: 25000 });

            expect(response.statusCode).toBe(200);
            expect(response.body.success).toBe(true);
            expect(response.body.data.price).toBe(25000);
        });

        test("should reject updating a tour with an invalid ID", async() => {
            const response = await request(app)
                .put("/api/tours/invalid-id")
                .send({ price: 25000 });

            expect(response.statusCode).toBe(400);
            expect(response.body.success).toBe(false);
            expect(response.body.message).toBe("Invalid tour ID");
        });

        test("should return 404 when updating a tour that does not exist", async() => {
            const missingTourId = new mongoose.Types.ObjectId();

            const response = await request(app)
                .put(`/api/tours/${missingTourId}`)
                .send({ price: 25000 });

            expect(response.statusCode).toBe(404);
            expect(response.body.success).toBe(false);
            expect(response.body.message).toBe("Tour not found");
        });

        test("should reject updating a tour with invalid data", async() => {
            const createdTour = await request(app)
                .post("/api/tours")
                .send(validTour);

            const tourId = createdTour.body.data._id;

            const response = await request(app)
                .put(`/api/tours/${tourId}`)
                .send({ duration: 1 });

            expect(response.statusCode).toBe(400);
            expect(response.body.success).toBe(false);
            expect(response.body.message).toBe("Failed to update tour");
        });

        // DELETE TOUR

        test("should delete a tour", async() => {
            const createdTour = await request(app)
                .post("/api/tours")
                .send(validTour);

            const tourId = createdTour.body.data._id;

            const response = await request(app)
                .delete(`/api/tours/${tourId}`);

            expect(response.statusCode).toBe(200);
            expect(response.body.success).toBe(true);
            expect(response.body.message).toBe("Tour deleted successfully");
        });

        test("should reject deleting a tour with an invalid ID", async() => {
            const response = await request(app)
                .delete("/api/tours/invalid-id");

            expect(response.statusCode).toBe(400);
            expect(response.body.success).toBe(false);
            expect(response.body.message).toBe("Invalid tour ID");
        });

        test("should return 404 when deleting a tour that does not exist", async() => {
            const missingTourId = new mongoose.Types.ObjectId();

            const response = await request(app)
                .delete(`/api/tours/${missingTourId}`);

            expect(response.statusCode).toBe(404);
            expect(response.body.success).toBe(false);
            expect(response.body.message).toBe("Tour not found");
        });
    });

    // ==========================================
    // BOOKING API TESTS
    // ==========================================

    describe("Booking API", () => {
        let tourId;

        beforeEach(async() => {
            const tour = await Tour.create(validTour);
            tourId = tour._id;
        });

        // Reusable booking data
        const validBooking = (overrides = {}) => ({
            userName: "Test User",
            userEmail: "test@example.com",
            tour: tourId,
            guestSize: 2,
            bookAt: "2027-06-10T12:00:00.000Z",
            totalPrice: 36000,
            ...overrides
        });

        test("should fetch all bookings", async() => {
            const response = await request(app).get("/api/bookings");

            expect(response.statusCode).toBe(200);
            expect(response.body.success).toBe(true);
            expect(Array.isArray(response.body.data)).toBe(true);
        });

        test("should create a new booking", async() => {
            const response = await request(app)
                .post("/api/bookings")
                .send(validBooking());

            expect(response.statusCode).toBe(201);
            expect(response.body.success).toBe(true);
            expect(response.body.data.userName).toBe("Test User");
            expect(response.body.data.guestSize).toBe(2);
            expect(response.body.data.totalPrice).toBe(36000);
        });

        test("should reject a booking with missing required fields", async() => {
            const response = await request(app)
                .post("/api/bookings")
                .send({
                    userName: "Test User"
                });

            expect(response.statusCode).toBe(400);
            expect(response.body.success).toBe(false);
        });

        test("should reject a booking with an invalid name", async() => {
            const response = await request(app)
                .post("/api/bookings")
                .send(validBooking({
                    userName: "Test123"
                }));

            expect(response.statusCode).toBe(400);
            expect(response.body.success).toBe(false);
            expect(response.body.message).toBe(
                "Name can contain letters and spaces only"
            );
        });

        test("should reject a booking with an invalid email", async() => {
            const response = await request(app)
                .post("/api/bookings")
                .send(validBooking({
                    userEmail: "invalid-email"
                }));

            expect(response.statusCode).toBe(400);
            expect(response.body.success).toBe(false);
            expect(response.body.message).toBe(
                "Please provide a valid email address"
            );
        });

        test("should reject a booking with a past date", async() => {
            const response = await request(app)
                .post("/api/bookings")
                .send(validBooking({
                    bookAt: "2020-01-01T12:00:00.000Z"
                }));

            expect(response.statusCode).toBe(400);
            expect(response.body.success).toBe(false);
            expect(response.body.message).toBe(
                "Booking date must be a valid future date"
            );
        });

        test("should reject a booking outside the tour dates", async() => {
            const response = await request(app)
                .post("/api/bookings")
                .send(validBooking({
                    bookAt: "2027-06-20T12:00:00.000Z"
                }));

            expect(response.statusCode).toBe(400);
            expect(response.body.success).toBe(false);
            expect(response.body.message).toBe(
                "Booking date must be within the tour's scheduled dates"
            );
        });

        test("should reject a booking exceeding the tour group size", async() => {
            const response = await request(app)
                .post("/api/bookings")
                .send(validBooking({
                    guestSize: 13
                }));

            expect(response.statusCode).toBe(400);
            expect(response.body.success).toBe(false);
        });

        test("should fetch a booking by ID", async() => {
            const createdBooking = await request(app)
                .post("/api/bookings")
                .send(validBooking());

            const bookingId = createdBooking.body.data._id;

            const response = await request(app)
                .get(`/api/bookings/${bookingId}`);

            expect(response.statusCode).toBe(200);
            expect(response.body.success).toBe(true);
            expect(response.body.data._id).toBe(bookingId);
        });

        test("should reject fetching a booking with an invalid ID", async() => {
            const response = await request(app)
                .get("/api/bookings/invalid-id");

            expect(response.statusCode).toBe(400);
            expect(response.body.success).toBe(false);
            expect(response.body.message).toBe("Invalid booking ID");
        });

        test("should return 404 when fetching a booking that does not exist", async() => {
            const missingBookingId = new mongoose.Types.ObjectId();

            const response = await request(app)
                .get(`/api/bookings/${missingBookingId}`);

            expect(response.statusCode).toBe(404);
            expect(response.body.success).toBe(false);
            expect(response.body.message).toBe("Booking not found");
        });

        test("should update a booking", async() => {
            const createdBooking = await request(app)
                .post("/api/bookings")
                .send(validBooking());

            const bookingId = createdBooking.body.data._id;

            const response = await request(app)
                .put(`/api/bookings/${bookingId}`)
                .send({
                    userName: "Updated User",
                    guestSize: 3
                });

            expect(response.statusCode).toBe(200);
            expect(response.body.success).toBe(true);
            expect(response.body.data.userName).toBe("Updated User");
            expect(response.body.data.guestSize).toBe(3);
            expect(response.body.data.totalPrice).toBe(54000);
        });

        test("should reject updating a booking with an invalid ID", async() => {
            const response = await request(app)
                .put("/api/bookings/invalid-id")
                .send({
                    userName: "Updated User"
                });

            expect(response.statusCode).toBe(400);
            expect(response.body.success).toBe(false);
            expect(response.body.message).toBe("Invalid booking ID");
        });

        test("should return 404 when updating a booking that does not exist", async() => {
            const missingBookingId = new mongoose.Types.ObjectId();

            const response = await request(app)
                .put(`/api/bookings/${missingBookingId}`)
                .send({
                    userName: "Updated User"
                });

            expect(response.statusCode).toBe(404);
            expect(response.body.success).toBe(false);
            expect(response.body.message).toBe("Booking not found");
        });

        test("should reject updating a booking with an invalid guest size", async() => {
            const createdBooking = await request(app)
                .post("/api/bookings")
                .send(validBooking());

            const bookingId = createdBooking.body.data._id;

            const response = await request(app)
                .put(`/api/bookings/${bookingId}`)
                .send({
                    guestSize: 0
                });

            expect(response.statusCode).toBe(400);
            expect(response.body.success).toBe(false);
            expect(response.body.message).toBe(
                "Guest size must be a positive whole number"
            );
        });

        test("should reject updating a booking beyond the tour group size", async() => {
            const createdBooking = await request(app)
                .post("/api/bookings")
                .send(validBooking());

            const bookingId = createdBooking.body.data._id;

            const response = await request(app)
                .put(`/api/bookings/${bookingId}`)
                .send({
                    guestSize: 13
                });

            expect(response.statusCode).toBe(400);
            expect(response.body.success).toBe(false);
            expect(response.body.message).toBe(
                "Maximum group size for this tour is 12"
            );
        });

        test("should return 404 when updating with a non-existent tour", async() => {
            const createdBooking = await request(app)
                .post("/api/bookings")
                .send(validBooking());

            const bookingId = createdBooking.body.data._id;
            const missingTourId = new mongoose.Types.ObjectId();

            const response = await request(app)
                .put(`/api/bookings/${bookingId}`)
                .send({
                    tour: missingTourId
                });

            expect(response.statusCode).toBe(404);
            expect(response.body.success).toBe(false);
            expect(response.body.message).toBe("Tour not found");
        });

        test("should delete a booking", async() => {
            const createdBooking = await request(app)
                .post("/api/bookings")
                .send(validBooking());

            const bookingId = createdBooking.body.data._id;

            const response = await request(app)
                .delete(`/api/bookings/${bookingId}`);

            expect(response.statusCode).toBe(200);
            expect(response.body.success).toBe(true);
        });

        test("should return 404 when deleting a booking that does not exist", async() => {
            const missingBookingId = new mongoose.Types.ObjectId();

            const response = await request(app)
                .delete(`/api/bookings/${missingBookingId}`);

            expect(response.statusCode).toBe(404);
            expect(response.body.success).toBe(false);
            expect(response.body.message).toBe("Booking not found");
        });

        test("should reject deleting a booking with an invalid ID", async() => {
            const response = await request(app)
                .delete("/api/bookings/invalid-id");

            expect(response.statusCode).toBe(400);
            expect(response.body.success).toBe(false);
            expect(response.body.message).toBe("Invalid booking ID");
        });

        test("should return 404 when the associated tour does not exist", async() => {
            const createdBooking = await request(app)
                .post("/api/bookings")
                .send(validBooking());

            const bookingId = createdBooking.body.data._id;

            // Remove the associated tour before deleting the booking
            await Tour.findByIdAndDelete(tourId);

            const response = await request(app)
                .delete(`/api/bookings/${bookingId}`);

            expect(response.statusCode).toBe(404);
            expect(response.body.success).toBe(false);
            expect(response.body.message).toBe("Associated tour not found");
        });

        test("should prevent deleting a booking within 3 days of departure", async() => {
            const departureDate = new Date();
            departureDate.setUTCHours(0, 0, 0, 0);
            departureDate.setUTCDate(departureDate.getUTCDate() + 2);

            const returnDate = new Date(departureDate);
            returnDate.setUTCDate(returnDate.getUTCDate() + 2);

            const startDate = departureDate.toISOString().split("T")[0];
            const endDate = returnDate.toISOString().split("T")[0];

            const nearDepartureTour = await Tour.create({
                ...validTour,
                title: "Near Departure Test Tour",
                startDate,
                endDate,
                duration: 3
            });

            const createdBooking = await request(app)
                .post("/api/bookings")
                .send({
                    userName: "Test User",
                    userEmail: "test@example.com",
                    tour: nearDepartureTour._id,
                    guestSize: 2,
                    bookAt: `${startDate}T12:00:00.000Z`
                });

            expect(createdBooking.statusCode).toBe(201);

            const bookingId = createdBooking.body.data._id;

            const response = await request(app)
                .delete(`/api/bookings/${bookingId}`);

            expect(response.statusCode).toBe(400);
            expect(response.body.success).toBe(false);
            expect(response.body.message).toBe(
                "Booking cannot be cancelled within 3 days of departure"
            );
        });

        test("should reject a booking with an invalid tour ID", async() => {
            const response = await request(app)
                .post("/api/bookings")
                .send(validBooking({
                    tour: new mongoose.Types.ObjectId()
                }));

            expect(response.statusCode).toBe(404);
            expect(response.body.success).toBe(false);
        });
    });
});