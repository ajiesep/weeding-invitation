# Setup Music untuk Open Invitation Button

Fitur musik sudah ditambahkan pada tombol "Open Invitation". Saat tombol diklik, lagu akan otomatis diputar.

## Cara Setup Audio URL

Edit file `frontend/src/App.jsx` di bagian audio element (sekitar line 281):

```jsx
<audio
  ref={audioRef}
  src="MASUKKAN_URL_MP3_DISINI"
  type="audio/mpeg"
  loop
></audio>
```

Ganti `"MASUKKAN_URL_MP3_DISINI"` dengan URL audio yang valid.

## Opsi 1: Menggunakan MP3 File Lokal

1. Letakkan file MP3 di folder `frontend/public/`
2. Update src menjadi:

```jsx
src = "/lagu-paramore.mp3";
```

## Opsi 2: Menggunakan URL CDN (Rekomendasi)

Jika sudah punya file MP3 di cloud storage (Google Drive, Dropbox, etc.), konversi menjadi URL direct download.

Contoh dari Google Drive:

```jsx
src = "https://drive.google.com/uc?export=download&id=FILE_ID";
```

## Opsi 3: Menggunakan Audio Streaming Service

Beberapa service menyediakan embed audio:

- Spotify Web API
- SoundCloud API
- YouTube Audio Library (hanya untuk lagu yang tidak copyright claim)

## Catatan Penting

⚠️ **YouTube Direct URL tidak berfungsi** karena CORS restrictions. Anda harus memiliki file MP3 atau stream URL yang valid.

Jika ingin menggunakan "The Only Exception" oleh Paramore:

1. Download file MP3 dari Spotify, iTunes, atau service musik lain
2. Upload ke cloud storage dengan akses public
3. Gunakan direct download link di `src` attribute

## Testing

Setelah update URL, jalankan:

```bash
npm run dev
```

Lalu buka browser dan klik "Open Invitation" - musik harus langsung diputar.
