const hre = require("hardhat");
const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../../api/.env") });

async function main() {
  console.log("Starting Seeding Process...");
  const mongoUri = process.env.MONGODB_URI || "mongodb://localhost:27017/safechain";
  await mongoose.connect(mongoUri);
  console.log("MongoDB connected to:", mongoUri);

  const Report = require("../../api/models/Report");
  await Report.deleteMany({});
  console.log("Cleared old database records.");

  let reporterAddress = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512"; // Default fallback
  try {
    const contracts = require("../../api/config/contracts.json");
    if (contracts.POCSO_REPORTER_ADDRESS) reporterAddress = contracts.POCSO_REPORTER_ADDRESS;
  } catch (e) {
    console.warn("Contracts config not found, using fallback address.");
  }

  const signers = await hre.ethers.getSigners();
  const reporter = await hre.ethers.getContractAt("POCSOReporter", reporterAddress);
  console.log("Interacting with POCSOReporter at:", reporterAddress);

  const seedData = [
    { riskScore: 95, contentType: 0, category: "Child Sexual Abuse Material", flags: ["TOR_DETECTED", "KNOWN_OFFENDER"], status: 2 },
    { riskScore: 88, contentType: 0, category: "Child Sexual Abuse Material", flags: ["KNOWN_OFFENDER"], status: 1 },
    { riskScore: 91, contentType: 0, category: "Child Sexual Abuse Material", flags: ["TOR_DETECTED", "ENCRYPTED_CONTENT"], status: 3 },
    { riskScore: 85, contentType: 0, category: "Child Sexual Abuse Material", flags: ["SUSPICIOUS_DOMAIN"], status: 2 },
    { riskScore: 93, contentType: 0, category: "Child Sexual Abuse Material", flags: ["TOR_DETECTED"], status: 0 },
    { riskScore: 62, contentType: 1, category: "Grooming Attempt", flags: ["SUSPICIOUS_DOMAIN"], status: 1 },
    { riskScore: 55, contentType: 1, category: "Grooming Attempt", flags: ["OBFUSCATED"], status: 0 },
    { riskScore: 71, contentType: 1, category: "Grooming Attempt", flags: ["SUSPICIOUS_DOMAIN", "OBFUSCATED"], status: 1 },
    { riskScore: 48, contentType: 2, category: "Exploitation Content", flags: [], status: 0 },
    { riskScore: 67, contentType: 2, category: "Exploitation Content", flags: ["OBFUSCATED"], status: 1 },
    { riskScore: 22, contentType: 4, category: "General Harmful Content", flags: [], status: 3 },
    { riskScore: 18, contentType: 4, category: "General Harmful Content", flags: [], status: 3 },
    { riskScore: 35, contentType: 3, category: "Distribution Network", flags: ["SUSPICIOUS_DOMAIN"], status: 0 },
    { riskScore: 44, contentType: 3, category: "Distribution Network", flags: [], status: 0 },
    { riskScore: 78, contentType: 1, category: "Grooming Attempt", flags: ["TOR_DETECTED"], status: 2 },
  ];

  for (let i = 0; i < seedData.length; i++) {
    const d = seedData[i];
    const reportHash = hre.ethers.keccak256(hre.ethers.toUtf8Bytes(`seed-${i}-${Date.now()}`));
    const ipfsHash = `QmSeed${Math.random().toString(36).substring(2)}`;
    
    let txHash = "";
    let reportId = "safechain-0x" + Math.random().toString(16).substring(2, 16);

    try {
      console.log(`Submitting blockhain TX for report ${i+1}...`);
      const tx = await reporter.submitReport(reportHash, ipfsHash, d.riskScore, d.contentType);
      txHash = tx.hash;
      const receipt = await tx.wait();
      
      const event = receipt.logs.find(log => {
        try { return reporter.interface.parseLog(log).name === "ReportSubmitted"; } catch { return false; }
      });
      if (event) {
        const parsed = reporter.interface.parseLog(event);
        reportId = parsed.args[0].toString();
      }
    } catch (err) {
      console.warn(`Blockchain submit failed for report ${i+1}: ${err.message}. Using Database-only entry.`);
    }

    const riskLevel = d.riskScore > 80 ? "HIGH" : d.riskScore > 30 ? "MEDIUM" : "LOW";
    const daysAgo = Math.floor(Math.random() * 14);

    await Report.create({
      reportId,
      ipfsHash,
      riskScore: d.riskScore,
      riskLevel,
      contentType: d.contentType,
      status: d.status,
      txHash: txHash || "0x" + Math.random().toString(16).substring(2, 66),
      aiFlags: d.flags,
      aiCategory: d.category,
      createdAt: new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000),
    });

    console.log(`✅ [${i+1}/15] Seeded ID: ${reportId}`);
  }

  console.log("\n✅ Seeding complete! All reports in MongoDB. At least some on blockchain.");
  await mongoose.disconnect();
}

main().catch(console.error);
