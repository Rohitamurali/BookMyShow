const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const Show = sequelize.define("Show", {
  id: {
    type: DataTypes.UUID,
    primaryKey: true,
    defaultValue: DataTypes.UUIDV4
  }
});

module.exports = Show;
