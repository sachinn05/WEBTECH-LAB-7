const express = require("express");
const User = require("../models/User"); // ✅ FIXED PATH
const auth = require("../middleware/auth");
const role = require("../middleware/role");

const router = express.Router();


// ✅ GET OWN PROFILE
router.get("/me", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    res.json(user);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});


// ✅ GET USERS (RBAC)
router.get("/", auth, role("ADMIN", "SUPER_ADMIN"), async (req, res) => {
  try {
    // ADMIN → only USERs
    if (req.user.role === "ADMIN") {
      const users = await User.find({ role: "USER" }).select("-password");
      return res.json(users);
    }

    // SUPER_ADMIN → all users
    const users = await User.find().select("-password");
    res.json(users);

  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});


// ✅ CREATE USER
router.post("/", auth, role("ADMIN", "SUPER_ADMIN"), async (req, res) => {
  try {
    const { name, email, password, role: newRole } = req.body;

    // ADMIN restriction
    if (req.user.role === "ADMIN" && newRole && newRole !== "USER") {
      return res.status(403).json({ msg: "ADMIN can only create USER" });
    }

    const user = await User.create({
      name,
      email,
      password,
      role: newRole || "USER"
    });

    res.status(201).json(user);

  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});


// ✅ CHANGE ROLE (SUPER_ADMIN only)
router.patch("/:id/role", auth, role("SUPER_ADMIN"), async (req, res) => {
  try {
    const { role: newRole } = req.body;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role: newRole },
      { new: true }
    );

    res.json(user);

  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});


// ✅ DELETE USER
router.delete("/:id", auth, role("ADMIN", "SUPER_ADMIN"), async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    // ADMIN restriction
    if (req.user.role === "ADMIN" && user.role !== "USER") {
      return res.status(403).json({ msg: "ADMIN cannot delete ADMIN" });
    }

    await user.deleteOne();

    res.json({ msg: "User deleted" });

  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

module.exports = router;