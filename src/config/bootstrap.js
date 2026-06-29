const bcrypt = require("bcrypt");

const {
  DEFAULT_ADMIN_EMAIL,
  DEFAULT_ADMIN_PASSWORD,
  DEFAULT_ADMIN_PHONE,
  DEFAULT_USER_EMAIL,
  DEFAULT_USER_PASSWORD,
  DEFAULT_USER_PHONE
} = require("./env");
const User = require("../models/User");
const Project = require("../models/Project");
const Task = require("../models/Task");

const DEMO_PROJECTS = [
  {
    name: "Home Operations",
    description: "Bills, errands, appointments, and recurring household tasks.",
    color: "#f97316",
    category: "Personal",
    status: "active"
  },
  {
    name: "Health & Wellness",
    description: "Checkups, workouts, sleep habits, and personal care routines.",
    color: "#10b981",
    category: "Wellness",
    status: "active"
  },
  {
    name: "Money & Planning",
    description: "Budgets, subscriptions, savings goals, and payment reminders.",
    color: "#2563eb",
    category: "Finance",
    status: "planning"
  }
];

const DEMO_TASKS = [
  {
    title: "Plan weekly priorities",
    description: "Break the week into realistic tasks and time blocks.",
    status: "pending",
    priority: "high",
    estimatedHours: 3
  },
  {
    title: "Review upcoming payments",
    description: "Check bills, subscriptions, and renewals due this month.",
    status: "in_progress",
    priority: "medium",
    estimatedHours: 2
  },
  {
    title: "Schedule annual checkup",
    description: "Book an appointment and save the details for follow-up.",
    status: "done",
    priority: "medium",
    estimatedHours: 1
  },
  {
    title: "Update savings targets",
    description: "Adjust monthly goals and note any upcoming large expenses.",
    status: "pending",
    priority: "low",
    estimatedHours: 1
  }
];

function addDays(daysFromNow) {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  return date;
}

async function upsertDemoUser(seed) {
  const hashedPassword = await bcrypt.hash(seed.password, 10);

  return User.findOneAndUpdate(
    { email: seed.email },
    {
      fullName: seed.fullName,
      username: seed.username,
      email: seed.email,
      phone: seed.phone,
      password: hashedPassword,
      role: seed.role,
      themePreference: seed.themePreference || "system"
    },
    {
      new: true,
      upsert: true
    }
  );
}

async function seedProjectsAndTasks(user) {
  const existingProjects = await Project.countDocuments({ owner: user._id });
  if (existingProjects > 0) return;

  const createdProjects = [];
  for (const project of DEMO_PROJECTS) {
    const created = await Project.create({
      ...project,
      owner: user._id
    });
    createdProjects.push(created);
  }

  for (let index = 0; index < DEMO_TASKS.length; index += 1) {
    const task = DEMO_TASKS[index];
    await Task.create({
      ...task,
      dueDate: addDays(index + 2),
      owner: user._id,
      project: createdProjects[index % createdProjects.length]._id
    });
  }
}

async function bootstrapDemoData() {
  if (
    !DEFAULT_ADMIN_EMAIL ||
    !DEFAULT_ADMIN_PASSWORD ||
    !DEFAULT_USER_EMAIL ||
    !DEFAULT_USER_PASSWORD
  ) {
    console.log("Demo users skipped because DEFAULT_* variables are missing.");
    return;
  }

  const admin = await upsertDemoUser({
    fullName: "System Administrator",
    username: "admin",
    email: DEFAULT_ADMIN_EMAIL,
    password: DEFAULT_ADMIN_PASSWORD,
    phone: DEFAULT_ADMIN_PHONE,
    role: "admin",
    themePreference: "dark"
  });

  const standardUser = await upsertDemoUser({
    fullName: "Demo Member",
    username: "member",
    email: DEFAULT_USER_EMAIL,
    password: DEFAULT_USER_PASSWORD,
    phone: DEFAULT_USER_PHONE,
    role: "user",
    themePreference: "light"
  });

  await seedProjectsAndTasks(standardUser);
  await seedProjectsAndTasks(admin);
}

module.exports = bootstrapDemoData;
