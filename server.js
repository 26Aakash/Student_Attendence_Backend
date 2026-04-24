const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

const connectDB = require("./config/db");
const studentRoutes = require("./routes/studentRoutes");
const attendanceRoutes = require("./routes/attendanceRoutes");
const notFound = require("./middleware/notFoundMiddleware");
const errorHandler = require("./middleware/errorMiddleware");
const Student = require("./models/Student");
const Attendance = require("./models/Attendance");

dotenv.config();

const app = express();

// Built-in and third-party middleware.
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.status(200).json({ message: "Student Attendance System API is running" });
});

app.use("/api/students", studentRoutes);
app.use("/api/attendance", attendanceRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const seedData = async () => {
  try {
    const studentCount = await Student.countDocuments();
    if (studentCount === 0) {
      console.log("Seeding dummy students...");
      const students = [
        { name: "Alice Johnson", rollNo: 1, class: "10A" },
        { name: "Bob Smith", rollNo: 2, class: "10A" },
        { name: "Charlie Brown", rollNo: 3, class: "10B" },
        { name: "Diana Prince", rollNo: 4, class: "10B" },
        { name: "Eve Wilson", rollNo: 5, class: "10C" },
      ];
      const createdStudents = await Student.insertMany(students);
      console.log("Dummy students created:", createdStudents.length);

      // Seed attendance for today and yesterday
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);

      const attendanceRecords = [];
      createdStudents.forEach((student, index) => {
        // Today: mix of present/absent
        attendanceRecords.push({
          studentId: student._id,
          date: today,
          status: index % 2 === 0 ? "Present" : "Absent",
        });
        // Yesterday: all present
        attendanceRecords.push({
          studentId: student._id,
          date: yesterday,
          status: "Present",
        });
      });

      await Attendance.insertMany(attendanceRecords);
      console.log("Dummy attendance records created:", attendanceRecords.length);
    } else {
      console.log("Dummy data already exists, skipping seed.");
    }
  } catch (error) {
    console.error("Error seeding data:", error.message);
  }
};

const startServer = async () => {
  try {
    // Start the API only after MongoDB is available.
    await connectDB();

    await seedData();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

process.on("unhandledRejection", (error) => {
  console.error("Unhandled promise rejection:", error.message);
  process.exit(1);
});

startServer();
