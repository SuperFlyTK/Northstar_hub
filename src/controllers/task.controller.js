const Project = require("../models/Project");
const Task = require("../models/Task");
const AppError = require("../utils/app-error");
const asyncHandler = require("../utils/async-handler");

async function ensureProjectOwnership(projectId, ownerId) {
  const project = await Project.findOne({ _id: projectId, owner: ownerId });

  if (!project) {
    throw new AppError(400, "Selected project was not found for this user");
  }
}

exports.createTask = asyncHandler(async (req, res) => {
  await ensureProjectOwnership(req.body.project, req.user.id);

  const task = await Task.create({
    ...req.body,
    owner: req.user.id
  });

  const populatedTask = await task.populate("project", "name color category status");

  res.status(201).json(populatedTask);
});

exports.getTasks = asyncHandler(async (req, res) => {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 6, 1), 20);
  const search = (req.query.search || "").trim();
  const status = req.query.status || "";
  const priority = req.query.priority || "";
  const project = req.query.project || "";

  const filter = { owner: req.user.id };

  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } }
    ];
  }

  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (project) filter.project = project;

  const [items, total] = await Promise.all([
    Task.find(filter)
      .populate("project", "name color category status")
      .sort({ dueDate: 1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Task.countDocuments(filter)
  ]);

  res.json({
    items,
    page,
    limit,
    total,
    pages: Math.max(Math.ceil(total / limit), 1)
  });
});

exports.updateTask = asyncHandler(async (req, res) => {
  if (req.body.project) {
    await ensureProjectOwnership(req.body.project, req.user.id);
  }

  const task = req.task;
  const fields = [
    "title",
    "description",
    "status",
    "priority",
    "dueDate",
    "estimatedHours",
    "project"
  ];

  fields.forEach((field) => {
    if (req.body[field] !== undefined) {
      task[field] = req.body[field];
    }
  });

  await task.save();
  await task.populate("project", "name color category status");

  res.json(task);
});

exports.deleteTask = asyncHandler(async (req, res) => {
  await req.task.deleteOne();
  res.json({ message: "Task deleted successfully" });
});
