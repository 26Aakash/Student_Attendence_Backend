const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Student name is required"],
      trim: true,
    },
    rollNo: {
      type: Number,
      required: [true, "Roll number is required"],
      unique: true,
    },
    class: {
      type: String,
      required: [true, "Class is required"],
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Student", studentSchema);
