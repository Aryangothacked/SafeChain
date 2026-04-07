const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config({ path: "../../.env" });

const app = express();

app.use(cors({ origin: "*" }));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/api/reports", require("./routes/reports"));
app.use("/api/authority", require("./routes/authority"));
app.use("/api/ai", require("./routes/ai"));

// Health check
app.get("/api/health", (req, res) => res.json({ status: "ok", timestamp: new Date() }));

// Global error handler
app.use((err, req, res, next) => {
  console.error("API Error:", err.message);
  res.status(err.status || 500).json({ error: err.message || "Internal server error" });
});

BigInt.prototype.toJSON = function() { return this.toString(); };

module.exports = app;
