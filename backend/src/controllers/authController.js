const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Admin = require("../models/Admin");

exports.login = async (req, res, next) => {
  try {
    const email = String(req.body.email || "").toLowerCase().trim();
    const password = String(req.body.password || "");
    const admin = await Admin.findOne({ email });
    if (!admin || !(await bcrypt.compare(password, admin.password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }
    const token = jwt.sign({ id: admin._id, name: admin.name, email: admin.email }, process.env.JWT_SECRET, { expiresIn: "8h" });
    res.json({ token, admin: { id: admin._id, name: admin.name, email: admin.email } });
  } catch (error) { next(error); }
};

exports.me = async (req, res) => {
  res.json({ admin: { id: req.admin.id, name: req.admin.name, email: req.admin.email } });
};
