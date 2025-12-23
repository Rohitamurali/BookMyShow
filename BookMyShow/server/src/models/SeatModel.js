const mongoose = require("mongoose");

const seatSchema = new mongoose.Schema({
  seatId: {
    type: String,
    required: true,
  },
  showId: {
    type: String,
    required: true,
    ref: "Show",
  },
  status: {
    type: String,
    enum: ["AVAILABLE", "HELD", "BOOKED"],
    default: "AVAILABLE",
  },
  holdBy: {
    type: String,
    default: null,
  },
  holdExpiresAt: {
    type: Date,
    default: null,
  },
  holdId: {
    type: String,
    default: null,
  },
  bookedBy: {
    type: String,
    default: null,
  },
  bookedAt: {
    type: Date,
    default: null,
  },
}, {
  timestamps: false,
});

// Compound index for faster queries
seatSchema.index({ showId: 1, seatId: 1 }, { unique: true });
seatSchema.index({ showId: 1, status: 1 });
seatSchema.index({ status: 1, holdExpiresAt: 1 });

const Seat = mongoose.model("Seat", seatSchema);

module.exports = Seat;

