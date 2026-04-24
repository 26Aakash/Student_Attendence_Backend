const mongoose = require("mongoose");

const getStartOfDayUTC = (value = new Date()) => {
  const date = new Date(value);
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
};

const attendanceSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: [true, "Student ID is required"],
    },
    date: {
      type: Date,
      default: () => getStartOfDayUTC(),
    },
    status: {
      type: String,
      enum: ["Present", "Absent"],
      required: [true, "Attendance status is required"],
    },
  },
  {
    timestamps: true,
  }
);

// Prevent multiple attendance entries for the same student on the same day.
attendanceSchema.index({ studentId: 1, date: 1 }, { unique: true });

attendanceSchema.pre("validate", function normalizeAttendanceDate(next) {
  if (this.date) {
    this.date = getStartOfDayUTC(this.date);
  }

  next();
});

module.exports = mongoose.model("Attendance", attendanceSchema);
