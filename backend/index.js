require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { pool, initializeDatabase } = require("./db");

const app = express();
const PORT = Number(process.env.PORT || 5000);

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
  }),
);
app.use(express.json());

app.get("/api/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok", message: "API and database connected" });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
});

app.get("/api/invitation", async (_req, res) => {
  try {
    const invitationResult = await pool.query(
      "SELECT * FROM invitations ORDER BY id ASC LIMIT 1",
    );

    if (invitationResult.rowCount === 0) {
      return res.status(404).json({ message: "Invitation not found" });
    }

    const invitation = invitationResult.rows[0];
    const galleryResult = await pool.query(
      "SELECT image_url, caption FROM galleries WHERE invitation_id = $1 ORDER BY sort_order ASC, id ASC",
      [invitation.id],
    );

    const statsResult = await pool.query(
      `
      SELECT
        COUNT(*)::int AS total_rsvp,
        COALESCE(SUM(CASE WHEN attendance = 'hadir' THEN total_guest ELSE 0 END), 0)::int AS total_attending
      FROM rsvps
      WHERE invitation_id = $1
      `,
      [invitation.id],
    );

    return res.json({
      invitation,
      gallery: galleryResult.rows,
      stats: statsResult.rows[0],
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

app.get("/api/rsvps", async (req, res) => {
  try {
    const limit = Number(req.query.limit || 8);
    const rows = await pool.query(
      `
      SELECT guest_name, attendance, total_guest, message, created_at
      FROM rsvps
      ORDER BY created_at DESC
      LIMIT $1
      `,
      [limit],
    );

    res.json(rows.rows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.post("/api/rsvp", async (req, res) => {
  const { guestName, attendance, totalGuest, message } = req.body;

  if (!guestName || !attendance) {
    return res
      .status(400)
      .json({ message: "guestName dan attendance wajib diisi" });
  }

  if (!["hadir", "tidak_hadir"].includes(attendance)) {
    return res
      .status(400)
      .json({ message: "attendance harus hadir atau tidak_hadir" });
  }

  try {
    const invitationResult = await pool.query(
      "SELECT id FROM invitations ORDER BY id ASC LIMIT 1",
    );

    if (invitationResult.rowCount === 0) {
      return res.status(404).json({ message: "Invitation not found" });
    }

    const invitationId = invitationResult.rows[0].id;

    await pool.query(
      `
      INSERT INTO rsvps (invitation_id, guest_name, attendance, total_guest, message)
      VALUES ($1, $2, $3, $4, $5)
      `,
      [
        invitationId,
        guestName.trim(),
        attendance,
        Number(totalGuest || 1),
        message ? message.trim() : null,
      ],
    );

    return res.status(201).json({ message: "RSVP berhasil dikirim" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

async function start() {
  try {
    await initializeDatabase();
    app.listen(PORT, () => {
      console.log(`Backend running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
}

start();
