import "dotenv/config";
import path from "node:path";
import { createClient } from "@libsql/client";

const KECAMATAN_SEED = [
  ["Menteng", -6.1950, 106.8322],
  ["Senen", -6.1822, 106.8452],
  ["Cempaka Putih", -6.1802, 106.8686],
  ["Johar Baru", -6.1866, 106.8572],
  ["Kemayoran", -6.1628, 106.8438],
  ["Sawah Besar", -6.1554, 106.8322],
  ["Tanah Abang", -6.2104, 106.8122],
  ["Gambir", -6.1764, 106.8190],
  ["Penjaringan", -6.1264, 106.7822],
  ["Tanjung Priok", -6.1322, 106.8722],
  ["Koja", -6.1214, 106.9133],
  ["Cilincing", -6.1288, 106.9452],
  ["Pademangan", -6.1328, 106.8422],
  ["Kelapa Gading", -6.1552, 106.9022],
  ["Cengkareng", -6.1528, 106.7322],
  ["Grogol Petamburan", -6.1622, 106.7882],
  ["Kalideres", -6.1428, 106.7022],
  ["Kebon Jeruk", -6.1922, 106.7722],
  ["Kembangan", -6.1828, 106.7382],
  ["Palmerah", -6.2028, 106.7882],
  ["Taman Sari", -6.1454, 106.8182],
  ["Tambora", -6.1500, 106.8000],
  ["Cilandak", -6.2928, 106.7922],
  ["Jagakarsa", -6.3328, 106.8222],
  ["Kebayoran Baru", -6.2422, 106.7982],
  ["Kebayoran Lama", -6.2488, 106.7722],
  ["Mampang Prapatan", -6.2522, 106.8182],
  ["Pancoran", -6.2622, 106.8382],
  ["Pasar Minggu", -6.2828, 106.8438],
  ["Pesanggrahan", -6.2588, 106.7588],
  ["Setiabudi", -6.2228, 106.8282],
  ["Tebet", -6.2288, 106.8482],
  ["Cakung", -6.1828, 106.9482],
  ["Cipayung", -6.3128, 106.9022],
  ["Ciracas", -6.3228, 106.8782],
  ["Duren Sawit", -6.2228, 106.9282],
  ["Jatinegara", -6.2222, 106.8682],
  ["Kramat Jati", -6.2722, 106.8682],
  ["Makasar", -6.2622, 106.8782],
  ["Matraman", -6.2022, 106.8582],
  ["Pasar Rebo", -6.3122, 106.8522],
  ["Pulo Gadung", -6.1922, 106.8922],
  ["Kepulauan Seribu Utara", -5.5722, 106.5522],
  ["Kepulauan Seribu Selatan", -5.7722, 106.6522],
];

function getUrl() {
  const raw = (process.env.DATABASE_URL || "file:./prisma/dev.db").trim();
  if (raw.startsWith("file:")) {
    const f = raw.slice(5);
    const isAbs = f.startsWith("/") || /^[A-Za-z]:[\\/]/.test(f);
    const resolved = isAbs ? f : path.resolve(process.cwd(), f);
    return `file:${resolved.replace(/\\/g, "/")}`;
  }
  return raw;
}

async function main() {
  const client = createClient({
    url: getUrl(),
    authToken: process.env.TURSO_AUTH_TOKEN?.trim() || undefined,
  });

  try {
    for (const [name, lat, lng] of KECAMATAN_SEED) {
      await client.execute({
        sql: `INSERT INTO "MasterArea" ("name", "latitude", "longitude")
              VALUES (?, ?, ?)
              ON CONFLICT("name") DO UPDATE SET "latitude" = excluded."latitude", "longitude" = excluded."longitude"`,
        args: [name, lat, lng],
      });
    }

    const params = [
      ["asumsi_kapasitas_truk_ton", 6.0],
      ["asumsi_ritase_per_truk_per_hari", 1.0],
      ["asumsi_armada_tersedia_global", 1650.0],
      ["referensi_dlh_pjlp_total", 12881.0],
      ["referensi_dlh_timbulan_harian_ton", 8445.6],
      ["referensi_dlh_timbulan_tahunan_ton", 3083435.0],
    ];
    for (const [k, v] of params) {
      await client.execute({
        sql: `INSERT INTO "OperationalParam" ("param_key", "param_value")
              VALUES (?, ?)
              ON CONFLICT("param_key") DO UPDATE SET "param_value" = excluded."param_value"`,
        args: [k, v],
      });
    }

    await client.execute({
      sql: `DELETE FROM "FleetInventory" WHERE "truck_type" = ?`,
      args: ["Compactor Standar (ASUMSI - BELUM DIVALIDASI)"],
    });

    await client.execute({
      sql: `INSERT INTO "FleetInventory" ("truck_type", "total_units", "ready_units", "capacity_per_truck_ton")
            VALUES (?, ?, ?, ?)
            ON CONFLICT("truck_type") DO UPDATE SET
              "total_units" = excluded."total_units",
              "ready_units" = excluded."ready_units",
              "capacity_per_truck_ton" = excluded."capacity_per_truck_ton"`,
      args: ["Armada Campuran DLH DKI (Dump Truck, Compactor, Arm Roll)", 1650, 1650, 6.0],
    });

    console.log(`Seed selesai: ${KECAMATAN_SEED.length} kecamatan DKI Jakarta & basis referensi DLH DKI (8.445,6 T/hari, 1.650 truk, 12.881 PJLP) tersimpan.`);
  } finally {
    client.close();
  }
}

main().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});

