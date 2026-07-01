import mongoose from "mongoose";

const connectDB = async () => {
  try {
    console.log("Trying to connect MongoDB...");
    console.log("MONGO_URI exists:", !!process.env.MONGO_URI);

    await mongoose.connect(process.env.MONGO_URI as string, {
      dbName: "Zomato_Clone",
      serverSelectionTimeoutMS: 5000,
    });

    console.log("connected to mongodb");
  } catch (error) {
    console.log("MongoDB connection error:", error);
    throw error;
  }
};

export default connectDB;