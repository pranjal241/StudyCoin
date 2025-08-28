const express = require("express");
const cors = require("cors");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { PrismaClient } = require("@prisma/client");
const ledgerRoutes = require("./routes/ledger");
const prisma = new PrismaClient();
const app = express();
app.use(cors());
app.use(express.json())
app.use("/ledger", ledgerRoutes);;

const JWT_SECRET = process.env.JWT_SECRET || "devsecret";

// ✅ Root route (to avoid "Cannot GET /")
app.get("/", (req, res) => {
  res.send("🚀 StudyCoin Backend is running on port 4000 ✅");
});

// auth middleware
function authMiddleware(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ error: "No token" });
  const token = auth.split(" ")[1];
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.userId = payload.userId;
    next();
  } catch (e) {
    return res.status(401).json({ error: "Invalid token" });
  }
}

// Signup
app.post("/api/signup", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ error: "email+password required" });

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return res.status(400).json({ error: "User already exists" });

    const hash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { email, password: hash },
    });

    const token = jwt.sign({ userId: user.id }, JWT_SECRET, {
      expiresIn: "7d",
    });
    res.json({ token, user: { id: user.id, email: user.email } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "server error" });
  }
});

// Login
app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ error: "email+password required" });

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(400).json({ error: "Invalid credentials" });

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(400).json({ error: "Invalid credentials" });

    const token = jwt.sign({ userId: user.id }, JWT_SECRET, {
      expiresIn: "7d",
    });
    res.json({ token, user: { id: user.id, email: user.email } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "server error" });
  }
});

// Get profile
app.get("/api/me", authMiddleware, async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.userId },
    select: { id: true, email: true, createdAt: true },
  });
  res.json({ user });
});

// Wallet: sum of deltas
app.get("/api/wallet", authMiddleware, async (req, res) => {
  const agg = await prisma.coinLedger.aggregate({
    where: { userId: req.userId },
    _sum: { delta: true },
  });
  const balance = agg._sum.delta || 0;
  res.json({ balance });
});

// Add coins
app.post("/api/coins/add", authMiddleware, async (req, res) => {
  try {
    const { delta, reason } = req.body;
    if (typeof delta !== "number")
      return res.status(400).json({ error: "delta must be a number" });

    const entry = await prisma.coinLedger.create({
      data: { userId: req.userId, delta, reason: reason || "manual" },
    });
    const agg = await prisma.coinLedger.aggregate({
      where: { userId: req.userId },
      _sum: { delta: true },
    });
    res.json({ entry, balance: agg._sum.delta || 0 });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "server error" });
  }
});

// Ledger list
app.get("/api/ledger", authMiddleware, async (req, res) => {
  const entries = await prisma.coinLedger.findMany({
    where: { userId: req.userId },
    orderBy: { createdAt: "desc" },
  });
  res.json({ entries });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () =>
  console.log(`✅ StudyCoin Backend is running at http://localhost:${PORT}`)
);
