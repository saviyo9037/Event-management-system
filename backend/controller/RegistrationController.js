const Registration = require("../models/RegistrationSchema");
const Event = require("../models/EventSchema");

const registrationController = {
  registerForEvent: async (req, res) => {
    try {
      const { eventId } = req.body;
      const userId = req.user._id;

      if (!eventId) {
        return res.status(400).json({
          success: false,
          message: "Event ID is required",
        });
      }

      const event = await Event.findById(eventId);
      if (!event) {
        return res.status(404).json({
          success: false,
          message: "Event not found",
        });
      }

      const existingRegistration = await Registration.findOne({
        userId,
        eventId,
      });

      if (existingRegistration) {
        return res.status(409).json({
          success: false,
          message: "You are already registered for this event",
        });
      }

      const registeredCount = await Registration.countDocuments({ eventId });
      if (registeredCount >= event.capacity) {
        return res.status(400).json({
          success: false,
          message: "Event is full",
        });
      }

      const registration = await Registration.create({
        userId,
        eventId,
      });

      return res.status(201).json({
        success: true,
        message: "Successfully registered for the event",
        registration,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  },

  getUserRegistrations: async (req, res) => {
    try {
      const userId = req.user._id;

      const registrations = await Registration.find({ userId })
        .populate("eventId", "title description date location capacity")
        .sort({ registeredAt: -1 });

      return res.status(200).json({
        success: true,
        registrations,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  },

  getEventRegistrations: async (req, res) => {
    try {
      const { eventId } = req.params;

      const event = await Event.findById(eventId);
      if (!event) {
        return res.status(404).json({
          success: false,
          message: "Event not found",
        });
      }

      const registrations = await Registration.find({ eventId })
        .populate("userId", "name email")
        .sort({ registeredAt: -1 });

      return res.status(200).json({
        success: true,
        event: {
          id: event._id,
          title: event.title,
          capacity: event.capacity,
          registeredCount: registrations.length,
        },
        registrations,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  },

  cancelRegistration: async (req, res) => {
    try {
      const { eventId } = req.params;
      const userId = req.user._id;

      const registration = await Registration.findOne({ userId, eventId });

      if (!registration) {
        return res.status(404).json({
          success: false,
          message: "Registration not found",
        });
      }

      await Registration.findByIdAndDelete(registration._id);

      return res.status(200).json({
        success: true,
        message: "Registration cancelled successfully",
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  },
};

module.exports = registrationController;
