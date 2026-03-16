# Undangan Online Pernikahan (React + Node.js + PostgreSQL)

Project ini terdiri dari:

- `frontend`: React (Vite) untuk tampilan undangan dinamis
- `backend`: Node.js + Express API
- `database`: PostgreSQL

## 1. Persiapan Database PostgreSQL

1. Buat database baru, misal `wedding_invitation`.
2. Backend akan otomatis membuat tabel saat dijalankan.
3. Jika ingin manual, jalankan isi file `backend/schema.sql`.

## 2. Konfigurasi Environment

Backend:

1. Copy `backend/.env.example` menjadi `backend/.env`
2. Sesuaikan nilai koneksi PostgreSQL

Frontend:

1. Copy `frontend/.env.example` menjadi `frontend/.env`
2. Pastikan `VITE_API_BASE_URL=http://localhost:5000/api`

## 3. Menjalankan Backend

```bash
cd backend
npm install
npm run dev
```

Backend berjalan di `http://localhost:5000`.

## 4. Menjalankan Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend berjalan di `http://localhost:5173`.

## 5. Endpoint API

- `GET /api/health` -> cek koneksi API dan DB
- `GET /api/invitation` -> data undangan + galeri + statistik RSVP
- `GET /api/rsvps?limit=6` -> daftar ucapan terbaru
- `POST /api/rsvp` -> kirim RSVP

Contoh body `POST /api/rsvp`:

```json
{
  "guestName": "Budi",
  "attendance": "hadir",
  "totalGuest": 2,
  "message": "Selamat menempuh hidup baru"
}
```

## 6. Frontend Dinamis

Frontend mengambil data dari backend secara realtime, termasuk:

- Detail pasangan dan acara
- Countdown hari-H
- Galeri foto
- Statistik jumlah RSVP
- Daftar ucapan terbaru

Anda juga bisa menambahkan parameter tamu di URL:

```text
http://localhost:5173/?to=Nama%20Tamu
```

Nama tamu akan otomatis tampil di kartu undangan dan terisi di form RSVP.
