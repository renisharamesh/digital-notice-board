const mongoose = require("mongoose");

const noticeSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  content: { type: String, required: true, trim: true, maxlength: 5000 },
  category: { type: String, required: true, enum: ["General", "Events", "Academics", "Examination", "Placement", "Urgent"], default: "General" },
  priority: { type: String, enum: ["Normal", "Important", "Urgent"], default: "Normal" },
  publishDate: { type: Date, default: Date.now },
  expiryDate: { type: Date, default: null },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "Admin" }
}, { timestamps: true });

module.exports = mongoose.model("Notice", noticeSchema);
