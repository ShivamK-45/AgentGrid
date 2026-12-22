import mongoose from "mongoose";

export const connectDB = async () => {
    const mongodbURI = process.env.MONGODB_URI;
    if(!mongodbURI) {
        console.error("MONGODB_URI is not defined in the environment variables.");
        process.exit(1);
    }

    try {
        mongoose.connection.on('connected', () => {
            console.log("Connected to MongoDB");
        })
        await mongoose.connect(mongodbURI)
    } catch (error) {
        console.error("Error connecting to MongoDB:", error);
        process.exit(1);
    }
}