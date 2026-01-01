const express = require("express");
const mysql = require("mysql2");
const bodyParser = require("body-parser");
const cors = require("cors");
const path = require("path");

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Serve frontend
app.use(express.static(path.join(__dirname, "public")));

// MySQL Connection
const db = mysql.createConnection({
  host: "localhost",
  user: "root",      // XAMPP default
  password: "",      // XAMPP এ default খালি থাকে
  database: "shop_billing"
});

db.connect(err => {
  if (err) {
    console.error("❌ Database connection failed:", err);
    return;
  }
  console.log("✅ Connected to MySQL");
});

// API Routes
app.post("/api/save-bill", (req, res) => {
  const { customer_name, items, total } = req.body;
  db.query(
    "INSERT INTO bills (customer_name, items, total) VALUES (?, ?, ?)",
    [customer_name, JSON.stringify(items), total],
    (err, result) => {
      if (err) return res.status(500).send(err);
      res.send({ success: true, id: result.insertId });
    }
  );
});

app.get("/api/bills", (req, res) => {
  db.query("SELECT * FROM bills ORDER BY created_at DESC", (err, rows) => {
    if (err) return res.status(500).send(err);
    res.send(rows);
  });
});

app.get("/api/total-sales", (req, res) => {
  db.query("SELECT SUM(total) AS total_sales FROM bills", (err, rows) => {
    if (err) return res.status(500).send(err);
    res.send(rows[0]);
  });
});

// Start Server
const PORT = 3000;
app.listen(PORT, () => console.log(`🚀 Server running at http://localhost:${PORT}`));
