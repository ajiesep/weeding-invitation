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

CREATE TABLE IF NOT EXISTS galleries (
  id SERIAL PRIMARY KEY,
  invitation_id INTEGER REFERENCES invitations(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  caption VARCHAR(255),
  sort_order INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS rsvps (
  id SERIAL PRIMARY KEY,
  invitation_id INTEGER REFERENCES invitations(id) ON DELETE CASCADE,
  guest_name VARCHAR(120) NOT NULL,
  attendance VARCHAR(20) NOT NULL,
  total_guest INTEGER DEFAULT 1,
  message TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);
