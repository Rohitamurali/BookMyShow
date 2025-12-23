const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    // MongoDB connection string - defaults to localhost
    const mongoURI = process.env.MONGODB_URI || "mongodb://localhost:27017/bookmyshow";
    
    await mongoose.connect(mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log("✅ MongoDB Connected Successfully!");
    console.log(`📦 Database: ${mongoose.connection.name}`);
  } catch (error) {
    console.error("❌ MongoDB connection error:", error.message);
    console.log("💡 Make sure MongoDB is running on your system");
    process.exit(1);
  }
};

// Handle connection events
mongoose.connection.on("disconnected", () => {
  console.log("⚠️ MongoDB disconnected");
});

mongoose.connection.on("error", (err) => {
  console.error("❌ MongoDB error:", err);
});

module.exports = connectDB;

