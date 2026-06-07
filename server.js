const express = require("express");
const { Pool } = require("pg");

const app = express();
app.use(express.json());

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

pool.connect()
  .then(() => console.log("Connected to DB"))
  .catch(err => console.error("DB connection error:", err));

app.get("/inventory", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM products");
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "DB error" });
  }
});

app.post("/inventory/check", async (req, res) => {
  try {
    const { productId, quantity } = req.body;

    const result = await pool.query(
      "SELECT * FROM products WHERE id=$1",
      [productId]
    );

    if (
      result.rows.length &&
      result.rows[0].quantity >= quantity
    ) {
      return res.json({ available: true });
    }

    res.json({ available: false });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "DB error" });
  }
});

app.listen(process.env.PORT || 3000, "0.0.0.0", () => {
  console.log("Inventory service running on port 3000");
});