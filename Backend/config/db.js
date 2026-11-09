import mongoose from "mongoose";
import { setServers } from "node:dns";

const connectDB = async () => {
  try {
    // Use alternative DNS servers for MongoDB Atlas SRV resolution
    setServers(["8.8.8.8", "1.1.1.1"]);

    const mongoURI = process.env.MONGODB_URI;

    if (!mongoURI) {
      throw new Error("MONGODB_URI is missing in environment variables");
    }

    const connection = await mongoose.connect(mongoURI, {
      dbName: "circleUpDB",
      serverSelectionTimeoutMS: 10000,
    });

    console.log(`MongoDB Connected: ${connection.connection.host}`);
    console.log(`Database: ${connection.connection.name}`);

  } catch (error) {
    console.error("MongoDB Connection Failed:", error.message);
    throw error;
  }
};

export default connectDB;