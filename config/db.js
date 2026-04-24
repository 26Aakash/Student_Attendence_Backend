const mongoose = require("mongoose");

const connectWithUri = async (uri) => mongoose.connect(uri);

const connectDB = async () => {
  try {
    const connection = await connectWithUri(process.env.MONGO_URI);
    console.log(`MongoDB connected: ${connection.connection.host}`);
    return connection;
  } catch (error) {
    const shouldTryFallback =
      error.message.includes("querySrv") && process.env.MONGO_URI_FALLBACK;

    if (shouldTryFallback) {
      console.warn(
        "Primary MongoDB SRV connection failed. Trying fallback host list URI."
      );

      try {
        const fallbackConnection = await connectWithUri(process.env.MONGO_URI_FALLBACK);
        console.log(`MongoDB connected: ${fallbackConnection.connection.host}`);
        return fallbackConnection;
      } catch (fallbackError) {
        console.error(`MongoDB fallback connection error: ${fallbackError.message}`);
        throw fallbackError;
      }
    }

    console.error(`MongoDB connection error: ${error.message}`);
    throw error;
  }
};

module.exports = connectDB;
