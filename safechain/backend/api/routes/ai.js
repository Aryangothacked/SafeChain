const router = require("express").Router();
const axios = require("axios");

router.post("/classify", async (req, res) => {
  try {
    const { url, contentType, description } = req.body;
    const aiUrl = process.env.AI_SERVICE_URL || "http://localhost:8000";
    
    const response = await axios.post(`${aiUrl}/classify`, 
      { url: url || "", contentType: contentType || "unknown", description: description || "" },
      { timeout: 10000 }
    );
    res.json(response.data);
  } catch (err) {
    // Graceful fallback when AI is down
    const mockScore = Math.floor(Math.random() * 40) + 30;
    res.json({
      riskScore: mockScore,
      riskLevel: mockScore > 80 ? "HIGH" : mockScore > 30 ? "MEDIUM" : "LOW",
      category: "Unable to classify",
      confidence: 0.5,
      flags: ["AI_SERVICE_UNAVAILABLE"],
      domainAnalysis: { domain: "unknown", knownBad: false, domainRisk: 50 },
      processingTimeMs: 0,
      fallback: true,
    });
  }
});

module.exports = router;
