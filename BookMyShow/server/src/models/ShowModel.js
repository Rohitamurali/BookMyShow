const mongoose = require("mongoose");

const showSchema = new mongoose.Schema({
  _id: {
    type: String,
    default: () => require("uuid").v4(),
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
}, {
  _id: true, // Use custom _id
  timestamps: false,
});

const Show = mongoose.model("Show", showSchema);

module.exports = Show;

