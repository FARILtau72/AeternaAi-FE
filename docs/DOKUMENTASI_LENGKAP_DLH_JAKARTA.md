# Dokumentasi Lengkap Sistem Prediksi & Perencanaan Sampah DKI Jakarta — Aeterna AI

**Pembaruan Terakhir:** 3 Desember 2026  
**Cakupan Sistem:** 6 Wilayah Administrasi / 44 Kecamatan DKI Jakarta (`waste-prediction-api` + `Aeterna-AI`)  
**Sumber & Status Data:** Angka agregat timbulan 6 wilayah (`±3.083.435 ton/tahun` | `±8.445,6 ton/hari`), total armada operasional (`1.600–1.700 unit`), dan SDM lapangan (`12.881 PJLP` / `95,85% SDM DLH`) diambil dari **data publik DLH DKI Jakarta** (*Rekap Publik Timbulan Wilayah DKI 2021/2022*, *Publikasi Statistik Kepegawaian DLH DKI Des 2025*, dan *paparan publik Pansus Pengelolaan Sampah DPRD DKI Okt 2026*). **DLH tidak memberikan dataset internal kepada tim;** deret harian per 44 kecamatan (2024–2025) adalah **dataset simulasi mandiri** yang disusun mengikuti angka agregat publik tersebut.

---

## Daftar Isi

1. [Basis Data Referensi Utama DLH DKI Jakarta](#1-basis-data-referensi-utama-dlh-dki-jakarta)
2. [Distribusi Wilayah Administrasi, Alokasi Armada, & SDM PJLP](#2-distribusi-wilayah-administrasi-alokasi-armada--sdm-pjlp)
3. [Tabel Lengkap Baseline & Alokasi 44 Kecamatan DKI Jakarta](#3-tabel-lengkap-baseline--alokasi-44-kecamatan-dki-jakarta)
4. [Arsitektur Prediksi Machine Learning & Kalibrasi P10 / P50 / P90](#4-arsitektur-prediksi-machine-learning--kalibrasi-p10--p50--p90)
5. [Hasil Evaluasi Model Terbaru (Pada Data Simulasi Terkalibrasi)](#5-hasil-evaluasi-model-terbaru-pada-data-simulasi-terkalibrasi)
6. [Logika Perencanaan Operasional, Armada, & SDM Lapangan](#6-logika-perencanaan-operasional-armada--sdm-lapangan)
7. [Hasil Simulasi 3 Skenario Operasional Utama](#7-hasil-simulasi-3-skenario-operasional-utama)
8. [Peta Sinkronisasi Kode & Arsitektur Sistem](#8-peta-sinkronisasi-kode--arsitektur-sistem)
9. [Panduan Menjalankan, Pengujian, & Endpoint API](#9-panduan-menjalankan-pengujian--endpoint-api)
10. [Catatan Kejujuran Data, Keterbatasan, & Rencana Pilot Lapangan](#10-catatan-kejujuran-data-keterbatasan--rencana-pilot-lapangan)

---

## 1. Basis Data Referensi Utama DLH DKI Jakarta

Seluruh model prediksi, tabel baseline 44 kecamatan, kalkulasi kebutuhan armada, alokasi SDM, database Prisma SQLite, serta antarmuka web (`waste-prediction-api` dan `Aeterna-AI`) menggunakan tiga pilar angka dari data **DLH DKI Jakarta (`dlhjakarta`)** berikut, lengkap dengan catatan sumber dan tahun rujukannya:

| Pilar Data | Angka Basis | Sumber & Tahun Rujukan | Status Verifikasi |
| :--- | :--- | :--- | :--- |
| **Armada Operasional** | **1.600–1.700 unit truk** (default 1.650) | Data DLH DKI Jakarta & pembahasan **Pansus Pengelolaan Sampah DPRD DKI Jakarta (Oktober 2026)** terkait depo parkir & peremajaan armada | Selaras dengan data terkini |
| **SDM Lapangan (PJLP)** | **12.881 orang** (95,85% SDM DLH) | **Publikasi Statistik Kepegawaian DLH DKI Jakarta (posisi eksisting s.d. Desember 2025)** | Valid dari data resmi DLH DKI |
| **Distribusi Timbulan 6 Wilayah** | **±3.083.435 ton/tahun** \| **±8.445,6 ton/hari** (44 kec.) | **Rekap timbulan sampah per wilayah DKI Jakarta (rujukan publikasi ~2021/2022)** (`3.083.435 / 365 ≈ 8.447,8 T/hr`; selisih 2,2 T/hr karena pembulatan angka harian per wilayah) | Angka asli rekap wilayah; deret harian 44 kec. disimulasikan & siap dikalibrasi ulang saat pilot |

### 1.1 Armada Operasional
* **Total Armada Referensi:** **1.600 – 1.700 unit truk**
* **Komposisi Armada:** Gabungan ukuran **besar, sedang, dan kecil**, terdiri dari jenis **dump truck**, **compactor**, dan **arm roll**.
* **Default Sistem (Editable Operator):**
  * **Jumlah Armada Aktif Default:** **1.650 unit** (titik tengah rentang 1.600–1.700 unit; batas bawah 1.600, batas atas 1.700).
  * **Kapasitas Efektif Rata-Rata Armada Campuran:** **6,0 ton/rit × 1,0 rit/hari = 6,0 ton/truk/hari**.
  * **Kapasitas Angkut Bruto Harian (Default):** `1.650 unit × 6,0 ton = 9.900 ton/hari` (memberi margin operasional ~17,2% di atas baseline harian `8.445,6 ton/hari` untuk menyerap fluktuasi normal, namun tetap realistis memicu defisit saat hujan lebat atau event besar).
  * **Ambang Utilisasi Waspada:** **90%** (`0,90`).

### 1.2 Sumber Daya Manusia (SDM) Lapangan
* **Tenaga PJLP (Penyedia Jasa Lainnya Perorangan):** **12.881 orang**
* **Proporsi terhadap Total SDM DLH:** **95,85%** (estimasi total SDM DLH DKI Jakarta ≈ **13.439 orang**, dengan ~558 orang / 4,15% ASN & non-PJLP).
* **Rasio Kru Angkut Truk (Estimasi Operasional):** **3 orang/truk** (1 sopir + 2 kru angkut per unit truk operasional).
* **Cakupan Tugas Lapangan PJLP:**
  1. Pasukan Oranye lapangan (penyapuan & kebersihan jalan/lingkungan)
  2. Sopir truk sampah
  3. Kru pengangkut sampah
  4. Petugas kebersihan badan air (kali/sungai)
  5. Operator alat berat

### 1.3 Distribusi Timbulan Sampah Total DKI Jakarta
* **Total Keseluruhan DKI Jakarta (44 Kecamatan):** **± 3.083.435 ton/tahun** | **± 8.445,6 ton/hari**.

---

## 2. Distribusi Wilayah Administrasi, Alokasi Armada, & SDM PJLP

Alokasi armada default (`1.650 unit` dari rentang `1.600–1.700`) dan estimasi sebaran SDM PJLP (`12.881 orang`) dihitung proporsional terhadap bobot timbulan harian masing-masing wilayah menggunakan *largest-remainder method* di `services/calibration_service.py` agar total penjumlahan persis tanpa galat pembulatan:

| No | Wilayah Administrasi | Jumlah Kecamatan | Timbulan Tahunan (Referensi) | Timbulan Harian (Referensi) | Proporsi (%) | Alokasi Armada (Rentang 1.600–1.700) | Armada Default (1.650 Unit) | Estimasi Alokasi PJLP (12.881 Org) |
| :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 1 | **Jakarta Timur** | 10 | ± 836.961 ton/tahun | ± 2.293,0 ton/hari | 27,15% | 433 – 462 unit | **448 unit** | **3.496 orang** |
| 2 | **Jakarta Barat** | 8 | ± 729.092 ton/tahun | ± 1.997,0 ton/hari | 23,65% | 377 – 402 unit | **389 unit** | **3.045 orang** |
| 3 | **Jakarta Selatan** | 10 | ± 707.201 ton/tahun | ± 1.937,0 ton/hari | 22,94% | 370 – 389 unit | **379 unit** | **2.954 orang** |
| 4 | **Jakarta Utara** | 6 | ± 494.454 ton/tahun | ± 1.354,0 ton/hari | 16,03% | 256 – 273 unit | **264 unit** | **2.066 orang** |
| 5 | **Jakarta Pusat** | 8 | ± 309.298 ton/tahun | ± 847,0 ton/hari | 10,03% | 161 – 170 unit | **166 unit** | **1.293 orang** |
| 6 | **Kepulauan Seribu** | 2 | ± 6.429 ton/tahun | ± 17,6 ton/hari | 0,21% | 3 – 4 unit | **4 unit** | **27 orang** |
| — | **Total DKI Jakarta** | **44** | **± 3.083.435 ton/tahun** | **± 8.445,6 ton/hari** | **100,00%** | **1.600 – 1.700 unit** | **1.650 unit** | **12.881 orang** |

---

## 3. Tabel Lengkap Baseline & Alokasi 44 Kecamatan DKI Jakarta

Setiap kecamatan disinkronkan identik antara backend (`waste-prediction-api/config/kecamatan_registry.py`) dan frontend (`Aeterna-AI/app/lib/kecamatan-registry.ts`). Penjumlahan `Baseline Harian` per wilayah persis menyamai target referensi DLH DKI Jakarta (`8.445,6 ton/hari`):

| No | Kecamatan | Wilayah Administrasi | Tipe Zona | Populasi (Jiwa) | Baseline Harian (Ton/Hari) | Ambang Waspada (Ton) | Ambang Kritis (Ton) | Alokasi Armada Default (Unit) | Estimasi Alokasi PJLP (Org) |
| :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| 1 | Menteng | Jakarta Pusat | Pusat Komersial | 88.000 | 88,3 | 117,8 | 132,5 | 17 | 135 |
| 2 | Senen | Jakarta Pusat | Pusat Komersial | 128.000 | 132,6 | 162,1 | 176,8 | 26 | 202 |
| 3 | Cempaka Putih | Jakarta Pusat | Permukiman Padat | 96.000 | 66,3 | 88,4 | 103,1 | 13 | 101 |
| 4 | Johar Baru | Jakarta Pusat | Permukiman Padat | 130.000 | 51,6 | 70,1 | 81,1 | 10 | 79 |
| 5 | Kemayoran | Jakarta Pusat | Pusat Komersial | 255.000 | 132,6 | 162,1 | 176,8 | 26 | 202 |
| 6 | Sawah Besar | Jakarta Pusat | Pusat Komersial | 126.000 | 81,0 | 106,8 | 121,5 | 16 | 124 |
| 7 | Tanah Abang | Jakarta Pusat | Pusat Komersial | 175.000 | 184,1 | 235,7 | 257,8 | 36 | 281 |
| 8 | Gambir | Jakarta Pusat | Pusat Komersial | 97.000 | 110,5 | 143,7 | 158,4 | 22 | 169 |
| 9 | Penjaringan | Jakarta Utara | Pesisir & Pelabuhan | 312.000 | 280,8 | 351,0 | 381,1 | 55 | 428 |
| 10 | Tanjung Priok | Jakarta Utara | Pesisir & Pelabuhan | 415.000 | 260,8 | 321,0 | 351,1 | 51 | 398 |
| 11 | Koja | Jakarta Utara | Permukiman Padat | 330.000 | 190,6 | 240,8 | 270,9 | 37 | 291 |
| 12 | Cilincing | Jakarta Utara | Industri & Pergudangan | 430.000 | 290,8 | 371,0 | 401,1 | 57 | 444 |
| 13 | Pademangan | Jakarta Utara | Pariwisata & Olahraga | 168.000 | 140,4 | 180,5 | 200,6 | 27 | 214 |
| 14 | Kelapa Gading | Jakarta Utara | Pusat Komersial | 143.000 | 190,6 | 240,8 | 270,9 | 37 | 291 |
| 15 | Cengkareng | Jakarta Barat | Permukiman Padat | 592.000 | 438,1 | 541,2 | 592,7 | 86 | 668 |
| 16 | Grogol Petamburan | Jakarta Barat | Pusat Komersial | 240.000 | 283,4 | 360,7 | 399,3 | 55 | 432 |
| 17 | Kalideres | Jakarta Barat | Permukiman Padat | 460.000 | 335,0 | 425,2 | 463,8 | 65 | 511 |
| 18 | Kebon Jeruk | Jakarta Barat | Permukiman Padat | 380.000 | 270,6 | 335,0 | 373,7 | 53 | 413 |
| 19 | Kembangan | Jakarta Barat | Permukiman Padat | 310.000 | 231,9 | 296,3 | 322,1 | 45 | 354 |
| 20 | Palmerah | Jakarta Barat | Permukiman Padat | 205.000 | 206,1 | 257,6 | 283,4 | 40 | 314 |
| 21 | Taman Sari | Jakarta Barat | Pusat Komersial | 125.000 | 128,8 | 167,4 | 193,2 | 25 | 196 |
| 22 | Tambora | Jakarta Barat | Permukiman Padat | 270.000 | 103,1 | 141,8 | 161,2 | 20 | 157 |
| 23 | Cilandak | Jakarta Selatan | Permukiman Menengah | 215.000 | 188,5 | 240,9 | 261,8 | 37 | 288 |
| 24 | Jagakarsa | Jakarta Selatan | Permukiman Menengah | 390.000 | 230,3 | 293,1 | 324,5 | 45 | 351 |
| 25 | Kebayoran Baru | Jakarta Selatan | Pariwisata & Olahraga | 145.000 | 219,9 | 272,3 | 303,7 | 43 | 335 |
| 26 | Kebayoran Lama | Jakarta Selatan | Permukiman Padat | 310.000 | 240,8 | 303,6 | 335,0 | 47 | 367 |
| 27 | Mampang Prapatan | Jakarta Selatan | Pusat Komersial | 150.000 | 125,6 | 157,0 | 177,9 | 24 | 192 |
| 28 | Pancoran | Jakarta Selatan | Permukiman Menengah | 170.000 | 136,1 | 167,5 | 188,4 | 27 | 208 |
| 29 | Pasar Minggu | Jakarta Selatan | Pusat Komersial | 315.000 | 251,4 | 314,2 | 345,7 | 49 | 383 |
| 30 | Pesanggrahan | Jakarta Selatan | Permukiman Menengah | 250.000 | 167,5 | 209,4 | 230,3 | 33 | 255 |
| 31 | Setiabudi | Jakarta Selatan | Pusat Komersial | 110.000 | 198,9 | 251,2 | 282,6 | 39 | 303 |
| 32 | Tebet | Jakarta Selatan | Pusat Komersial | 220.000 | 178,0 | 219,9 | 240,8 | 35 | 272 |
| 33 | Cakung | Jakarta Timur | Industri & Pergudangan | 559.000 | 382,1 | 469,4 | 513,1 | 75 | 583 |
| 34 | Cipayung | Jakarta Timur | Permukiman Menengah | 290.000 | 152,9 | 196,6 | 218,4 | 30 | 233 |
| 35 | Ciracas | Jakarta Timur | Permukiman Padat | 310.000 | 207,5 | 262,1 | 294,9 | 40 | 316 |
| 36 | Duren Sawit | Jakarta Timur | Permukiman Padat | 420.000 | 327,6 | 404,0 | 447,7 | 64 | 500 |
| 37 | Jatinegara | Jakarta Timur | Pusat Komersial | 315.000 | 262,1 | 327,6 | 360,4 | 51 | 400 |
| 38 | Kramat Jati | Jakarta Timur | Pusat Komersial | 300.000 | 240,2 | 294,8 | 327,5 | 47 | 366 |
| 39 | Makasar | Jakarta Timur | Permukiman Menengah | 210.000 | 174,7 | 218,4 | 240,2 | 34 | 266 |
| 40 | Matraman | Jakarta Timur | Permukiman Padat | 175.000 | 141,9 | 174,6 | 196,5 | 28 | 216 |
| 41 | Pasar Rebo | Jakarta Timur | Permukiman Padat | 220.000 | 163,8 | 207,5 | 229,3 | 32 | 250 |
| 42 | Pulo Gadung | Jakarta Timur | Industri & Pergudangan | 300.000 | 240,2 | 294,8 | 327,5 | 47 | 366 |
| 43 | Kepulauan Seribu Utara | Kepulauan Seribu | Kepulauan | 16.000 | 9,7 | 13,3 | 15,9 | 2 | 15 |
| 44 | Kepulauan Seribu Selatan | Kepulauan Seribu | Kepulauan | 13.000 | 7,9 | 10,5 | 13,2 | 2 | 12 |
| — | **TOTAL 44 KECAMATAN** | **6 Wilayah** | **7 Tipe Zona** | **10.677.000** | **8.445,6** | — | — | **1.650** | **12.881** |

---

## 4. Arsitektur Prediksi Machine Learning & Kalibrasi P10 / P50 / P90

### 4.1 Model Utama & Fitur Spasial-Temporal
* **Model Utama:** `StackingRegressor` (`DecisionTreeRegressor(max_depth=6)` + `RandomForestRegressor(n_estimators=150, max_depth=6)` + `GradientBoostingRegressor(n_estimators=150, max_depth=5, lr=0.05)` dengan meta-estimator `Ridge(alpha=1.0)`, `cv=3`).
* **Model Opsional:** `Amazon Chronos-T5 (Tiny)` hanya pada `POST /api/v1/predict` bila `model_type="chronos"` dipilih secara eksplisit.
* **11 Fitur Masukan:** `Population_Jiwa`, `Normal_Avg_Ton`, `Zone_Type_Code`, `Rainfall_mm`, `Rain_Lag_1`, `Is_Weekend`, `Hari_Dalam_Minggu`, `Bulan`, `Is_Mudik`, `Ada_Event`, `Event_Crowd_Headcount`.

### 4.2 Pembangkitan Dataset & Split Anti-Kebocoran Data
* **Dataset Aktif:** `waste-prediction-api/data/dataset_simulated_kecamatan_2024_2025.csv` (`32.164` baris = 44 kecamatan × 731 hari, `2024-01-01` s.d. `2025-12-31`). Rata-rata penjumlahan harian simulasi adalah `8.651,6 ton/hari` (rentang per kecamatan `5,17 – 584,24 ton/hari`).
* **Data Latih (`Tanggal < 2025-07-01`):** `24.068` baris (`2024-01-01` s.d. `2025-06-30`).
* **Jendela Kalibrasi Kuantil P10/P90 (`2025-04-01` s.d. `2025-06-30`):** Model kloning dilatih pada `< 2025-04-01` lalu residual relatif out-of-sample dihitung pada `Apr–Jun 2025` (`n=4.004`) per tipe zona agar data uji tetap steril.
* **Data Uji Out-of-Sample (`Tanggal >= 2025-07-01`):** `8.096` baris (`2025-07-01` s.d. `2025-12-31`).

---

## 5. Hasil Evaluasi Model Terbaru (Pada Data Simulasi Terkalibrasi)

Sumber kebenaran tunggal: `waste-prediction-api/results/metrics.json` dan `waste-prediction-api/docs/EVALUATION.md` (direproduksi via `python scripts/evaluate.py`).

### 5.1 Ringkasan Perbandingan Model vs Baseline

| Cakupan / Irisan Uji | Model | N Sampel | MAE (Ton) | RMSE (Ton) | Bias (Ton) | sMAPE (%) | MAPE (%) | R² (%) |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Keseluruhan (44 Kecamatan)** | Seasonal Naive (t-7) | 8.096 | 17,12 | 23,46 | -0,35 | 8,69% | 8,73% | 93,96% |
| **Keseluruhan (44 Kecamatan)** | Rata-rata Kecamatan × Hari | 8.096 | 12,61 | 17,45 | -2,56 | 6,35% | 6,32% | 96,66% |
| **Keseluruhan (44 Kecamatan)** | **Stacking Regressor (Saat Ini)** | **8.096** | **11,90** | **16,34** | **-0,02** | **6,05%** | **6,09%** | **97,07%** |
| Hari Biasa (Hujan <20 mm & Non-Event) | Rata-rata Kecamatan × Hari | 6.687 | 11,83 | 16,28 | -0,74 | 6,02% | 6,05% | 97,03% |
| Hari Biasa (Hujan <20 mm & Non-Event) | **Stacking Regressor (Saat Ini)** | **6.687** | **11,80** | **16,20** | **-0,18** | **6,04%** | **6,08%** | **97,06%** |
| Hujan Lebat (≥20 mm atau Lag >20 mm) | Rata-rata Kecamatan × Hari | 1.408 | 16,36 | 22,15 | -11,22 | 7,93% | 7,62% | 95,05% |
| Hujan Lebat (≥20 mm atau Lag >20 mm) | **Stacking Regressor (Saat Ini)** | **1.408** | **12,41** | **16,99** | **+0,75** | **6,05%** | **6,14%** | **97,09%** |
| Hari Event (`Ada_Event == 1`) | Rata-rata Kecamatan × Hari | 2 | 30,52 | 32,12 | -30,52 | 23,78% | 21,15% | -216,01% |
| Hari Event (`Ada_Event == 1`) | **Stacking Regressor (Saat Ini)** | **2** | **6,95** | **9,29** | **-6,17** | **5,90%** | **5,60%** | **73,55%** |
| Dalam 1 Kecamatan: Cengkareng | Rata-rata Kecamatan × Hari | 184 | 29,32 | 35,79 | -10,86 | 6,45% | 6,36% | -1,24% |
| Dalam 1 Kecamatan: Cengkareng | **Stacking Regressor (Saat Ini)** | **184** | **26,27** | **31,71** | **-1,71** | **5,78%** | **5,79%** | **20,52%** |
| Puncak Aktual > 400 Ton | **Stacking Regressor (Saat Ini)** | **273** | **23,64** | **29,51** | **-9,79** | **5,29%** | **5,20%** | **19,65%** |

### 5.2 Temuan Diagnostik & Cakupan Interval
* **Penurunan Galat:** MAE turun **30,5%** (RMSE **30,4%**) dibanding *Seasonal Naive (t-7)* dan **5,6%** (RMSE **6,4%**) dibanding *Rata-rata Kecamatan × Hari*.
* **Keunggulan di Hari Hujan Lebat:** Baseline statis meremehkan `-11,22 Ton` saat hujan lebat (`MAE 16,36 T`), sedangkan *Stacking Regressor* memangkas MAE **-24,1%** menjadi `12,41 Ton` dengan bias hanya `+0,75 Ton`.
* **Mendekati Batas Noise Simulasi:** Batas teoretis noise Gaussian `7,5%` adalah `MAE ≈ 11,49 Ton` dan `RMSE ≈ 15,91 Ton` (total noise + jitter pengali `≈ 16,23 Ton`), sehingga RMSE model (`16,34 Ton`) telah menyentuh batas teoretis data simulasi.
* **Kalibrasi Interval `[P10, P90]`:** Kuantil residual relatif global `q10 = -0,1037`, `q50 = -0,0021`, `q90 = +0,1002`. Pada data uji `Jul–Des 2025`, cakupan empiris `[P10, P90]` adalah **`81,93%`** (`8,15%` di bawah P10, `9,92%` di atas P90), dan pada hari puncak `>400 Ton` batas atas **P90** menutup **`86,81%`** kejadian.

---

## 6. Logika Perencanaan Operasional, Armada, & SDM Lapangan

Mesin perencanaan (`services/planning_engine.py` + `services/schedule_formatter.py`) mengubah prediksi tonase menjadi instruksi operasional harian dengan aturan transparan berikut:

1. **Basis Perhitungan Truk (P50 vs P90):**
   * Kapasitas harian per truk: `kapasitas_truk_ton × ritase_per_truk_per_hari` (default `6,0 × 1,0 = 6,0 ton/unit/hari`).
   * **Wilayah Berisiko** (`P90 > 1,12 × baseline`, curah hujan `≥ 20 mm`, ada event aktif / efek lag H+1, atau armada `= 0`) dihitung menggunakan **batas atas `P90`**: `kebutuhan_truk = max(1, ceil(P90 / kapasitas_harian))`.
   * **Kondisi Normal** dihitung menggunakan **`P50`**: `kebutuhan_truk = max(1, ceil(P50 / kapasitas_harian))`.
2. **Kebutuhan Kru Angkut & Alokasi PJLP:**
   * `kru_angkut_truk = kebutuhan_truk × 3` (sopir + 2 kru angkut).
   * `alokasi_pjlp_estimasi` memetakan **12.881 tenaga PJLP** secara proporsional ke 44 kecamatan (total seluruh tugas lapangan: Pasukan Oranye, sopir, kru angkut, badan air, operator alat berat).
3. **Klasifikasi Risiko Operasional (`KRITIS` / `WASPADA` / `AMAN`):**
   * **`KRITIS`**: armada 0 saat butuh truk, atau defisit `≥ 2 truk` (`selisih <= -2`), atau defisit dengan `P90 > 1,25 × baseline`, atau `P50 > 1,30 × baseline`.
   * **`WASPADA`**: defisit 1 truk, atau utilisasi armada `≥ 90%`, atau `P90 > 1,12 × baseline`, atau hujan `≥ 20 mm`, atau ada event aktif.
   * **`AMAN`**: seluruh kriteria di bawah ambang waspada.
4. **Saran Angkut Lebih Awal (`H-1`) & Relokasi Surplus:**
   * Jika hari berikutnya (`H+1`) berstatus `KRITIS`/`WASPADA` karena event, hujan `≥ 20 mm`, lonjakan `> +8%`, atau defisit truk, sistem menandai `perlu_angkut_awal = true` pada hari ini (`H`) agar TPS dikosongkan sebelum lonjakan.
   * Untuk tiap kecamatan yang defisit, sistem otomatis mencarikan 2 kandidat kecamatan surplus terbesar di hari yang sama sebagai saran relokasi armada.
5. **Pemodelan Event Keramaian & Sensitivitas ±50%:**
   * Mendukung 3 kelas ukuran (`kecil`: 5rb–25rb, `sedang`: 25rb–85rb, `besar`: 85rb–200rb jiwa) atau input kustom + kalender resmi `data/event_jakarta_2026.txt`.
   * Konversi timbulan event berlabel asumsi: `0,20 – 0,55 kg/pengunjung` (tipikal `0,35 kg`), ditambah **efek lag H+1 sebesar 30%** untuk pembersihan pasca-acara, dan tabel sensitivitas kehadiran **`-50%` / `Dasar (0%)` / `+50%`**.
6. **Jendela Waktu Pengangkutan per Tipe Zona:**
   * `Pusat Komersial`: Malam (`19:00–23:00 WIB`)
   * `Pariwisata & Olahraga`: Malam (`20:00–24:00 WIB`)
   * `Industri & Pergudangan` & `Pesisir & Pelabuhan`: Siang (`10:00–15:00 WIB`)
   * `Permukiman Padat` & `Permukiman Menengah`: Pagi (`05:00–10:00 WIB`)
   * `Kepulauan`: Pagi (`06:00–11:00 WIB`)
   * Jika `KRITIS` atau defisit: otomatis ditambah **`Pagi Dini (04:00–07:00 WIB) + Shift Malam Tambahan`**.

---

## 7. Hasil Simulasi 3 Skenario Operasional Utama

Hasil aktual dari endpoint `POST /api/v1/plan` (44 kecamatan penuh, armada default **1.650 unit**, kapasitas campuran **6,0 ton × 1,0 rit/hari**, basis **12.881 PJLP**):

| Indikator Operasional | Skenario 1: Hari Kerja Biasa (5 Hari, Kering) | Skenario 2: Hujan Lebat (5 Hari, 45 mm/hari) | Skenario 3: Libur Nataru (9 Hari, 24 Des – 1 Jan) |
| :--- | :---: | :---: | :---: |
| **Periode Simulasi** | `2026-11-30` s.d. `2026-12-04` | `2026-11-30` s.d. `2026-12-04` | `2026-12-24` s.d. `2027-01-01` |
| **Total Prediksi P50** | 43.343,6 ton (~8.668,7 T/hari) | 49.661,7 ton (~9.932,3 T/hari) | 80.061,7 ton (~8.895,7 T/hari) |
| **Total Prediksi P90** | 47.574,5 ton (~9.514,9 T/hari) | 54.511,3 ton (~10.902,3 T/hari) | 87.920,3 ton (~9.768,9 T/hari) |
| **Kebutuhan vs Tersedia (Truk-Hari)** | 7.645 / 8.250 | 9.194 / 8.250 | 14.205 / 14.850 |
| **Selisih Agregat Armada** | **Surplus +605 truk-hari** | **Defisit -944 truk-hari** | **Surplus +645 truk-hari** *(defisit lokal puncak)* |
| **Puncak Kebutuhan Harian** | 1.531 truk/hari | **1.850 truk/hari** *(>1.700 batas maks DLH)* | 1.601 truk/hari |
| **Kebutuhan Kru Truk-Hari (3 org/truk)** | 22.935 kru (~4.587/hari) | 27.582 kru (~5.516/hari) | 42.615 kru (~4.735/hari) |
| **Alokasi SDM PJLP DKI** | 12.881 orang | 12.881 orang | 12.881 orang |
| **Titik Kritis / Waspada** | **0 Kritis** · 120 Waspada | **212 Kritis** · 8 Waspada | **123 Kritis** · 89 Waspada |
| **Peringatan Kapasitas / Angkut Awal** | 15 peringatan · 96 angkut awal | 214 peringatan · 176 angkut awal | 131 peringatan · 177 angkut awal |

**Interpretasi Perencanaan Praktis:**
* Pada **hari kerja biasa**, armada DLH 1.650 unit mencukupi dengan surplus ~119 unit/hari untuk rotasi perawatan (*maintenance reserve*) dan penanganan titik waspada.
* Pada **hujan lebat 45 mm/hari** se-Jakarta, bobot sampah basah dan buffer P90 mendorong kebutuhan harian hingga **1.850 unit** (melampaui batas atas 1.700 unit DLH sebesar ~150 unit). Mitigasi lapangan wajib mengaktifkan **ritase kedua (1,2–1,5 rit/hari)** pada truk besar/compactor, **angkut awal H-1**, dan pengalihan fokus regu PJLP pada titik genangan.
* Pada **Libur Nataru (24 Des – 1 Jan)**, meski agregat kota tampak surplus, konsentrasi keramaian di pusat komersial & *Countdown* Monas (Gambir) memicu **123 baris KRITIS** yang perlu ditangani lewat **relokasi lintas wilayah** dari zona permukiman yang sedang turun beban (`0,95×`) serta siaga pembersihan **lag H+1** pada 1 Januari 2027.

---

## 8. Peta Sinkronisasi Kode & Arsitektur Sistem

Seluruh komponen di dua repositori telah disinkronkan memakai basis data referensi DLH DKI Jakarta yang sama:

| Lapisan | Berkas Utama | Peran & Nilai Terkalibrasi |
| :--- | :--- | :--- |
| **Registri Wilayah Backend** | `waste-prediction-api/config/kecamatan_registry.py` | 44 kecamatan, 6 target wilayah DLH (`8.445,6 T/hari` / `3.083.435 T/tahun`) |
| **Konfigurasi Operasional** | `waste-prediction-api/config/assumptions.json` | Armada `1.600–1.700` (default `1.650`, `6,0T × 1,0 rit`), PJLP `12.881` (`95,85%`), distribusi 6 wilayah, event & cuaca |
| **Dataset & Model ML** | `waste-prediction-api/data/dataset_simulated_kecamatan_2024_2025.csv`, `models/model_sampah_advanced.pkl` | 32.164 baris terkalibrasi 8.445,6 T/hari; Stacking Regressor (`MAE 11,90 T`, `RMSE 16,34 T`, `R² 97,07%`) |
| **Mesin Evaluasi & Laporan** | `waste-prediction-api/scripts/evaluate.py`, `scripts/eval_reporting.py`, `results/metrics.json`, `docs/EVALUATION.md` | Sumber kebenaran tunggal metrik & grafik diagnostik 4-panel (100% dinamis, tanpa angka hardcode lama) |
| **Mesin Perencanaan & API** | `waste-prediction-api/services/planning_engine.py`, `calibration_service.py`, `forecast_service.py`, `schedule_formatter.py`, `schemas/planning.py` | Kalkulasi P10/P50/P90, truk, kru, PJLP, relokasi, CSV, WhatsApp, & Open-Meteo fallback |
| **Web UI Bawaan Backend** | `waste-prediction-api/frontend/partials/*.html`, `frontend/js/*.js` | Default `6T × 1 rit`, `1.650 armada`, `8.445,6 T/hari`, `12.881 PJLP` |
| **Registri & DB Frontend** | `Aeterna-AI/app/lib/kecamatan-registry.ts`, `prisma/seed.mjs`, `app/lib/bootstrap-db.ts`, `app/api/assumptions/route.ts` | Sinkronisasi 1:1 44 kecamatan, `REGIONAL_DLH_REFERENCE`, `DLH_OPERATIONAL_REFERENCE`, & seed SQLite `prisma/dev.db` |
| **Antarmuka Next.js** | `Aeterna-AI/app/page.tsx`, `PlanControlsCard.tsx`, `RencanaOperasionalPanel.tsx`, `AutopilotFleetDetailCard.tsx`, `analysis/page.tsx`, `HomeAccumulationInteractive.tsx` | Beranda tabel 6 wilayah DLH, metrik evaluasi terbaru, kontrol armada 1.650 unit / 6T × 1 rit, status cuaca & tampilan SDM PJLP |

---

## 9. Panduan Menjalankan, Pengujian, & Endpoint API

### 9.1 Menjalankan Backend FastAPI (`waste-prediction-api`)
```bash
cd waste-prediction-api
pip install -r requirements.txt

# Reproduksi evaluasi lengkap (metrics.json, grafik PNG, & docs/EVALUATION.md)
python scripts/evaluate.py

# Jalankan pengujian unit & integrasi otomatis
pytest -q

# Jalankan server lokal
python -m uvicorn app:app --host 127.0.0.1 --port 8000
```

### 9.2 Menjalankan Frontend Next.js (`Aeterna-AI`)
```bash
cd Aeterna-AI
npm install
npx prisma generate
npx prisma db push
npm run db:seed
npm run dev
```
Buka `http://localhost:3000` (pastikan `.env` mengarah ke `API_URL="http://127.0.0.1:8000"`).

### 9.3 Contoh Payload `POST /api/v1/plan`
```json
{
  "kecamatan": "all",
  "tanggal_mulai": "2026-12-24",
  "horizon_hari": 9,
  "curah_hujan_mm": null,
  "skenario": "libur_nataru",
  "event": {
    "kelas_event": "tidak_ada",
    "sertakan_kalender_2026": true
  },
  "parameter_armada": {
    "kapasitas_truk_ton": 6.0,
    "ritase_per_truk_per_hari": 1.0,
    "armada_tersedia_global": 1650
  }
}
```

---

## 10. Validasi Lapangan, Kejujuran Data, & Rencana Pilot

1. **Pengamatan Awal di Sekitar TPST Bantargebang:**
   * Tim telah melakukan **pengamatan awal di sekitar TPST Bantargebang (±300 truk, akses ke dalam area operasional dibatasi)** disertai percakapan singkat di sekitar lokasi, yang menyoroti 3 kendala utama: **(a) penumpukan/antrean truk sampah**, **(b) volume sampah yang semakin meningkat**, dan **(c) timbulan sampah yang sulit diprediksi**.
   * Tim tidak melakukan penelitian di dalam fasilitas TPST, dan saat ini **belum ada kesepakatan/MoU pilot apa pun yang ditandatangani**; tahap *solution validation* merupakan target rencana langkah berikutnya (*next step*) untuk diajukan ke calon mitra segmen **B2B (pengelola kawasan mandiri, *venue* acara, kontraktor angkut swasta)** dan **B2G (Suku Dinas LH DKI Jakarta)**.
2. **Batas Pemisahan Data Referensi vs Simulasi:**
   * Angka **wilayah (`8.445,6 T/hari` / `3.083.435 T/tahun`), armada (`1.600–1.700 unit`), dan SDM PJLP (`12.881 orang`, `95,85%`)** merupakan basis data referensi DLH DKI Jakarta.
   * Deret waktu harian per kecamatan 2024–2025 adalah **data simulasi terkalibrasi**; seluruh metrik (`MAE 11,90 T`, `R² 97,07%`, cakupan `81,93%`) berlaku hanya pada data simulasi dan bukan jaminan akurasi lapangan.
3. **Parameter yang Masih Perlu Validasi Lapangan (`TODO`):**
   * Pemisahan kapasitas & ritase per jenis truk (*dump truck*, *compactor*, *arm roll*) dan per ukuran (besar, sedang, kecil).
   * Proporsi riil alokasi 12.881 PJLP antara kru truk, Pasukan Oranye penyapuan, petugas badan air, dan operator alat berat di tiap Suku Dinas.
   * Audit berat sampah pasca-event besar (`kg/pengunjung` dan persentase lag H+1) di Monas, GBK, JIExpo, dan Ancol.
4. **Roadmap Pilot 4–8 Minggu:**
   * *Beachhead* B2B bersama pengelola kawasan/*estate management* atau kontraktor swasta untuk validasi fitur, UX ringkasan WhatsApp, dan ROI operasional.
   * Integrasi log jembatan timbang harian TPST Bantargebang / RDF Rorotan dan data ritase per Suku Dinas LH untuk pelatihan ulang *Stacking Regressor* dan re-kalibrasi kuantil `[P10, P90]`.
