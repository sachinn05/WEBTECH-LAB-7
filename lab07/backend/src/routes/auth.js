const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const router = express.Router();


// ✅ REGISTER
router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // check existing user
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ msg: "User already exists" });
    }

    // hash password
    const hashed = await bcrypt.hash(password, 10);

    // create user
    const user = await User.create({
      name,
      email,
      password: hashed,
      role: "USER"
    });

    res.status(201).json(user);

  } catch (err) {
    console.log("❌ REGISTER ERROR:", err);  // 🔥 IMPORTANT
    res.status(500).json({
      msg: "Error registering user",
      error: err.message
    });
  }
});


// ✅ LOGIN
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ msg: "User not found" });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ msg: "Wrong password" });

    const token = jwt.sign(
      { id: user._id, role: user.role },
      "secret123"
    );

    res.json({ token, user });

  } catch (err) {
    console.log("❌ LOGIN ERROR:", err);
    res.status(500).json({ msg: "Login error", error: err.message });
  }
});

module.exports = router;