const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const User = require("../models/User");
const { JWT_SECRET, JWT_EXPIRES_IN } = require("../config/env");
const AppError = require("../utils/app-error");
const asyncHandler = require("../utils/async-handler");

function signToken(user) {
  return jwt.sign(
    {
      id: user._id.toString(),
      role: user.role
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

exports.register = asyncHandler(async (req, res) => {
  const { fullName, username, email, phone, password } = req.body;

  const existingUser = await User.findOne({
    $or: [{ email }, { username }]
  });

  if (existingUser) {
    throw new AppError(409, "A user with this email or username already exists");
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const user = await User.create({
    fullName,
    username,
    email,
    phone,
    password: passwordHash,
    role: "user"
  });

  res.status(201).json({
    message: "Account created successfully",
    token: signToken(user)
  });
});

exports.login = asyncHandler(async (req, res) => {
  const { identifier, password } = req.body;

  const user = await User.findOne({
    $or: [{ email: identifier.toLowerCase() }, { username: identifier }]
  });

  if (!user) {
    throw new AppError(401, "Invalid credentials");
  }

  const matches = await bcrypt.compare(password, user.password);

  if (!matches) {
    throw new AppError(401, "Invalid credentials");
  }

  res.json({
    message: "Login successful",
    token: signToken(user)
  });
});
