# Aeterna AI — Dasbor Operasional & Perencanaan Armada Sampah DKI Jakarta

> **Catatan Kejujuran Data:** Aplikasi ini terhubung ke layanan AI `waste-prediction-api` yang dilatih dan dievaluasi menggunakan **data simulasi terkalibrasi 44 kecamatan DKI Jakarta (2024–2025)**, bukan data operasional DLH DKI Jakarta atau SIPSN. Seluruh parameter kapasitas truk, ritase, dan timbulan keramaian event berstatus **ASUMSI - BELUM DIVALIDASI** dan dapat diubah langsung oleh operator.

---

## Fitur Utama

- **Beranda Eksekutif (`/`):** Ringkasan masalah operasional, status kesehatan mesin AI & Prisma SQLite secara langsung, tiga peluncur skenario demo cepat, ilustrasi siklus beban harian TPS, dan tabel evaluasi jujur berbasis data simulasi.
- **Rencana Operasional & Armada 44 Kecamatan (`/dashboard`, `POST /api/plan` -> `/api/v1/plan`):**
  - Prediksi kuantil **P10 / P50 / P90**, kebutuhan truk (basis P90 untuk wilayah berisiko), ketersediaan, selisih (surplus/defisit), jendela jadwal pagi/siang/malam, dan saran *angkut lebih awal* H-1.
  - Tiga skenario tombol cepat: **Hari kerja biasa**, **Hujan lebat**, dan **Libur Natal & Tahun Baru** (`2026-12-24` s.d. `2027-01-01`).
  - Analisis sensitivitas keramaian event (`±50%`), ekspor **CSV**, dan **ringkasan siap tempel WhatsApp**.
- **Peta Interaktif 44 Kecamatan & Cuaca Open-Meteo:**
  - Visualisasi Leaflet seluruh 44 kecamatan DKI Jakarta beserta indikator **Mode Fallback Cuaca** saat Open-Meteo tidak merespons.
- **Autopilot & Berita (`/analysis` & `/operations`):**
  - Ringkasan harian top 5 kecamatan beban tertinggi serta umpan berita dengan fallback lokal.
- **Database Tanpa XAMPP (`Prisma + SQLite / libSQL`):**
  - Lokal berjalan otomatis dengan berkas `prisma/dev.db` (tanpa MySQL/XAMPP).
  - Produksi Docker (Hugging Face Spaces / Vercel) mendukung SQLite mandiri (`/tmp/aeterna.db` dengan *auto-bootstrap* + seed 44 kecamatan) atau database persisten jarak jauh **Turso (`libsql://...`)**.

---

## Menjalankan di Lokal

1. **Jalankan backend FastAPI (`waste-prediction-api`) di port `8000`:**
   ```bash
   cd ../waste-prediction-api
   uvicorn app:app --host 127.0.0.1 --port 8000
   ```
2. **Konfigurasi environment `Aeterna-AI`:**
   Salin `.env.example` menjadi `.env`:
   ```bash
   cp .env.example .env
   ```
   Isi default lokal:
   - `DATABASE_URL="file:./prisma/dev.db"`
   - `API_URL="http://127.0.0.1:8000"`
3. **Inisialisasi Prisma, push skema, seed 44 kecamatan, & jalankan Next.js:**
   ```bash
   npm install
   npx prisma generate
   npx prisma db push
   npm run db:seed
   npm run dev
   ```
   Buka `http://localhost:3000`.

---

## Deploy ke Hugging Face Spaces

Tersedia [Dockerfile](Dockerfile) untuk menjalankan `Aeterna-AI` di Hugging Face Spaces (Docker port `7860`):
- Atur **Variables/Secrets** di Space frontend:
  - `API_URL`: URL Space backend FastAPI Anda (misal `https://alamdieng-waste-prediction-api.hf.space`).
  - `DATABASE_URL`: Biarkan default `file:/tmp/aeterna.db` (otomatis bootstrap & seed saat boot) atau isi URL **Turso (`libsql://...`)** + `TURSO_AUTH_TOKEN` agar riwayat prediksi tersimpan permanen lintas restart container.

---

## Deploy Frontend di Vercel + Engine di Hugging Face Spaces

1. **Pastikan Engine AI hidup di Hugging Face Spaces (`ALAMDIENG/waste-prediction-api`):**
   - URL endpoint Space: `https://alamdieng-waste-prediction-api.hf.space`
   - Disarankan menambahkan Space variable `DISABLE_CHRONOS_STARTUP=1` pada Space backend apabila hanya memakai `StackingRegressor` agar cold start cepat dan hemat RAM.
2. **Push repo `Aeterna-AI` ke GitHub (branch `main` atau `demo-polish`).**
3. **Import repo GitHub ke Vercel dan isi Environment Variables di Vercel Project Settings:**
   - `API_URL` = `https://alamdieng-waste-prediction-api.hf.space`
   - `DATABASE_URL` = `file:/tmp/aeterna.db` *(otomatis dibuat saat cold start; atau isi `libsql://...` + `TURSO_AUTH_TOKEN` bila ingin log prediksi tersimpan permanen lintas instance)*
   - `API_KEY` = *(kosongkan jika backend tidak mewajibkan header `x-api-key`)*
