const mongoose = require("mongoose");
const Report = require("./models/Report");
require("dotenv").config();

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/safechain");
  await Report.deleteMany({});
  
  const demoReport = await Report.create({
    reportId: "0xbd587b450ecff8",
    ipfsHash: "QmSeed123Placeholder",
    riskScore: 85,
    riskLevel: "HIGH",
    contentType: 0,
    status: 1, // Under investigation
    txHash: "0x" + Math.random().toString(16).substring(2, 66),
    aiFlags: ["TOR_DETECTED", "SUSPICIOUS_DOMAIN"],
    aiCategory: "Child Sexual Abuse Material",
    createdAt: new Date()
  });

  console.log("✅ Seeded demo report ID:", demoReport.reportId);
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
