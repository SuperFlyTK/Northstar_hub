const mongoose = require("mongoose");
const AppError = require("../utils/app-error");

const STATUS = ["pending", "in_progress", "done"];
const PRIORITY = ["low", "medium", "high"];

function validateTaskBody(body) {
  if (!body.title || body.title.trim().length < 3) {
    throw new AppError(400, "Task title must be at least 3 characters");
  }

  if (!body.description || body.description.trim().length < 10) {
    throw new AppError(400, "Task description must be at least 10 characters");
  }

  if (!STATUS.includes(body.status)) {
    throw new AppError(400, "Task status is invalid");
  }

  if (!PRIORITY.includes(body.priority)) {
    throw new AppError(400, "Task priority is invalid");
  }

  if (!body.project || !mongoose.Types.ObjectId.isValid(body.project)) {
    throw new AppError(400, "Please choose a valid project");
  }

  if (!body.dueDate || Number.isNaN(Date.parse(body.dueDate))) {
    throw new AppError(400, "Task due date is invalid");
  }

  const estimatedHours = Number(body.estimatedHours);
  if (!Number.isInteger(estimatedHours) || estimatedHours < 1 || estimatedHours > 100) {
    throw new AppError(400, "Estimated hours must be a whole number between 1 and 100");
  }

  body.title = body.title.trim();
  body.description = body.description.trim();
  body.estimatedHours = estimatedHours;
}

exports.createTask = (req, res, next) => {
  try {
    validateTaskBody(req.body);
    next();
  } catch (error) {
    next(error);
  }
};

exports.updateTask = (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      throw new AppError(400, "Invalid task id");
    }

    validateTaskBody(req.body);
    next();
  } catch (error) {
    next(error);
  }
};
