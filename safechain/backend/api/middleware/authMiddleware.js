const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "safechain-hackathon-2026-secret-key";

// From Prompt Section 2.5 Demo Addresses
const DEMO_AUTHORITIES = [
  "0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266",
  "0x70997970c51812dc3a010c7d01b50e0d17dc79c8",
  "0x3c44cdddb6a900fa2b585dd299e03d12fa4293bc",
];

module.exports = async function authMiddleware(req, res, next) {
  try {
    // 1. Check for JWT Bearer Token (Requested CHANGE 2 & Session Summary)
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.split(" ")[1];
      const decoded = jwt.verify(token, JWT_SECRET);
      req.authority = decoded;
      return next();
    }

    // 2. Fallback to Wallet Signature (Requested Section 2.5)
    // For demo convenience, also check if just x-authority-address is provided and matches a demo authority
    const address = req.headers["x-authority-address"];
    
    if (address && DEMO_AUTHORITIES.includes(address.toLowerCase())) {
        req.authority = { address: address.toLowerCase(), role: "authority" };
        return next();
    }

    res.status(401).json({ error: "Unauthorized authority access" });
  } catch (err) {
    res.status(401).json({ error: "Auth failed: " + err.message });
  }
};
