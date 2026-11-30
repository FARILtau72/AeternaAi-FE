/**
 * Registri 44 Kecamatan DKI Jakarta untuk sinkronisasi frontend Aeterna-AI
 * dengan backend waste-prediction-api (data simulasi terkalibrasi, bukan DLH).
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

export const JAKARTA_KECAMATAN_LIST: KecamatanMeta[] = [
  // 1. Jakarta Pusat (8)
  { name: "Menteng", latitude: -6.1950, longitude: 106.8322, populationJiwa: 88000, normalAvg: 135.5, warningThreshold: 180.8, criticalThreshold: 203.4, city: "Jakarta Pusat", zone: "Pusat Komersial" },
  { name: "Senen", latitude: -6.1822, longitude: 106.8452, populationJiwa: 128000, normalAvg: 203.4, warningThreshold: 248.6, criticalThreshold: 271.2, city: "Jakarta Pusat", zone: "Pusat Komersial" },
  { name: "Cempaka Putih", latitude: -6.1802, longitude: 106.8686, populationJiwa: 96000, normalAvg: 101.7, warningThreshold: 135.6, criticalThreshold: 158.2, city: "Jakarta Pusat", zone: "Permukiman Padat" },
  { name: "Johar Baru", latitude: -6.1866, longitude: 106.8572, populationJiwa: 130000, normalAvg: 79.1, warningThreshold: 107.4, criticalThreshold: 124.3, city: "Jakarta Pusat", zone: "Permukiman Padat" },
  { name: "Kemayoran", latitude: -6.1628, longitude: 106.8438, populationJiwa: 255000, normalAvg: 203.4, warningThreshold: 248.6, criticalThreshold: 271.2, city: "Jakarta Pusat", zone: "Pusat Komersial" },
  { name: "Sawah Besar", latitude: -6.1554, longitude: 106.8322, populationJiwa: 126000, normalAvg: 124.3, warningThreshold: 163.9, criticalThreshold: 186.5, city: "Jakarta Pusat", zone: "Pusat Komersial" },
  { name: "Tanah Abang", latitude: -6.2104, longitude: 106.8122, populationJiwa: 175000, normalAvg: 282.4, warningThreshold: 361.6, criticalThreshold: 395.5, city: "Jakarta Pusat", zone: "Pusat Komersial" },
  { name: "Gambir", latitude: -6.1764, longitude: 106.8190, populationJiwa: 97000, normalAvg: 169.5, warningThreshold: 220.4, criticalThreshold: 243.0, city: "Jakarta Pusat", zone: "Pusat Komersial" },

  // 2. Jakarta Utara (6)
  { name: "Penjaringan", latitude: -6.1264, longitude: 106.7822, populationJiwa: 312000, normalAvg: 316.4, warningThreshold: 395.5, criticalThreshold: 429.4, city: "Jakarta Utara", zone: "Pesisir & Pelabuhan" },
  { name: "Tanjung Priok", latitude: -6.1322, longitude: 106.8722, populationJiwa: 415000, normalAvg: 293.8, warningThreshold: 361.6, criticalThreshold: 395.5, city: "Jakarta Utara", zone: "Pesisir & Pelabuhan" },
  { name: "Koja", latitude: -6.1214, longitude: 106.9133, populationJiwa: 330000, normalAvg: 214.7, warningThreshold: 271.2, criticalThreshold: 305.1, city: "Jakarta Utara", zone: "Permukiman Padat" },
  { name: "Cilincing", latitude: -6.1288, longitude: 106.9452, populationJiwa: 430000, normalAvg: 327.7, warningThreshold: 418.1, criticalThreshold: 452.0, city: "Jakarta Utara", zone: "Industri & Pergudangan" },
  { name: "Pademangan", latitude: -6.1328, longitude: 106.8422, populationJiwa: 168000, normalAvg: 158.2, warningThreshold: 203.4, criticalThreshold: 226.0, city: "Jakarta Utara", zone: "Pariwisata & Olahraga" },
  { name: "Kelapa Gading", latitude: -6.1552, longitude: 106.9022, populationJiwa: 143000, normalAvg: 214.7, warningThreshold: 271.2, criticalThreshold: 305.1, city: "Jakarta Utara", zone: "Pusat Komersial" },

  // 3. Jakarta Barat (8)
  { name: "Cengkareng", latitude: -6.1528, longitude: 106.7322, populationJiwa: 592000, normalAvg: 384.2, warningThreshold: 474.6, criticalThreshold: 519.8, city: "Jakarta Barat", zone: "Permukiman Padat" },
  { name: "Grogol Petamburan", latitude: -6.1622, longitude: 106.7882, populationJiwa: 240000, normalAvg: 248.6, warningThreshold: 316.4, criticalThreshold: 350.3, city: "Jakarta Barat", zone: "Pusat Komersial" },
  { name: "Kalideres", latitude: -6.1428, longitude: 106.7022, populationJiwa: 460000, normalAvg: 293.8, warningThreshold: 372.9, criticalThreshold: 406.8, city: "Jakarta Barat", zone: "Permukiman Padat" },
  { name: "Kebon Jeruk", latitude: -6.1922, longitude: 106.7722, populationJiwa: 380000, normalAvg: 237.3, warningThreshold: 293.8, criticalThreshold: 327.7, city: "Jakarta Barat", zone: "Permukiman Padat" },
  { name: "Kembangan", latitude: -6.1828, longitude: 106.7382, populationJiwa: 310000, normalAvg: 203.4, warningThreshold: 259.9, criticalThreshold: 282.5, city: "Jakarta Barat", zone: "Permukiman Padat" },
  { name: "Palmerah", latitude: -6.2028, longitude: 106.7882, populationJiwa: 205000, normalAvg: 180.8, warningThreshold: 226.0, criticalThreshold: 248.6, city: "Jakarta Barat", zone: "Permukiman Padat" },
  { name: "Taman Sari", latitude: -6.1454, longitude: 106.8182, populationJiwa: 125000, normalAvg: 113.0, warningThreshold: 146.9, criticalThreshold: 169.5, city: "Jakarta Barat", zone: "Pusat Komersial" },
  { name: "Tambora", latitude: -6.1500, longitude: 106.8000, populationJiwa: 270000, normalAvg: 90.4, warningThreshold: 124.3, criticalThreshold: 141.3, city: "Jakarta Barat", zone: "Permukiman Padat" },

  // 4. Jakarta Selatan (10)
  { name: "Cilandak", latitude: -6.2928, longitude: 106.7922, populationJiwa: 215000, normalAvg: 203.4, warningThreshold: 259.9, criticalThreshold: 282.5, city: "Jakarta Selatan", zone: "Permukiman Menengah" },
  { name: "Jagakarsa", latitude: -6.3328, longitude: 106.8222, populationJiwa: 390000, normalAvg: 248.6, warningThreshold: 316.4, criticalThreshold: 350.3, city: "Jakarta Selatan", zone: "Permukiman Menengah" },
  { name: "Kebayoran Baru", latitude: -6.2422, longitude: 106.7982, populationJiwa: 145000, normalAvg: 237.3, warningThreshold: 293.8, criticalThreshold: 327.7, city: "Jakarta Selatan", zone: "Pariwisata & Olahraga" },
  { name: "Kebayoran Lama", latitude: -6.2488, longitude: 106.7722, populationJiwa: 310000, normalAvg: 259.9, warningThreshold: 327.7, criticalThreshold: 361.6, city: "Jakarta Selatan", zone: "Permukiman Padat" },
  { name: "Mampang Prapatan", latitude: -6.2522, longitude: 106.8182, populationJiwa: 150000, normalAvg: 135.6, warningThreshold: 169.5, criticalThreshold: 192.1, city: "Jakarta Selatan", zone: "Pusat Komersial" },
  { name: "Pancoran", latitude: -6.2622, longitude: 106.8382, populationJiwa: 170000, normalAvg: 146.9, warningThreshold: 180.8, criticalThreshold: 203.4, city: "Jakarta Selatan", zone: "Permukiman Menengah" },
  { name: "Pasar Minggu", latitude: -6.2828, longitude: 106.8438, populationJiwa: 315000, normalAvg: 271.2, warningThreshold: 339.0, criticalThreshold: 372.9, city: "Jakarta Selatan", zone: "Pusat Komersial" },
  { name: "Pesanggrahan", latitude: -6.2588, longitude: 106.7588, populationJiwa: 250000, normalAvg: 180.8, warningThreshold: 226.0, criticalThreshold: 248.6, city: "Jakarta Selatan", zone: "Permukiman Menengah" },
  { name: "Setiabudi", latitude: -6.2228, longitude: 106.8282, populationJiwa: 110000, normalAvg: 214.7, warningThreshold: 271.2, criticalThreshold: 305.1, city: "Jakarta Selatan", zone: "Pusat Komersial" },
  { name: "Tebet", latitude: -6.2288, longitude: 106.8482, populationJiwa: 220000, normalAvg: 192.1, warningThreshold: 237.3, criticalThreshold: 259.9, city: "Jakarta Selatan", zone: "Pusat Komersial" },

  // 5. Jakarta Timur (10)
  { name: "Cakung", latitude: -6.1828, longitude: 106.9482, populationJiwa: 559000, normalAvg: 395.5, warningThreshold: 485.9, criticalThreshold: 531.1, city: "Jakarta Timur", zone: "Industri & Pergudangan" },
  { name: "Cipayung", latitude: -6.3128, longitude: 106.9022, populationJiwa: 290000, normalAvg: 158.2, warningThreshold: 203.4, criticalThreshold: 226.0, city: "Jakarta Timur", zone: "Permukiman Menengah" },
  { name: "Ciracas", latitude: -6.3228, longitude: 106.8782, populationJiwa: 310000, normalAvg: 214.7, warningThreshold: 271.2, criticalThreshold: 305.1, city: "Jakarta Timur", zone: "Permukiman Padat" },
  { name: "Duren Sawit", latitude: -6.2228, longitude: 106.9282, populationJiwa: 420000, normalAvg: 339.0, warningThreshold: 418.1, criticalThreshold: 463.3, city: "Jakarta Timur", zone: "Permukiman Padat" },
  { name: "Jatinegara", latitude: -6.2222, longitude: 106.8682, populationJiwa: 315000, normalAvg: 271.2, warningThreshold: 339.0, criticalThreshold: 372.9, city: "Jakarta Timur", zone: "Pusat Komersial" },
  { name: "Kramat Jati", latitude: -6.2722, longitude: 106.8682, populationJiwa: 300000, normalAvg: 248.6, warningThreshold: 305.1, criticalThreshold: 339.0, city: "Jakarta Timur", zone: "Pusat Komersial" },
  { name: "Makasar", latitude: -6.2622, longitude: 106.8782, populationJiwa: 210000, normalAvg: 180.8, warningThreshold: 226.0, criticalThreshold: 248.6, city: "Jakarta Timur", zone: "Permukiman Menengah" },
  { name: "Matraman", latitude: -6.2022, longitude: 106.8582, populationJiwa: 175000, normalAvg: 146.9, warningThreshold: 180.8, criticalThreshold: 203.4, city: "Jakarta Timur", zone: "Permukiman Padat" },
  { name: "Pasar Rebo", latitude: -6.3122, longitude: 106.8522, populationJiwa: 220000, normalAvg: 169.5, warningThreshold: 214.7, criticalThreshold: 237.3, city: "Jakarta Timur", zone: "Permukiman Padat" },
  { name: "Pulo Gadung", latitude: -6.1922, longitude: 106.8922, populationJiwa: 300000, normalAvg: 248.6, warningThreshold: 305.1, criticalThreshold: 339.0, city: "Jakarta Timur", zone: "Industri & Pergudangan" },

  // 6. Kepulauan Seribu (2)
  { name: "Kepulauan Seribu Utara", latitude: -5.5722, longitude: 106.5522, populationJiwa: 16000, normalAvg: 12.4, warningThreshold: 17.0, criticalThreshold: 20.3, city: "Kepulauan Seribu", zone: "Kepulauan" },
  { name: "Kepulauan Seribu Selatan", latitude: -5.7722, longitude: 106.6522, populationJiwa: 13000, normalAvg: 10.2, warningThreshold: 13.6, criticalThreshold: 17.0, city: "Kepulauan Seribu", zone: "Kepulauan" },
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

