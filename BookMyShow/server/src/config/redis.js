const redis = require("redis");

const redisClient = redis.createClient({
  url: "redis://127.0.0.1:6379" // Change host/port if using cloud Redis
});

redisClient.on("connect", () => console.log("✅ Redis connected"));
redisClient.on("error", (err) => console.error("Redis Error:", err));

redisClient.connect(); // Must call connect() in v4

module.exports = redisClient;
