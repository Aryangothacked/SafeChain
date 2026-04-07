const mongoose = require("mongoose");

const ReportSchema = new mongoose.Schema({
  reportId:    { type: String, required: true, unique: true, index: true },
  ipfsHash:    { type: String, default: "" },
  riskScore:   { type: Number, required: true, min: 0, max: 100 },
  riskLevel:   { type: String, enum: ["LOW", "MEDIUM", "HIGH"], required: true },
  contentType: { type: Number, default: 0 },
  status:      { type: Number, default: 0, min: 0, max: 3 },
  txHash:      { type: String, default: "" },
  aiFlags:     { type: [String], default: [] },
  aiCategory:  { type: String, default: "Unknown" },
  createdAt:   { type: Date, default: Date.now },
  updatedAt:   { type: Date, default: Date.now },
});

ReportSchema.pre("save", function(next) {
  this.updatedAt = new Date();
  next();
});

module.exports = mongoose.model("Report", ReportSchema);
