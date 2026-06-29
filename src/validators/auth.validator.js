const AppError = require("../utils/app-error");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^\+?[0-9]{10,15}$/;
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/;

function ensure(value, message) {
  if (!value) {
    throw new AppError(400, message);
  }
}

exports.register = (req, res, next) => {
  try {
    const { fullName, username, email, phone, password } = req.body;

    ensure(fullName && fullName.trim().length >= 3, "Full name must be at least 3 characters");
    ensure(username && username.trim().length >= 3, "Username must be at least 3 characters");
    ensure(EMAIL_REGEX.test((email || "").trim()), "Please provide a valid email address");
    ensure(PHONE_REGEX.test((phone || "").trim()), "Please provide a valid phone number");
    ensure(
      PASSWORD_REGEX.test(password || ""),
      "Password must be at least 8 characters and include uppercase, lowercase, number, and special character"
    );

    req.body.email = email.trim().toLowerCase();
    req.body.username = username.trim();
    req.body.fullName = fullName.trim();
    req.body.phone = phone.trim();
    next();
  } catch (error) {
    next(error);
  }
};

exports.login = (req, res, next) => {
  try {
    const { identifier, password } = req.body;

    ensure(identifier && identifier.trim().length >= 3, "Email or username is required");
    ensure(password && password.length >= 8, "Password is required");

    req.body.identifier = identifier.trim();
    next();
  } catch (error) {
    next(error);
  }
};
