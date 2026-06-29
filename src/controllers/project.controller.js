const Project = require("../models/Project");
const Task = require("../models/Task");
const AppError = require("../utils/app-error");
const asyncHandler = require("../utils/async-handler");

exports.createProject = asyncHandler(async (req, res) => {
  const project = await Project.create({
    ...req.body,
    owner: req.user.id
  });

  res.status(201).json(project);
});

exports.getProjects = asyncHandler(async (req, res) => {
  const projects = await Project.find({ owner: req.user.id }).sort({
    createdAt: -1
  });

  res.json(projects);
});

exports.updateProject = asyncHandler(async (req, res) => {
  const project = await Project.findOneAndUpdate(
    { _id: req.params.id, owner: req.user.id },
    req.body,
    {
      new: true,
      runValidators: true
    }
  );

  if (!project) {
    throw new AppError(404, "Project not found");
  }

  res.json(project);
});

exports.deleteProject = asyncHandler(async (req, res) => {
  const project = await Project.findOne({ _id: req.params.id, owner: req.user.id });

  if (!project) {
    throw new AppError(404, "Project not found");
  }

  const relatedTasks = await Task.countDocuments({ project: project._id });
  if (relatedTasks > 0) {
    throw new AppError(
      400,
      "Delete or move the tasks inside this project before removing it"
    );
  }

  await project.deleteOne();

  res.json({ message: "Project deleted successfully" });
});
