import mongoose from "mongoose";

let connecting = null;

// Reuses one connection per process; serverless instances call it on every request.
export const connectDatabase = (uri) => {
  if (mongoose.connection.readyState === 1) return Promise.resolve();
  if (!connecting) {
    connecting = mongoose
      .connect(uri, { serverSelectionTimeoutMS: 10000, family: 4 })
      .catch((error) => {
        connecting = null;
        throw error;
      });
  }
  return connecting;
};
