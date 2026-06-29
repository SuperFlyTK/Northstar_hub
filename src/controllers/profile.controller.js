const User = require("../models/User");
const AppError = require("../utils/app-error");
const asyncHandler = require("../utils/async-handler");

exports.getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id).select("-password");

  if (!user) {
    throw new AppError(404, "Profile not found");
  }

  res.json(user);
});

exports.updateProfile = asyncHandler(async (req, res) => {
  const { fullName, username, phone, themePreference } = req.body;

  const existingUsername = await User.findOne({
    username,
    _id: { $ne: req.user.id }
  });

  if (existingUsername) {
    throw new AppError(409, "This username is already taken");
  }

  const updatedUser = await User.findByIdAndUpdate(
    req.user.id,
    {
      fullName,
      username,
      phone,
      themePreference
    },
    {
      new: true,
      runValidators: true
    }
  ).select("-password");

  res.json({
    message: "Profile updated successfully",
    user: updatedUser
  });
});
