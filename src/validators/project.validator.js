const mongoose = require("mongoose");
const AppError = require("../utils/app-error");

const STATUS = ["planning", "active", "completed"];
const COLOR_REGEX = /^#([0-9A-F]{3}|[0-9A-F]{6})$/i;

function validateProjectBody(body) {
  if (!body.name || body.name.trim().length < 3) {
    throw new AppError(400, "Project name must be at least 3 characters");
  }

  if (!body.description || body.description.trim().length < 10) {
    throw new AppError(400, "Project description must be at least 10 characters");
  }

  if (!body.category || body.category.trim().length < 3) {
    throw new AppError(400, "Project category must be at least 3 characters");
  }

  if (!COLOR_REGEX.test(body.color || "")) {
    throw new AppError(400, "Project color must be a valid hex value");
  }

  if (!STATUS.includes(body.status)) {
    throw new AppError(400, "Project status is invalid");
  }

  body.name = body.name.trim();
  body.description = body.description.trim();
  body.category = body.category.trim();
}

exports.createProject = (req, res, next) => {
  try {
    validateProjectBody(req.body);
    next();
  } catch (error) {
    next(error);
  }
};

exports.updateProject = (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      throw new AppError(400, "Invalid project id");
    }

    validateProjectBody(req.body);
    next();
  } catch (error) {
    next(error);
  }
};
