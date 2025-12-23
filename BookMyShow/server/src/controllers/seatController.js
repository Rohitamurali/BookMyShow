const { v4: uuidv4 } = require("uuid");

// In-memory storage
let shows = {};
let seats = {};

// Load show from memory
const loadShow = async (showId) => {
  if (!seats[showId]) {
    return null;
  }
  return seats[showId];
};

// Save show to memory
const saveShow = async (showId, seatsData) => {
  seats[showId] = {};
  seatsData.forEach((seat) => {
    seats[showId][seat.seatId] = seat;
  });
  shows[showId] = { id: showId };
};

// Clean expired holds for a show
const cleanExpiredHolds = async (showId) => {
  const showSeats = await loadShow(showId);
  if (!showSeats) return;

  const now = new Date();
  let updated = false;

  Object.keys(showSeats).forEach((seatId) => {
    const seat = showSeats[seatId];
    if (seat.status === "HELD" && seat.holdExpiresAt && new Date(seat.holdExpiresAt) < now) {
      seat.status = "AVAILABLE";
      seat.holdBy = null;
      seat.holdExpiresAt = null;
      seat.holdId = null;
      updated = true;
    }
  });

  if (updated) {
    // Real-time notification
    const io = global.io;
    if (io) io.to(`show-${showId}`).emit("seats-refresh", { showId });
  }
};

// Global cleanup function
exports.cleanupExpiredHolds = async (io) => {
  global.io = io; // store globally for other functions
  const now = new Date();
  let cleanedCount = 0;

  for (const showId of Object.keys(seats)) {
    const showSeats = seats[showId];
    let updated = false;

    Object.keys(showSeats).forEach((seatId) => {
      const seat = showSeats[seatId];
      if (seat.status === "HELD" && seat.holdExpiresAt && new Date(seat.holdExpiresAt) < now) {
        seat.status = "AVAILABLE";
        seat.holdBy = null;
        seat.holdExpiresAt = null;
        seat.holdId = null;
        cleanedCount++;
        updated = true;
      }
    });

    if (updated && io) {
      io.to(`show-${showId}`).emit("seats-refresh", { showId });
    }
  }

  if (cleanedCount > 0) {
    console.log(`Cleaned up ${cleanedCount} expired holds`);
  }
};

// Helper to emit seat updates
const emitSeatUpdate = (req, showId, seatData) => {
  const io = req.app.get("io");
  if (io) {
    io.to(`show-${showId}`).emit("seat-updated", seatData);
    io.to(`show-${showId}`).emit("seats-refresh", { showId });
  }
};

// Seed Seats
exports.seedSeats = async (req, res) => {
  try {
    const showId = uuidv4();
    const seatsToCreate = [];

    for (let i = 1; i <= 30; i++) {
      const seatId = `A${i}`;
      const seat = {
        id: uuidv4(),
        seatId: seatId,
        status: "AVAILABLE",
        holdBy: null,
        holdExpiresAt: null,
        holdId: null,
        bookedBy: null,
        bookedAt: null,
        ShowId: showId,
      };
      seatsToCreate.push(seat);
    }

    await saveShow(showId, seatsToCreate);

    emitSeatUpdate(req, showId, { showId, seats: seatsToCreate });

    res.json({ showId });
  } catch (error) {
    console.error("Seed error:", error);
    res.status(500).json({ error: error.message });
  }
};

// Get all seats
exports.getSeats = async (req, res) => {
  try {
    const { showId } = req.query;
    if (!showId || !seats[showId]) return res.json([]);

    await cleanExpiredHolds(showId);

    const allSeats = Object.values(seats[showId]).sort((a, b) => {
      const numA = parseInt(a.seatId.substring(1));
      const numB = parseInt(b.seatId.substring(1));
      return numA - numB;
    });

    res.json(allSeats);
  } catch (error) {
    console.error("Get seats error:", error);
    res.status(500).json({ error: error.message });
  }
};

// Get single seat
exports.getSeat = async (req, res) => {
  try {
    const { showId, seatId } = req.query;
    if (!showId || !seatId || !seats[showId] || !seats[showId][seatId]) {
      return res.status(404).json({ error: "Seat not found" });
    }

    await cleanExpiredHolds(showId);

    res.json({ ...seats[showId][seatId] });
  } catch (error) {
    console.error("Get seat error:", error);
    res.status(500).json({ error: error.message });
  }
};

// Hold seat
exports.holdSeat = async (req, res) => {
  try {
    const { showId, seatId, name } = req.body;
    if (!showId || !seatId || !name || !seats[showId] || !seats[showId][seatId]) {
      return res.status(404).json({ error: "Seat not found" });
    }

    await cleanExpiredHolds(showId);

    const seat = seats[showId][seatId];

    if (seat.status === "BOOKED") {
      return res.json({ success: false, message: "Seat is already booked", seat: { ...seat } });
    }

    if (seat.status === "HELD") {
      return res.json({
        success: false,
        message: "Seat is currently held by someone else.",
        seat: { ...seat },
        bookingId: seat.holdId,
        heldBy: seat.holdBy,
      });
    }

    const holdId = uuidv4();
    const holdExpiresAt = new Date(Date.now() + 60 * 1000); // 1 minute

    seat.status = "HELD";
    seat.holdBy = name;
    seat.holdExpiresAt = holdExpiresAt;
    seat.holdId = holdId;

    emitSeatUpdate(req, showId, { seat: { ...seat } });

    res.json({ success: true, message: "HELD", seat: { ...seat }, bookingId: holdId, heldBy: name });
  } catch (error) {
    console.error("Hold seat error:", error);
    res.status(500).json({ error: error.message });
  }
};

// Confirm booking
exports.confirmBooking = async (req, res) => {
  try {
    const { showId, seatId, name, holdId } = req.body;
    if (!showId || !seatId || !name || !holdId || !seats[showId] || !seats[showId][seatId]) {
      return res.status(404).json({ error: "Seat not found" });
    }

    await cleanExpiredHolds(showId);

    const seat = seats[showId][seatId];

    if (seat.status !== "HELD" || seat.holdId !== holdId || seat.holdBy !== name) {
      return res.json({ success: false, message: "Invalid hold.", seat: { ...seat } });
    }

    if (seat.holdExpiresAt && new Date(seat.holdExpiresAt) < new Date()) {
      seat.status = "AVAILABLE";
      seat.holdBy = null;
      seat.holdExpiresAt = null;
      seat.holdId = null;

      emitSeatUpdate(req, showId, { seat: { ...seat } });

      return res.json({ success: false, message: "Hold expired. Please try again.", seat: { ...seat } });
    }

    seat.status = "BOOKED";
    seat.bookedBy = name;
    seat.bookedAt = new Date();
    seat.holdBy = null;
    seat.holdExpiresAt = null;

    emitSeatUpdate(req, showId, { seat: { ...seat } });

    res.json({ success: true, message: "CONFIRMED", seat: { ...seat }, bookingId: holdId, bookedBy: name });
  } catch (error) {
    console.error("Confirm booking error:", error);
    res.status(500).json({ error: error.message });
  }
};

// Cancel Hold
exports.cancelHold = async (req, res) => {
  try {
    const { showId, seatId, holdId } = req.body;
    if (!showId || !seatId || !seats[showId] || !seats[showId][seatId]) {
      return res.status(404).json({ error: "Seat not found" });
    }

    const seat = seats[showId][seatId];

    if (seat.status === "HELD" && (!holdId || seat.holdId === holdId)) {
      seat.status = "AVAILABLE";
      seat.holdBy = null;
      seat.holdExpiresAt = null;
      seat.holdId = null;

      emitSeatUpdate(req, showId, { seat: { ...seat } });

      return res.json({ message: "Hold Cancelled", seat: { ...seat } });
    }

    res.json({ message: "No active hold to cancel", seat: { ...seat } });
  } catch (error) {
    console.error("Cancel hold error:", error);
    res.status(500).json({ error: error.message });
  }
};
