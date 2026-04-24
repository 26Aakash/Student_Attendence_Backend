const mongoose = require("mongoose");

const Student = require("../models/Student");
const Attendance = require("../models/Attendance");

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);
const hasText = (value) => typeof value === "string" && value.trim().length > 0;

const createStudent = async (req, res, next) => {
  try {
    const { name, rollNo, class: studentClass } = req.body;

    if (!hasText(name) || rollNo === undefined || rollNo === null || !hasText(studentClass)) {
      return res.status(400).json({
        message: "Name, rollNo, and class are required",
      });
    }

    const existingStudent = await Student.findOne({ rollNo });

    if (existingStudent) {
      return res.status(409).json({ message: "Roll number already exists" });
    }

    const student = await Student.create({
      name,
      rollNo,
      class: studentClass,
    });

    return res.status(201).json(student);
  } catch (error) {
    return next(error);
  }
};

const getStudents = async (req, res, next) => {
  try {
    const students = await Student.find().sort({ rollNo: 1 });
    return res.status(200).json(students);
  } catch (error) {
    return next(error);
  }
};

const getStudentById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid student ID" });
    }

    const student = await Student.findById(id);

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    return res.status(200).json(student);
  } catch (error) {
    return next(error);
  }
};

const updateStudent = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, rollNo, class: studentClass } = req.body;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid student ID" });
    }

    if (!hasText(name) || rollNo === undefined || rollNo === null || !hasText(studentClass)) {
      return res.status(400).json({
        message: "Name, rollNo, and class are required",
      });
    }

    const student = await Student.findById(id);

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    const existingStudent = await Student.findOne({
      rollNo,
      _id: { $ne: id },
    });

    if (existingStudent) {
      return res.status(409).json({ message: "Roll number already exists" });
    }

    student.name = name;
    student.rollNo = rollNo;
    student.class = studentClass;

    const updatedStudent = await student.save();

    return res.status(200).json(updatedStudent);
  } catch (error) {
    return next(error);
  }
};

const deleteStudent = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid student ID" });
    }

    const student = await Student.findById(id);

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    await student.deleteOne();
    await Attendance.deleteMany({ studentId: id });

    return res.status(200).json({
      message: "Student deleted successfully",
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createStudent,
  getStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
};
