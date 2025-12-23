// const { Sequelize } = require("sequelize");

// Create Sequelize instance
const sequelize = new Sequelize("bms", "root", "password", {
    host: "localhost",
    dialect: "mysql",
    logging: false
  });
  
  // Test connection (optional but useful)
  (async () => {
    try {
      await sequelize.authenticate();
      console.log("✅ MySQL Connected Successfully");
    } catch (error) {
      console.error("❌ MySQL Connection Failed:", error.message);
    }
  })();
  
  module.exports = sequelize;
  