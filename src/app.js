const express = require("express");
const cors = require("cors");
const path = require("path");

const connectDB = require("./config/db");
const bootstrapDemoData = require("./config/bootstrap");
const { PORT } = require("./config/env");
const notFound = require("./middleware/not-found.middleware");
const errorHandler = require("./middleware/error.middleware");

const app = express();

app.use(
  cors({
    origin: true,
    credentials: false
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use("/api/auth", require("./routes/auth.routes"));
app.use("/api/profile", require("./routes/profile.routes"));
app.use("/api/projects", require("./routes/project.routes"));
app.use("/api/tasks", require("./routes/task.routes"));
app.use("/api/admin", require("./routes/admin.routes"));

app.use(express.static(path.join(__dirname, "../public")));

app.use(notFound);
app.use(errorHandler);

async function start() {
  await connectDB();
  await bootstrapDemoData();

  app.listen(PORT, () => {
    console.log(`Northstar Hub server is running on port ${PORT}`);
  });
}

start().catch((error) => {
  console.error("Startup error:", error.message);
  process.exit(1);
});
