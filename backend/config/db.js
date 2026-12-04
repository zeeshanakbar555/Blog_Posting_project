const mongoose = require("mongoose");

// Cached connection so it is reused across serverless invocations
let cached = global._mongoose;
if (!cached) cached = global._mongoose = { conn: null, promise: null };

const connectDB = async () => {
  if (cached.conn) return cached.conn;
  const uri = process.env.MONGODB_URI || process.env.MONGO_URL;
  if (!cached.promise) {
    cached.promise = mongoose
      .connect(uri, { bufferCommands: false })
      .then((m) => {
        console.log(`Connected to Mongodb Database ${m.connection.host}`);
        return m;
      });
  }
  try {
    cached.conn = await cached.promise;
  } catch (error) {
    cached.promise = null;
    throw error;
  }
  return cached.conn;
};

module.exports = connectDB;
