const AppError = require("../utils/app-error");

const PHONE_REGEX = /^\+?[0-9]{10,15}$/;
const THEMES = ["light", "dark", "system"];

exports.updateProfile = (req, res, next) => {
  try {
    const { fullName, username, phone, themePreference } = req.body;

    if (!fullName || fullName.trim().length < 3) {
      throw new AppError(400, "Full name must be at least 3 characters");
    }

    if (!username || username.trim().length < 3) {
      throw new AppError(400, "Username must be at least 3 characters");
    }

    if (!PHONE_REGEX.test((phone || "").trim())) {
      throw new AppError(400, "Phone number format is invalid");
    }

    if (!THEMES.includes(themePreference)) {
      throw new AppError(400, "Theme preference is invalid");
    }

    req.body.fullName = fullName.trim();
    req.body.username = username.trim();
    req.body.phone = phone.trim();
    next();
  } catch (error) {
    next(error);
  }
};
