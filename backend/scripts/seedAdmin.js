require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Admin = require("../src/models/Admin");

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const name = process.env.ADMIN_NAME || "Administrator";
    const email = (process.env.ADMIN_EMAIL || "admin@example.com").toLowerCase();
    const password = process.env.ADMIN_PASSWORD;
    if (!password) throw new Error("Set ADMIN_PASSWORD in backend/.env before seeding");
    const existing = await Admin.findOne({ email });
    if (existing) {
      console.log(`Admin already exists: ${email}`);
    } else {
      const hash = await bcrypt.hash(password, 12);
      await Admin.create({ name, email, password: hash });
      console.log(`Admin created: ${email}`);
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}
seed();
