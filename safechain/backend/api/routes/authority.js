const router = require("express").Router();
const Report = require("../models/Report");
const blockchainService = require("../services/blockchainService");
const authMiddleware = require("../middleware/authMiddleware");
const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "safechain-hackathon-2026-secret-key";

// POST /api/authority/login
router.post("/login", async (req, res) => {
  const { username, password } = req.body;
  
  // Logic from Session Summary: admin / craftathon2026
  if (username === "admin" && password === "craftathon2026") {
    const token = jwt.sign(
      { username: "admin", role: "authority", address: "0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266" },
      JWT_SECRET,
      { expiresIn: "24h" }
    );
    return res.json({ success: true, token, address: "0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266" });
  }
  
  res.status(401).json({ success: false, message: "Invalid authority credentials" });
});

// Apply auth to all subsequent routes
router.use(authMiddleware);

// GET /api/authority/reports
router.get("/reports", async (req, res) => {
  try {
    const { status, riskLevel, page = 1, limit = 20 } = req.query;
    const query = {};
    if (status !== undefined && status !== "") query.status = Number(status);
    if (riskLevel && riskLevel !== "") query.riskLevel = riskLevel;
    
    const skip = (Number(page) - 1) * Number(limit);
    const reports = await Report.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));
    const total = await Report.countDocuments(query);
    
    res.json({ success: true, reports, total, page: Number(page), totalPages: Math.ceil(total / Number(limit)) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/authority/reports/:reportId/status
router.patch("/reports/:reportId/status", async (req, res) => {
  try {
    const { newStatus, notesHash } = req.body;
    if (newStatus === undefined) return res.status(400).json({ error: "newStatus required" });
    
    const report = await Report.findOneAndUpdate(
      { reportId: req.params.reportId },
      { status: Number(newStatus), updatedAt: new Date() },
      { new: true }
    );
    if (!report) return res.status(404).json({ error: "Report not found" });
    
    const { txHash } = await blockchainService.updateStatus(req.params.reportId, Number(newStatus), notesHash || "");
    res.json({ success: true, txHash, report });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/authority/stats
router.get("/stats", async (req, res) => {
  try {
    const [total, pending, underReview, escalated, resolved, highRisk, medRisk, lowRisk] = await Promise.all([
      Report.countDocuments(),
      Report.countDocuments({ status: 0 }),
      Report.countDocuments({ status: 1 }),
      Report.countDocuments({ status: 2 }),
      Report.countDocuments({ status: 3 }),
      Report.countDocuments({ riskLevel: "HIGH" }),
      Report.countDocuments({ riskLevel: "MEDIUM" }),
      Report.countDocuments({ riskLevel: "LOW" }),
    ]);
    res.json({
      totalReports: total,
      totalByStatus: { pending, underReview, escalated, resolved },
      totalByRisk: { HIGH: highRisk, MEDIUM: medRisk, LOW: lowRisk },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
