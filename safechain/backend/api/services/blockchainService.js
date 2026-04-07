const { ethers } = require("ethers");
const fs = require("fs");
const path = require("path");

let contracts = {};
let provider, signer;

function loadContracts() {
  try {
    const configPath = path.join(__dirname, "../config/contracts.json");
    if (!fs.existsSync(configPath)) {
      console.warn("⚠️ contracts.json not found. Run deploy script first.");
      return false;
    }
    contracts = JSON.parse(fs.readFileSync(configPath, "utf8"));
    
    const rpcUrl = process.env.SEPOLIA_RPC_URL || "http://127.0.0.1:8545";
    provider = new ethers.JsonRpcProvider(rpcUrl);
    
    if (process.env.PRIVATE_KEY) {
      signer = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
    }
    
    return true;
  } catch (err) {
    console.error("❌ Failed to load contracts:", err.message);
    return false;
  }
}

loadContracts();

async function getReporterContract(withSigner = false) {
  if (!contracts.POCSO_REPORTER_ADDRESS) throw new Error("Contracts not loaded");
  const wallet = withSigner ? signer : provider;
  return new ethers.Contract(contracts.POCSO_REPORTER_ADDRESS, contracts.POCSO_REPORTER_ABI, wallet);
}

async function getCaseManagerContract(withSigner = false) {
  if (!contracts.CASE_MANAGER_ADDRESS) throw new Error("Contracts not loaded");
  const wallet = withSigner ? signer : provider;
  return new ethers.Contract(contracts.CASE_MANAGER_ADDRESS, contracts.CASE_MANAGER_ABI, wallet);
}

module.exports = {
  async submitReport(reportHash, ipfsHash, riskScore, contentType) {
    try {
      const reporter = await getReporterContract(true);
      const tx = await reporter.submitReport(reportHash, ipfsHash, riskScore, contentType);
      const receipt = await tx.wait();
      
      const event = receipt.logs.find(log => {
        try { return reporter.interface.parseLog(log).name === "ReportSubmitted"; } catch { return false; }
      });
      
      let reportId = null;
      if (event) {
        const parsed = reporter.interface.parseLog(event);
        reportId = parsed.args[0];
      }
      
      return { txHash: tx.hash, reportId: reportId?.toString() };
    } catch (err) {
      console.error("submitReport error:", err.message);
      // Return mock for demo if blockchain unavailable
      return { 
        txHash: "0x" + Math.random().toString(16).substr(2, 64), 
        reportId: "0x" + Math.random().toString(16).substr(2, 64),
        mock: true 
      };
    }
  },

  async getReport(reportId) {
    try {
      const reporter = await getReporterContract();
      return await reporter.getReport(reportId);
    } catch (err) {
      return null;
    }
  },

  async updateStatus(reportId, newStatus, notesHash) {
    try {
      const cm = await getCaseManagerContract(true);
      const tx = await cm.updateStatus(reportId, newStatus, notesHash || "");
      await tx.wait();
      return { txHash: tx.hash };
    } catch (err) {
      console.error("updateStatus error:", err.message);
      return { txHash: "0x" + Math.random().toString(16).substr(2, 64), mock: true };
    }
  },

  async getTotalReports() {
    try {
      const reporter = await getReporterContract();
      return Number(await reporter.getTotalReports());
    } catch { return 0; }
  },

  isLoaded() {
    return !!contracts.POCSO_REPORTER_ADDRESS;
  }
};
