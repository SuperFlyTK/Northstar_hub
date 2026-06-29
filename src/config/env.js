const path = require("path");
const dotenv = require("dotenv");

dotenv.config({ path: path.resolve(process.cwd(), ".env") });

const config = {
  NODE_ENV: process.env.NODE_ENV || "development",
  PORT: Number(process.env.PORT) || 10000,
  MONGO_URI: process.env.MONGO_URI || "",
  USE_MEMORY_DEMO: process.env.USE_MEMORY_DEMO === "true",
  JWT_SECRET: process.env.JWT_SECRET || "",
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "1d",
  DEFAULT_ADMIN_EMAIL: process.env.DEFAULT_ADMIN_EMAIL || "",
  DEFAULT_ADMIN_PASSWORD: process.env.DEFAULT_ADMIN_PASSWORD || "",
  DEFAULT_ADMIN_PHONE: process.env.DEFAULT_ADMIN_PHONE || "+77010000001",
  DEFAULT_USER_EMAIL: process.env.DEFAULT_USER_EMAIL || "",
  DEFAULT_USER_PASSWORD: process.env.DEFAULT_USER_PASSWORD || "",
  DEFAULT_USER_PHONE: process.env.DEFAULT_USER_PHONE || "+77010000002"
};

const missing = ["JWT_SECRET"].filter((key) => !config[key]);

if (!config.USE_MEMORY_DEMO && !config.MONGO_URI) {
  missing.unshift("MONGO_URI");
}

if (missing.length > 0) {
  throw new Error(
    `Missing required environment variables: ${missing.join(", ")}`
  );
}

module.exports = config;
