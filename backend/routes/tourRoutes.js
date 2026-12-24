const express = require("express");
const router = express.Router();

const {
    getAllTours,
    getTour,
    createTour,
    updateTour,
    deleteTour
} = require("../controllers/tourController");

// Tour API routes
router.get("/", getAllTours);
router.get("/:id", getTour);
router.post("/", createTour);
router.put("/:id", updateTour);
router.delete("/:id", deleteTour);

module.exports = router;