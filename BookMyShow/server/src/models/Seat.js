const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");
const Show = require("./Show");

const Seat = sequelize.define("Seat", {
  seatId: { type: DataTypes.STRING },
  status: { type: DataTypes.STRING, defaultValue: "AVAILABLE" },
  holdBy: { type: DataTypes.STRING },
  holdExpiresAt: { type: DataTypes.DATE },
  holdId: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4 },
  bookedBy: { type: DataTypes.STRING },
  bookedAt: { type: DataTypes.DATE },
});

Show.hasMany(Seat);
Seat.belongsTo(Show);

module.exports = Seat;
