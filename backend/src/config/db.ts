import mongoose from "mongoose";

const connectDB = async () => {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error("MONGO_URI is not set");
  }
  try {
    await mongoose.connect(uri);
    console.log("mongoDb connected");
  } catch (error) {
    console.log("Failed to connect MongoDB", error instanceof Error ? error.message : error);
    process.exit(1);
  }
};

export default connectDB;