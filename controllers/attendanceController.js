const mongoose = require("mongoose");

const Attendance = require("../models/Attendance");
const Student = require("../models/Student");

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const getStartOfDayUTC = (value = new Date()) => {
  const date = new Date(value);

  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())
  );
};

const isValidDateInput = (value) => !Number.isNaN(new Date(value).getTime());

const createAttendance = async (req, res, next) => {
  try {
    const { studentId, date, status } = req.body;

    if (!studentId || !status) {
      return res.status(400).json({
        message: "studentId and status are required",
      });
    }

    if (!isValidObjectId(studentId)) {
      return res.status(400).json({ message: "Invalid student ID" });
    }

    if (!["Present", "Absent"].includes(status)) {
      return res.status(400).json({
        message: 'Status must be either "Present" or "Absent"',
      });
    }

    const student = await Student.findById(studentId);

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    if (date && !isValidDateInput(date)) {
      return res.status(400).json({ message: "Invalid attendance date" });
    }

    const normalizedDate = getStartOfDayUTC(date || new Date());

    const existingAttendance = await Attendance.findOne({
      studentId,
      date: normalizedDate,
    });

    if (existingAttendance) {
      return res.status(409).json({
        message: "Attendance already marked for this student on this date",
      });
    }

    const attendance = await Attendance.create({
      studentId,
      date: normalizedDate,
      status,
    });

    const populatedAttendance = await attendance.populate(
      "studentId",
      "name rollNo class"
    );

    return res.status(201).json(populatedAttendance);
  } catch (error) {
    return next(error);
  }
};

const getAttendanceRecords = async (req, res, next) => {
  try {
    const attendance = await Attendance.find()
      .populate("studentId", "name rollNo class")
      .sort({ date: -1, createdAt: -1 });

    return res.status(200).json(attendance);
  } catch (error) {
    return next(error);
  }
};

const getAttendanceById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid attendance ID" });
    }

    const attendance = await Attendance.findById(id).populate(
      "studentId",
      "name rollNo class"
    );

    if (!attendance) {
      return res.status(404).json({ message: "Attendance record not found" });
    }

    return res.status(200).json(attendance);
  } catch (error) {
    return next(error);
  }
};

const updateAttendance = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { studentId, date, status } = req.body;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid attendance ID" });
    }

    if (!studentId || !status) {
      return res.status(400).json({
        message: "studentId and status are required",
      });
    }

    if (!isValidObjectId(studentId)) {
      return res.status(400).json({ message: "Invalid student ID" });
    }

    if (!["Present", "Absent"].includes(status)) {
      return res.status(400).json({
        message: 'Status must be either "Present" or "Absent"',
      });
    }

    const attendance = await Attendance.findById(id);

    if (!attendance) {
      return res.status(404).json({ message: "Attendance record not found" });
    }

    const student = await Student.findById(studentId);

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    if (date && !isValidDateInput(date)) {
      return res.status(400).json({ message: "Invalid attendance date" });
    }

    const normalizedDate = getStartOfDayUTC(date || attendance.date);

    const duplicateAttendance = await Attendance.findOne({
      studentId,
      date: normalizedDate,
      _id: { $ne: id },
    });

    if (duplicateAttendance) {
      return res.status(409).json({
        message: "Attendance already marked for this student on this date",
      });
    }

    attendance.studentId = studentId;
    attendance.date = normalizedDate;
    attendance.status = status;

    await attendance.save();

    const populatedAttendance = await attendance.populate(
      "studentId",
      "name rollNo class"
    );

    return res.status(200).json(populatedAttendance);
  } catch (error) {
    return next(error);
  }
};

const deleteAttendance = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid attendance ID" });
    }

    const attendance = await Attendance.findById(id);

    if (!attendance) {
      return res.status(404).json({ message: "Attendance record not found" });
    }

    await attendance.deleteOne();

    return res.status(200).json({
      message: "Attendance record deleted successfully",
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createAttendance,
  getAttendanceRecords,
  getAttendanceById,
  updateAttendance,
  deleteAttendance,
};
