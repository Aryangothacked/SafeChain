import { ethers } from "ethers";
import { useState, useEffect } from "react";

let contractsConfig = null;

async function loadConfig() {
  if (contractsConfig) return contractsConfig;
  try {
    const res = await fetch("/src/config/contracts.json");
    contractsConfig = await res.json();
    return contractsConfig;
  } catch {
    // Fallback mock config for demo without deployed contracts
    contractsConfig = { mock: true };
    return contractsConfig;
  }
}

export function useContract() {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    loadConfig().then(() => setIsReady(true));
  }, []);

  async function getProvider() {
    if (window.ethereum) return new ethers.BrowserProvider(window.ethereum);
    return new ethers.JsonRpcProvider("http://127.0.0.1:8545");
  }

  async function submitReport(reportHash, ipfsHash, riskScore, contentType) {
    // Use backend API (relayer pattern — user doesn't need ETH)
    const res = await fetch("/api/reports/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reportHash, ipfsHash, riskScore, contentType }),
    });
    if (!res.ok) throw new Error("Submission failed");
    return await res.json();
  }

  async function getReport(reportId) {
    const res = await fetch(`/api/reports/${reportId}`);
    if (!res.ok) throw new Error("Report not found");
    return await res.json();
  }

  async function getTotalReports() {
    const res = await fetch("/api/reports/stats/public");
    const data = await res.json();
    return data.totalReports || 0;
  }

  return { isReady, submitReport, getReport, getTotalReports };
}
