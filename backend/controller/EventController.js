const Event = require("../models/EventSchema");

const eventController = {
  createEvent: async (req, res) => {
    try {
      const { title, description, date, location, capacity } = req.body;

      if (!title || !description || !date || !location || !capacity) {
        return res.status(400).json({
          success: false,
          message: "All fields are required",
        });
      }

      const newEvent = await Event.create({
        title,
        description,
        date,
        location,
        capacity,
        createdBy: req.user._id,
      });

      return res.status(201).json({
        success: true,
        message: "Event created successfully",
        event: newEvent,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  },

  getAllEvents: async (req, res) => {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const search = req.query.search || "";
      const skip = (page - 1) * limit;

      let query = {};
      if (search) {
        query = {
          $or: [
            { title: { $regex: search, $options: "i" } },
            { description: { $regex: search, $options: "i" } },
            { location: { $regex: search, $options: "i" } },
          ],
        };
      }

      const events = await Event.find(query)
        .populate("createdBy", "name email")
        .sort({ date: 1 })
        .skip(skip)
        .limit(limit);

      const total = await Event.countDocuments(query);

      return res.status(200).json({
        success: true,
        events,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  },

  getEventById: async (req, res) => {
    try {
      const event = await Event.findById(req.params.id).populate(
        "createdBy",
        "name email",
      );

      if (!event) {
        return res.status(404).json({
          success: false,
          message: "Event not found",
        });
      }

      return res.status(200).json({
        success: true,
        event,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  },

  updateEvent: async (req, res) => {
    try {
      const event = await Event.findById(req.params.id);

      if (!event) {
        return res.status(404).json({
          success: false,
          message: "Event not found",
        });
      }

      if (event.createdBy.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: "Not authorized to update this event",
        });
      }

      const { title, description, date, location, capacity } = req.body;

      const updatedEvent = await Event.findByIdAndUpdate(
        req.params.id,
        { title, description, date, location, capacity },
        { new: true },
      );

      return res.status(200).json({
        success: true,
        message: "Event updated successfully",
        event: updatedEvent,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  },

  deleteEvent: async (req, res) => {
    try {
      const event = await Event.findById(req.params.id);

      if (!event) {
        return res.status(404).json({
          success: false,
          message: "Event not found",
        });
      }

      if (event.createdBy.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: "Not authorized to delete this event",
        });
      }

      await Event.findByIdAndDelete(req.params.id);

      return res.status(200).json({
        success: true,
        message: "Event deleted successfully",
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  },
};

module.exports = eventController;
