const router = require("express").Router();
const { ethers } = require("ethers");
const Report = require("../models/Report");
const blockchainService = require("../services/blockchainService");

// POST /api/reports/submit
router.post("/submit", async (req, res) => {
  try {
    const { reportHash, ipfsHash, riskScore, contentType, aiCategory, aiFlags } = req.body;
    
    if (!reportHash || riskScore === undefined) {
      return res.status(400).json({ error: "reportHash and riskScore are required" });
    }

    const riskLevel = riskScore > 80 ? "HIGH" : riskScore > 30 ? "MEDIUM" : "LOW";
    
    // Submit to blockchain (gracefully handles failure)
    const { txHash, reportId } = await blockchainService.submitReport(
      reportHash,
      ipfsHash || "",
      Math.min(100, Math.max(0, Number(riskScore))),
      Number(contentType) || 0
    );

    const finalReportId = reportId || ("0x" + Math.random().toString(16).substr(2, 64));

    // Save to MongoDB
    const report = await Report.create({
      reportId: finalReportId,
      ipfsHash: ipfsHash || "",
      riskScore: Number(riskScore),
      riskLevel,
      contentType: Number(contentType) || 0,
      status: 0,
      txHash: txHash || "",
      aiCategory: aiCategory || "Unknown",
      aiFlags: aiFlags || [],
    });

    res.json({ success: true, reportId: finalReportId, txHash, timestamp: report.createdAt });
  } catch (err) {
    console.error("Submit error:", err);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/reports/stats/public
router.get("/stats/public", async (req, res) => {
  try {
    const totalReports = await Report.countDocuments();
    const highRiskCount = await Report.countDocuments({ riskLevel: "HIGH" });
    const resolvedCount = await Report.countDocuments({ status: 3 });
    res.json({ totalReports, highRiskCount, resolvedCount });
  } catch (err) {
    res.json({ totalReports: 0, highRiskCount: 0, resolvedCount: 0 });
  }
});

// GET /api/reports/:reportId
router.get("/:reportId", async (req, res) => {
  try {
    // Sanitize input: remove common prefixes if user copied them
    const sanitizedId = req.params.reportId.replace(/^safechain-/, "");
    
    const report = await Report.findOne({ 
      $or: [
        { reportId: sanitizedId },
        { reportId: req.params.reportId }
      ]
    });
    
    if (!report) return res.status(404).json({ error: "Report not found" });
    
    // Never expose ipfsHash to public
    const { ipfsHash, ...safeReport } = report.toObject();
    res.json({ success: true, report: safeReport });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
