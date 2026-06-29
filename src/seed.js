const mongoose = require("mongoose");
const connectDB = require("./config/db");
const bootstrapDemoData = require("./config/bootstrap");

async function runSeed() {
  await connectDB();
  await bootstrapDemoData();
  console.log("Demo data seeded successfully");
  await mongoose.disconnect();
}

runSeed().catch(async (error) => {
  console.error("Seed failed:", error);
  await mongoose.disconnect();
  process.exit(1);
});
