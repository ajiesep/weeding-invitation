const { Pool } = require("pg");

const pool = new Pool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT || 5432),
  user: process.env.DB_USER || "postgres",
  password: process.env.DB_PASSWORD || "postgres",
  database: process.env.DB_NAME || "wedding_invitation",
});

async function initializeDatabase() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS invitations (
      id SERIAL PRIMARY KEY,
      bride_name VARCHAR(100) NOT NULL,
      groom_name VARCHAR(100) NOT NULL,
      hero_title VARCHAR(150) NOT NULL,
      hero_subtitle TEXT NOT NULL,
      event_date TIMESTAMP NOT NULL,
      akad_time VARCHAR(50) NOT NULL,
      reception_time VARCHAR(50) NOT NULL,
      venue_name VARCHAR(200) NOT NULL,
      venue_address TEXT NOT NULL,
      map_url TEXT,
      story TEXT,
      created_at TIMESTAMP DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS galleries (
      id SERIAL PRIMARY KEY,
      invitation_id INTEGER REFERENCES invitations(id) ON DELETE CASCADE,
      image_url TEXT NOT NULL,
      caption VARCHAR(255),
      sort_order INTEGER DEFAULT 0
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS rsvps (
      id SERIAL PRIMARY KEY,
      invitation_id INTEGER REFERENCES invitations(id) ON DELETE CASCADE,
      guest_name VARCHAR(120) NOT NULL,
      attendance VARCHAR(20) NOT NULL,
      total_guest INTEGER DEFAULT 1,
      message TEXT,
      created_at TIMESTAMP DEFAULT NOW()
    );
  `);

  const existing = await pool.query("SELECT id FROM invitations LIMIT 1");
  if (existing.rowCount === 0) {
    const insertInvitation = await pool.query(
      `
      INSERT INTO invitations (
        bride_name,
        groom_name,
        hero_title,
        hero_subtitle,
        event_date,
        akad_time,
        reception_time,
        venue_name,
        venue_address,
        map_url,
        story
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
      RETURNING id;
      `,
      [
        "Aulia",
        "Rizky",
        "Undangan Pernikahan",
        "Dengan segala hormat kami mengundang Bapak/Ibu/Saudara/i untuk hadir di hari bahagia kami.",
        "2026-08-10 10:00:00",
        "08.00 - 10.00 WIB",
        "11.00 - 14.00 WIB",
        "Balai Cempaka",
        "Jl. Melati No. 7, Bandung",
        "https://maps.google.com",
        "Berawal dari teman kuliah, lalu tumbuh menjadi kisah yang kami jaga bersama hingga hari ini.",
      ],
    );

    const invitationId = insertInvitation.rows[0].id;
    await pool.query(
      `
      INSERT INTO galleries (invitation_id, image_url, caption, sort_order)
      VALUES
      ($1, $2, $3, 1),
      ($1, $4, $5, 2),
      ($1, $6, $7, 3);
      `,
      [
        invitationId,
        "https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=900&q=80",
        "Momen pertunangan",
        "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80",
        "Sesi prewedding",
        "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=900&q=80",
        "Hari yang dinanti",
      ],
    );
  }
}

module.exports = {
  pool,
  initializeDatabase,
};
