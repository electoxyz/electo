# ELECTO
“Temukan proyek di Elysium.” Direktori komunitas, bukan platform transaksi.

## Menjalankan
Buka `index.html` di browser, atau jalankan `python3 -m http.server 8000` lalu buka http://localhost:8000.

## Deploy ke GitHub Pages
1. Buat repository baru (mis. `electo`).
2. Unggah semua file ke root branch `main`.
3. Settings → Pages → Source: **Deploy from a branch** → `main` / `(root)` → Save.
4. Situs tersedia di `https://USERNAME.github.io/electo/`.

## Data
- `DEMO`: proyek fiktif tanpa tautan.
- `REFERENCE`: entri Montra dari README github.com/montramarkets/montramarkets (salinan 27 Nov 2026). Bukan verifikasi; cek ulang sebelum publikasi.
- API: isi `CONFIG.API_URL`, lalu sesuaikan `fromApi()`. Format yang diharapkan sementara: `{ "updatedAt": "YYYY-MM-DD", "items": [ ... ] }` (bukan skema resmi Montra). API harus mengizinkan CORS. Jangan taruh API key di kode frontend.

## Butuh backend/database
Kiriman bersama antar pengguna, moderasi/review, statistik global, dan sinkronisasi watchlist antar perangkat.

## Logo
`logo.svg` dipakai sebagai favicon. Untuk foto profil X, ekspor ke PNG 400×400.
