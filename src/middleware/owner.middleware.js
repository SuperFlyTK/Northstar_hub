const mongoose = require("mongoose");
const Task = require("../models/Task");
const AppError = require("../utils/app-error");
const asyncHandler = require("../utils/async-handler");

module.exports = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError(400, "Invalid task id");
  }

  const task = await Task.findById(id);

  if (!task) {
    throw new AppError(404, "Task not found");
  }

  if (task.owner.toString() !== req.user.id) {
    throw new AppError(403, "You can only modify your own tasks");
  }

  req.task = task;
  next();
});
