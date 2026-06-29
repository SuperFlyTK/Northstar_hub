const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const { MONGO_URI, USE_MEMORY_DEMO } = require("./env");

let memoryServer;

async function connectDB() {
  const uri = USE_MEMORY_DEMO
    ? await (async () => {
        memoryServer = await MongoMemoryServer.create();
        return memoryServer.getUri();
      })()
    : MONGO_URI;

  await mongoose.connect(uri);
  console.log(
    USE_MEMORY_DEMO
      ? "MongoDB memory demo connected"
      : "MongoDB connected"
  );
}

module.exports = connectDB;
