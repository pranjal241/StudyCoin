// routes/ledger.js
const express = require("express");
const router = express.Router();
const { verifyToken } = require("../middleware/auth");
const db = require("../models"); // Sequelize/Prisma/Knex depending on your setup

// GET /ledger - fetch user's coin transaction history
router.get("/", verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;

    // Fetch from Coins table (adjust if different schema)
    const entries = await db.Coin.findAll({
      where: { userId },
      order: [["createdAt", "DESC"]],
    });

    res.json({ entries });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
