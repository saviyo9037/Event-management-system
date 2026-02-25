const express = require("express");
const registrationController = require("../controller/RegistrationController");
const authMiddleware = require("../middleware/authMiddleware");
const router = express.Router();

router.post("/", authMiddleware, registrationController.registerForEvent);


router.get("/my-registrations", authMiddleware, registrationController.getUserRegistrations);


router.get("/event/:eventId", authMiddleware, registrationController.getEventRegistrations);

router.delete("/:eventId", authMiddleware, registrationController.cancelRegistration);

module.exports = router;
