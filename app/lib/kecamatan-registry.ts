/**
 * Registri 44 Kecamatan DKI Jakarta untuk sinkronisasi frontend Aeterna-AI
 * dengan backend waste-prediction-api, terkalibrasi ke referensi DLH DKI Jakarta
 * (±3.083.435 ton/tahun | ±8.445,6 ton/hari lintas 6 wilayah administrasi).
 */

export interface KecamatanMeta {
  name: string;
  latitude: number;
  longitude: number;
  populationJiwa: number;
  normalAvg: number;
  warningThreshold: number;
  criticalThreshold: number;
  city: string;
  zone: string;
}

export interface RegionalDlhReference {
  city: string;
  kecamatanCount: number;
  annualTon: number;
  dailyTon: number;
  sharePercent: number;
}

export const DLH_OPERATIONAL_REFERENCE = {
  totalDailyTon: 8445.6,
  totalAnnualTon: 3083435,
  totalKecamatan: 44,
  fleetMinUnits: 1600,
  fleetMaxUnits: 1700,
  fleetDefaultUnits: 1650,
  fleetRangeLabel: "1.600–1.700 unit",
  fleetComposition:
    "Gabungan ukuran besar, sedang, dan kecil (dump truck, compactor, arm roll)",
  defaultTruckCapacityTon: 6.0,
  defaultRitasePerDay: 1.0,
  totalPjlp: 12881,
  pjlpPercentOfDlh: 95.85,
  estimatedTotalDlhSdm: 13439,
  crewPerTruckRatio: 3,
  pjlpDuties: [
    "Pasukan Oranye lapangan",
    "Sopir truk sampah",
    "Kru pengangkut",
    "Petugas kebersihan badan air (kali/sungai)",
    "Operator alat berat",
  ],
} as const;

export const REGIONAL_DLH_REFERENCE: RegionalDlhReference[] = [
  { city: "Jakarta Timur", kecamatanCount: 10, annualTon: 836961, dailyTon: 2293.0, sharePercent: 27.15 },
  { city: "Jakarta Barat", kecamatanCount: 8, annualTon: 729092, dailyTon: 1997.0, sharePercent: 23.65 },
  { city: "Jakarta Selatan", kecamatanCount: 10, annualTon: 707201, dailyTon: 1937.0, sharePercent: 22.94 },
  { city: "Jakarta Utara", kecamatanCount: 6, annualTon: 494454, dailyTon: 1354.0, sharePercent: 16.03 },
  { city: "Jakarta Pusat", kecamatanCount: 8, annualTon: 309298, dailyTon: 847.0, sharePercent: 10.03 },
  { city: "Kepulauan Seribu", kecamatanCount: 2, annualTon: 6429, dailyTon: 17.6, sharePercent: 0.21 },
];

export const JAKARTA_KECAMATAN_LIST: KecamatanMeta[] = [
  // 1. Jakarta Pusat (8 Kecamatan) — Target Referensi DLH: 309.298 ton/tahun | 847,0 ton/hari
  { name: "Menteng", latitude: -6.1950, longitude: 106.8322, populationJiwa: 88000, normalAvg: 88.3, warningThreshold: 117.8, criticalThreshold: 132.5, city: "Jakarta Pusat", zone: "Pusat Komersial" },
  { name: "Senen", latitude: -6.1822, longitude: 106.8452, populationJiwa: 128000, normalAvg: 132.6, warningThreshold: 162.1, criticalThreshold: 176.8, city: "Jakarta Pusat", zone: "Pusat Komersial" },
  { name: "Cempaka Putih", latitude: -6.1802, longitude: 106.8686, populationJiwa: 96000, normalAvg: 66.3, warningThreshold: 88.4, criticalThreshold: 103.1, city: "Jakarta Pusat", zone: "Permukiman Padat" },
  { name: "Johar Baru", latitude: -6.1866, longitude: 106.8572, populationJiwa: 130000, normalAvg: 51.6, warningThreshold: 70.1, criticalThreshold: 81.1, city: "Jakarta Pusat", zone: "Permukiman Padat" },
  { name: "Kemayoran", latitude: -6.1628, longitude: 106.8438, populationJiwa: 255000, normalAvg: 132.6, warningThreshold: 162.1, criticalThreshold: 176.8, city: "Jakarta Pusat", zone: "Pusat Komersial" },
  { name: "Sawah Besar", latitude: -6.1554, longitude: 106.8322, populationJiwa: 126000, normalAvg: 81.0, warningThreshold: 106.8, criticalThreshold: 121.5, city: "Jakarta Pusat", zone: "Pusat Komersial" },
  { name: "Tanah Abang", latitude: -6.2104, longitude: 106.8122, populationJiwa: 175000, normalAvg: 184.1, warningThreshold: 235.7, criticalThreshold: 257.8, city: "Jakarta Pusat", zone: "Pusat Komersial" },
  { name: "Gambir", latitude: -6.1764, longitude: 106.8190, populationJiwa: 97000, normalAvg: 110.5, warningThreshold: 143.7, criticalThreshold: 158.4, city: "Jakarta Pusat", zone: "Pusat Komersial" },

  // 2. Jakarta Utara (6 Kecamatan) — Target Referensi DLH: 494.454 ton/tahun | 1.354,0 ton/hari
  { name: "Penjaringan", latitude: -6.1264, longitude: 106.7822, populationJiwa: 312000, normalAvg: 280.8, warningThreshold: 351.0, criticalThreshold: 381.1, city: "Jakarta Utara", zone: "Pesisir & Pelabuhan" },
  { name: "Tanjung Priok", latitude: -6.1322, longitude: 106.8722, populationJiwa: 415000, normalAvg: 260.8, warningThreshold: 321.0, criticalThreshold: 351.1, city: "Jakarta Utara", zone: "Pesisir & Pelabuhan" },
  { name: "Koja", latitude: -6.1214, longitude: 106.9133, populationJiwa: 330000, normalAvg: 190.6, warningThreshold: 240.8, criticalThreshold: 270.9, city: "Jakarta Utara", zone: "Permukiman Padat" },
  { name: "Cilincing", latitude: -6.1288, longitude: 106.9452, populationJiwa: 430000, normalAvg: 290.8, warningThreshold: 371.0, criticalThreshold: 401.1, city: "Jakarta Utara", zone: "Industri & Pergudangan" },
  { name: "Pademangan", latitude: -6.1328, longitude: 106.8422, populationJiwa: 168000, normalAvg: 140.4, warningThreshold: 180.5, criticalThreshold: 200.6, city: "Jakarta Utara", zone: "Pariwisata & Olahraga" },
  { name: "Kelapa Gading", latitude: -6.1552, longitude: 106.9022, populationJiwa: 143000, normalAvg: 190.6, warningThreshold: 240.8, criticalThreshold: 270.9, city: "Jakarta Utara", zone: "Pusat Komersial" },

  // 3. Jakarta Barat (8 Kecamatan) — Target Referensi DLH: 729.092 ton/tahun | 1.997,0 ton/hari
  { name: "Cengkareng", latitude: -6.1528, longitude: 106.7322, populationJiwa: 592000, normalAvg: 438.1, warningThreshold: 541.2, criticalThreshold: 592.7, city: "Jakarta Barat", zone: "Permukiman Padat" },
  { name: "Grogol Petamburan", latitude: -6.1622, longitude: 106.7882, populationJiwa: 240000, normalAvg: 283.4, warningThreshold: 360.7, criticalThreshold: 399.3, city: "Jakarta Barat", zone: "Pusat Komersial" },
  { name: "Kalideres", latitude: -6.1428, longitude: 106.7022, populationJiwa: 460000, normalAvg: 335.0, warningThreshold: 425.2, criticalThreshold: 463.8, city: "Jakarta Barat", zone: "Permukiman Padat" },
  { name: "Kebon Jeruk", latitude: -6.1922, longitude: 106.7722, populationJiwa: 380000, normalAvg: 270.6, warningThreshold: 335.0, criticalThreshold: 373.7, city: "Jakarta Barat", zone: "Permukiman Padat" },
  { name: "Kembangan", latitude: -6.1828, longitude: 106.7382, populationJiwa: 310000, normalAvg: 231.9, warningThreshold: 296.3, criticalThreshold: 322.1, city: "Jakarta Barat", zone: "Permukiman Padat" },
  { name: "Palmerah", latitude: -6.2028, longitude: 106.7882, populationJiwa: 205000, normalAvg: 206.1, warningThreshold: 257.6, criticalThreshold: 283.4, city: "Jakarta Barat", zone: "Permukiman Padat" },
  { name: "Taman Sari", latitude: -6.1454, longitude: 106.8182, populationJiwa: 125000, normalAvg: 128.8, warningThreshold: 167.4, criticalThreshold: 193.2, city: "Jakarta Barat", zone: "Pusat Komersial" },
  { name: "Tambora", latitude: -6.1500, longitude: 106.8000, populationJiwa: 270000, normalAvg: 103.1, warningThreshold: 141.8, criticalThreshold: 161.2, city: "Jakarta Barat", zone: "Permukiman Padat" },

  // 4. Jakarta Selatan (10 Kecamatan) — Target Referensi DLH: 707.201 ton/tahun | 1.937,0 ton/hari
  { name: "Cilandak", latitude: -6.2928, longitude: 106.7922, populationJiwa: 215000, normalAvg: 188.5, warningThreshold: 240.9, criticalThreshold: 261.8, city: "Jakarta Selatan", zone: "Permukiman Menengah" },
  { name: "Jagakarsa", latitude: -6.3328, longitude: 106.8222, populationJiwa: 390000, normalAvg: 230.3, warningThreshold: 293.1, criticalThreshold: 324.5, city: "Jakarta Selatan", zone: "Permukiman Menengah" },
  { name: "Kebayoran Baru", latitude: -6.2422, longitude: 106.7982, populationJiwa: 145000, normalAvg: 219.9, warningThreshold: 272.3, criticalThreshold: 303.7, city: "Jakarta Selatan", zone: "Pariwisata & Olahraga" },
  { name: "Kebayoran Lama", latitude: -6.2488, longitude: 106.7722, populationJiwa: 310000, normalAvg: 240.8, warningThreshold: 303.6, criticalThreshold: 335.0, city: "Jakarta Selatan", zone: "Permukiman Padat" },
  { name: "Mampang Prapatan", latitude: -6.2522, longitude: 106.8182, populationJiwa: 150000, normalAvg: 125.6, warningThreshold: 157.0, criticalThreshold: 177.9, city: "Jakarta Selatan", zone: "Pusat Komersial" },
  { name: "Pancoran", latitude: -6.2622, longitude: 106.8382, populationJiwa: 170000, normalAvg: 136.1, warningThreshold: 167.5, criticalThreshold: 188.4, city: "Jakarta Selatan", zone: "Permukiman Menengah" },
  { name: "Pasar Minggu", latitude: -6.2828, longitude: 106.8438, populationJiwa: 315000, normalAvg: 251.4, warningThreshold: 314.2, criticalThreshold: 345.7, city: "Jakarta Selatan", zone: "Pusat Komersial" },
  { name: "Pesanggrahan", latitude: -6.2588, longitude: 106.7588, populationJiwa: 250000, normalAvg: 167.5, warningThreshold: 209.4, criticalThreshold: 230.3, city: "Jakarta Selatan", zone: "Permukiman Menengah" },
  { name: "Setiabudi", latitude: -6.2228, longitude: 106.8282, populationJiwa: 110000, normalAvg: 198.9, warningThreshold: 251.2, criticalThreshold: 282.6, city: "Jakarta Selatan", zone: "Pusat Komersial" },
  { name: "Tebet", latitude: -6.2288, longitude: 106.8482, populationJiwa: 220000, normalAvg: 178.0, warningThreshold: 219.9, criticalThreshold: 240.8, city: "Jakarta Selatan", zone: "Pusat Komersial" },

  // 5. Jakarta Timur (10 Kecamatan) — Target Referensi DLH: 836.961 ton/tahun | 2.293,0 ton/hari
  { name: "Cakung", latitude: -6.1828, longitude: 106.9482, populationJiwa: 559000, normalAvg: 382.1, warningThreshold: 469.4, criticalThreshold: 513.1, city: "Jakarta Timur", zone: "Industri & Pergudangan" },
  { name: "Cipayung", latitude: -6.3128, longitude: 106.9022, populationJiwa: 290000, normalAvg: 152.9, warningThreshold: 196.6, criticalThreshold: 218.4, city: "Jakarta Timur", zone: "Permukiman Menengah" },
  { name: "Ciracas", latitude: -6.3228, longitude: 106.8782, populationJiwa: 310000, normalAvg: 207.5, warningThreshold: 262.1, criticalThreshold: 294.9, city: "Jakarta Timur", zone: "Permukiman Padat" },
  { name: "Duren Sawit", latitude: -6.2228, longitude: 106.9282, populationJiwa: 420000, normalAvg: 327.6, warningThreshold: 404.0, criticalThreshold: 447.7, city: "Jakarta Timur", zone: "Permukiman Padat" },
  { name: "Jatinegara", latitude: -6.2222, longitude: 106.8682, populationJiwa: 315000, normalAvg: 262.1, warningThreshold: 327.6, criticalThreshold: 360.4, city: "Jakarta Timur", zone: "Pusat Komersial" },
  { name: "Kramat Jati", latitude: -6.2722, longitude: 106.8682, populationJiwa: 300000, normalAvg: 240.2, warningThreshold: 294.8, criticalThreshold: 327.5, city: "Jakarta Timur", zone: "Pusat Komersial" },
  { name: "Makasar", latitude: -6.2622, longitude: 106.8782, populationJiwa: 210000, normalAvg: 174.7, warningThreshold: 218.4, criticalThreshold: 240.2, city: "Jakarta Timur", zone: "Permukiman Menengah" },
  { name: "Matraman", latitude: -6.2022, longitude: 106.8582, populationJiwa: 175000, normalAvg: 141.9, warningThreshold: 174.6, criticalThreshold: 196.5, city: "Jakarta Timur", zone: "Permukiman Padat" },
  { name: "Pasar Rebo", latitude: -6.3122, longitude: 106.8522, populationJiwa: 220000, normalAvg: 163.8, warningThreshold: 207.5, criticalThreshold: 229.3, city: "Jakarta Timur", zone: "Permukiman Padat" },
  { name: "Pulo Gadung", latitude: -6.1922, longitude: 106.8922, populationJiwa: 300000, normalAvg: 240.2, warningThreshold: 294.8, criticalThreshold: 327.5, city: "Jakarta Timur", zone: "Industri & Pergudangan" },

  // 6. Kepulauan Seribu (2 Kecamatan) — Target Referensi DLH: 6.429 ton/tahun | 17,6 ton/hari
  { name: "Kepulauan Seribu Utara", latitude: -5.5722, longitude: 106.5522, populationJiwa: 16000, normalAvg: 9.7, warningThreshold: 13.3, criticalThreshold: 15.9, city: "Kepulauan Seribu", zone: "Kepulauan" },
  { name: "Kepulauan Seribu Selatan", latitude: -5.7722, longitude: 106.6522, populationJiwa: 13000, normalAvg: 7.9, warningThreshold: 10.5, criticalThreshold: 13.2, city: "Kepulauan Seribu", zone: "Kepulauan" },
];

export const KECAMATAN_MAP: Record<string, KecamatanMeta> = Object.fromEntries(
  JAKARTA_KECAMATAN_LIST.map((item) => [item.name, item])
);

export const ALLOWED_KECAMATAN_NAMES = new Set(
  JAKARTA_KECAMATAN_LIST.map((item) => item.name)
);

export function classifyAreaRisk(volumeTon: number, areaName: string): "HIGH" | "MEDIUM" | "LOW" {
  const meta = KECAMATAN_MAP[areaName];
  if (!meta) {
    if (volumeTon > 250) return "HIGH";
    if (volumeTon > 120) return "MEDIUM";
    return "LOW";
  }
  if (volumeTon >= meta.criticalThreshold || volumeTon > meta.normalAvg * 1.3) return "HIGH";
  if (volumeTon >= meta.warningThreshold || volumeTon > meta.normalAvg * 1.12) return "MEDIUM";
  return "LOW";
}
