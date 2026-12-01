import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
    initials: { type: String, trim: true, maxlength: 4 },
    color: {
      type: String,
      enum: ["lilac", "peach", "blue", "mint"],
      default: "lilac",
    },
    role: { type: String, trim: true, maxlength: 80 },
  },
  { timestamps: true, versionKey: false },
);

userSchema.index({ email: 1 }, { unique: true });

export default mongoose.model("User", userSchema);
