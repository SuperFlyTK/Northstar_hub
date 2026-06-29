const User = require("../models/User");
const Project = require("../models/Project");
const Task = require("../models/Task");
const asyncHandler = require("../utils/async-handler");

exports.getOverview = asyncHandler(async (req, res) => {
  const [users, projects, tasks] = await Promise.all([
    User.countDocuments(),
    Project.countDocuments(),
    Task.countDocuments()
  ]);

  const recentUsers = await User.find()
    .select("fullName email role createdAt")
    .sort({ createdAt: -1 })
    .limit(5);

  const recentTasks = await Task.find()
    .populate("owner", "fullName email")
    .populate("project", "name")
    .sort({ createdAt: -1 })
    .limit(8);

  res.json({
    stats: { users, projects, tasks },
    recentUsers,
    recentTasks
  });
});
