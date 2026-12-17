import mongoose from "mongoose";

const counterSchema = new mongoose.Schema({
  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Company",
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  seq: {
    type: Number,
    default: 0,
  },
});

counterSchema.index({ company: 1, name: 1 }, { unique: true });

const Counter = mongoose.model("Counter", counterSchema);

// Atomic increment, so concurrent requests never receive the same number.
export const nextSequence = async (company, name) => {
  const counter = await Counter.findOneAndUpdate(
    { company, name },
    { $inc: { seq: 1 } },
    { upsert: true, returnDocument: "after" },
  );
  return counter.seq;
};

export default Counter;
