const express = require("express");
const router = express.Router();
const seat = require("../controllers/seatController");

router.get("/seed", seat.seedSeats);
router.get("/seats", seat.getSeats);
router.get("/seat", seat.getSeat);
router.post("/hold", seat.holdSeat);
router.post("/confirm", seat.confirmBooking);
router.post("/cancel", seat.cancelHold);

module.exports = router;
