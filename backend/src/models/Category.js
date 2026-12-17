import mongoose from "mongoose";

const categorySchema = new mongoose.Schema(
  {
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      required: true,
    },
    parent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      default: null,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    defaultPriority: {
      type: String,
      enum: ["low", "medium", "high", "critical"],
      default: "medium",
    },
    color: {
      type: String,
      default: "#94a3b8",
    },
    active: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

// Case-insensitive uniqueness of a name among siblings of the same company.
categorySchema.index(
  { company: 1, parent: 1, name: 1 },
  { unique: true, collation: { locale: "pt", strength: 2 } },
);

const Category = mongoose.model("Category", categorySchema);

export default Category;
