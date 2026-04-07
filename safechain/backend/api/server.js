const app = require("./app");
const mongoose = require("mongoose");
require("dotenv").config({ path: "../../.env" });

const PORT = process.env.PORT || 3001;

async function startServer() {
  const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/safechain";
  
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("✅ Using Real MongoDB:", MONGODB_URI);
  } catch (err) {
    console.log("⚠️ Real MongoDB not found. Starting In-Memory MongoDB for Demo...");
    try {
      const { MongoMemoryServer } = require("mongodb-memory-server");
      const mongoServer = await MongoMemoryServer.create({
        instance: { port: 27017, dbName: "safechain" }
      });
      const uri = mongoServer.getUri();
      await mongoose.connect(uri);
      console.log("🚀 In-Memory MongoDB running at:", uri);
    } catch (memErr) {
      console.error("❌ Failed to start In-Memory MongoDB:", memErr.message);
      process.exit(1);
    }
  }

  app.listen(PORT, () => {
    console.log(`✅ SafeChain API running on http://localhost:${PORT}`);
    console.log(`💡 Demo Authority Login: admin / craftathon2026`);
  });
}

startServer();
