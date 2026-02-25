const express = require("express");
const eventController = require("../controller/EventController");
const authMiddleware = require("../middleware/authMiddleware");
const router = express.Router();

// GET /api/events - List events (with pagination + optional search)
router.get("/", eventController.getAllEvents);

// GET /api/events/:id - Get event details
router.get("/:id", eventController.getEventById);

// POST /api/events - Create event (admin only)
router.post("/", authMiddleware, eventController.createEvent);

// PUT /api/events/:id - Update event (admin only)
router.put("/:id", authMiddleware, eventController.updateEvent);

// DELETE /api/events/:id - Delete event (admin only)
router.delete("/:id", authMiddleware, eventController.deleteEvent);

module.exports = router;
