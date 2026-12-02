const mongoose = require("mongoose");
const Notice = require("../models/Notice");

exports.getNotices = async (req, res, next) => {
  try {
    const { search = "", category = "", all = "" } = req.query;
    const filter = {};
    if (category && category !== "All") filter.category = category;
    if (search.trim()) filter.$or = [
      { title: { $regex: search.trim(), $options: "i" } },
      { content: { $regex: search.trim(), $options: "i" } }
    ];
    if (!(all === "true" && req.admin)) {
      filter.$and = [{ $or: [{ expiryDate: null }, { expiryDate: { $gte: new Date() } }] }];
    }
    const notices = await Notice.find(filter).sort({ publishDate: -1, createdAt: -1 });
    res.json(notices);
  } catch (error) { next(error); }
};

exports.getNotice = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid notice ID" });
    const notice = await Notice.findById(req.params.id);
    if (!notice) return res.status(404).json({ message: "Notice not found" });
    res.json(notice);
  } catch (error) { next(error); }
};

function validateNotice(body) {
  const { title, content, category, priority, publishDate, expiryDate } = body;
  if (!String(title || "").trim() || !String(content || "").trim()) return "Title and content are required";
  if (title.length > 120 || content.length > 5000) return "Title or content is too long";
  const allowedCategories = ["General", "Events", "Academics", "Examination", "Placement", "Urgent"];
  const allowedPriorities = ["Normal", "Important", "Urgent"];
  if (category && !allowedCategories.includes(category)) return "Invalid category";
  if (priority && !allowedPriorities.includes(priority)) return "Invalid priority";
  if (publishDate && Number.isNaN(Date.parse(publishDate))) return "Invalid publish date";
  if (expiryDate && Number.isNaN(Date.parse(expiryDate))) return "Invalid expiry date";
  if (expiryDate && publishDate && new Date(expiryDate) < new Date(publishDate)) return "Expiry date must be after publish date";
  return null;
}

exports.createNotice = async (req, res, next) => {
  try {
    const error = validateNotice(req.body);
    if (error) return res.status(400).json({ message: error });
    const notice = await Notice.create({ ...req.body, createdBy: req.admin.id });
    res.status(201).json(notice);
  } catch (error) { next(error); }
};

exports.updateNotice = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid notice ID" });
    const error = validateNotice(req.body);
    if (error) return res.status(400).json({ message: error });
    const notice = await Notice.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!notice) return res.status(404).json({ message: "Notice not found" });
    res.json(notice);
  } catch (error) { next(error); }
};

exports.deleteNotice = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid notice ID" });
    const notice = await Notice.findByIdAndDelete(req.params.id);
    if (!notice) return res.status(404).json({ message: "Notice not found" });
    res.json({ message: "Notice deleted successfully" });
  } catch (error) { next(error); }
};
