import mongoose from "mongoose";
import dns from "node:dns";

dns.setServers(["8.8.8.8", "8.8.4.4"]);

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = {
    conn: null,
    promise: null,
  };
}

const connectDB = async () => {
  try {
    if (cached.conn) {
      return cached.conn;
    }

    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is missing in environment variables");
    }

    if (!cached.promise) {
      cached.promise = mongoose.connect(process.env.MONGODB_URI, {
        dbName: "circleUpDB",
        serverSelectionTimeoutMS: 10000,
      });
    }

    cached.conn = await cached.promise;

    console.log(`MongoDB Connected: ${cached.conn.connection.host}`);
    console.log(`Database: ${cached.conn.connection.name}`);

    return cached.conn;
  } catch (error) {
    cached.promise = null;
    cached.conn = null;

    console.error("MongoDB Connection Failed:", error.message);
    throw error;
  }
};

export default connectDB;