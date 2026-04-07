const app = require("./app");
const mongoose = require("mongoose");
require("dotenv").config();

const PORT = process.env.PORT || 3001;

async function startInMemoryDB() {
  try {
    const { MongoMemoryServer } = require("mongodb-memory-server");
    const mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await mongoose.connect(uri);
    console.log("🚀 In-Memory MongoDB running at:", uri);
  } catch (memErr) {
    console.error("❌ Failed to start In-Memory MongoDB:", memErr.message);
    process.exit(1);
  }
}

async function startServer() {
  const MONGODB_URI = process.env.MONGODB_URI;
  
  if (MONGODB_URI) {
    try {
      console.log("🛠️ Attempting Cloud Connection...");
      await mongoose.connect(MONGODB_URI, { 
        serverSelectionTimeoutMS: 5000,
        connectTimeoutMS: 5000
      });
      console.log("✅ Successfully Connected to Atlas Cloud!");
    } catch (err) {
      console.log("❌ Connection Error Detail:", err.message);
      console.log("⚠️ Cloud Database Connection Failed. Falling back to In-Memory...");
      await startInMemoryDB();
    }
  } else {
    console.log("⚠️ No MONGODB_URI found. Starting In-Memory MongoDB for local development...");
    await startInMemoryDB();
  }

  app.listen(PORT, () => {
    console.log(`✅ SafeChain API running on port ${PORT}`);
    console.log(`💡 Demo Authority Login: admin / craftathon2026`);
  });
}

startServer();
