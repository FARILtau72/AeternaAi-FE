import { createClient } from "@libsql/client";
import { prisma, resolveLibSqlConfig } from "./prisma";
import { JAKARTA_KECAMATAN_LIST } from "./kecamatan-registry";

const globalBootstrap = globalThis as unknown as {
  dbInitPromise: Promise<boolean> | undefined;
  lastDbError: string | null | undefined;
};

const DDL_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS "MasterArea" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "latitude" REAL NOT NULL DEFAULT 0,
    "longitude" REAL NOT NULL DEFAULT 0
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "MasterArea_name_key" ON "MasterArea"("name")`,
  `CREATE TABLE IF NOT EXISTS "PredictionLog" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "areaId" INTEGER NOT NULL,
    "prediction_date" DATETIME NOT NULL,
    "volume_ton" REAL NOT NULL,
    "confidence_score" REAL NOT NULL,
    "risk_status" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "PredictionLog_areaId_fkey" FOREIGN KEY ("areaId") REFERENCES "MasterArea" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
  )`,
  `CREATE INDEX IF NOT EXISTS "PredictionLog_areaId_fkey" ON "PredictionLog"("areaId")`,
  `CREATE TABLE IF NOT EXISTS "TpaFacility" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "max_capacity_ton" REAL NOT NULL,
    "current_load_ton" REAL NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS "CrowdPermit" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "areaId" INTEGER NOT NULL,
    "event_name" TEXT NOT NULL,
    "event_date" DATETIME NOT NULL,
    "estimated_crowd" INTEGER NOT NULL,
    "status" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "CrowdPermit_areaId_fkey" FOREIGN KEY ("areaId") REFERENCES "MasterArea" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
  )`,
  `CREATE INDEX IF NOT EXISTS "CrowdPermit_areaId_fkey" ON "CrowdPermit"("areaId")`,
  `CREATE TABLE IF NOT EXISTS "FleetInventory" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "truck_type" TEXT NOT NULL,
    "total_units" INTEGER NOT NULL,
    "ready_units" INTEGER NOT NULL,
    "capacity_per_truck_ton" REAL NOT NULL
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "FleetInventory_truck_type_key" ON "FleetInventory"("truck_type")`,
  `CREATE TABLE IF NOT EXISTS "OperationalParam" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "param_key" TEXT NOT NULL,
    "param_value" REAL NOT NULL
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "OperationalParam_param_key_key" ON "OperationalParam"("param_key")`,
];

async function runBootstrap(): Promise<boolean> {
  try {
    const cfg = resolveLibSqlConfig();
    const client = createClient(cfg);
    try {
      for (const stmt of DDL_STATEMENTS) {
        await client.execute(stmt);
      }
    } finally {
      client.close();
    }

    const existingCount = await prisma.masterArea.count();
    if (existingCount === 0) {
      for (const kec of JAKARTA_KECAMATAN_LIST) {
        await prisma.masterArea.upsert({
          where: { name: kec.name },
          update: { latitude: kec.latitude, longitude: kec.longitude },
          create: { name: kec.name, latitude: kec.latitude, longitude: kec.longitude },
        });
      }
    }

    // Seed parameter operasional awal berbasis referensi DLH DKI Jakarta (editable operator)
    const paramCount = await prisma.operationalParam.count();
    if (paramCount === 0) {
      const defaults = [
        { param_key: "asumsi_kapasitas_truk_ton", param_value: 6.0 },
        { param_key: "asumsi_ritase_per_truk_per_hari", param_value: 1.0 },
        { param_key: "asumsi_armada_tersedia_global", param_value: 1650.0 },
        { param_key: "referensi_dlh_pjlp_total", param_value: 12881.0 },
        { param_key: "referensi_dlh_timbulan_harian_ton", param_value: 8445.6 },
        { param_key: "referensi_dlh_timbulan_tahunan_ton", param_value: 3083435.0 },
      ];
      for (const p of defaults) {
        await prisma.operationalParam.upsert({
          where: { param_key: p.param_key },
          update: {},
          create: p,
        });
      }
    }

    const fleetCount = await prisma.fleetInventory.count();
    if (fleetCount === 0) {
      await prisma.fleetInventory.upsert({
        where: { truck_type: "Armada Campuran DLH DKI (Dump Truck, Compactor, Arm Roll)" },
        update: {},
        create: {
          truck_type: "Armada Campuran DLH DKI (Dump Truck, Compactor, Arm Roll)",
          total_units: 1650,
          ready_units: 1650,
          capacity_per_truck_ton: 6.0,
        },
      });
    }

    globalBootstrap.lastDbError = null;
    return true;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    globalBootstrap.lastDbError = msg;
    console.warn("[bootstrap-db] Gagal menginisialisasi Prisma SQLite/libSQL:", msg);
    return false;
  }
}

export function getLastDbError(): string | null {
  return globalBootstrap.lastDbError ?? null;
}

export async function ensureDatabaseReady(): Promise<boolean> {
  if (!globalBootstrap.dbInitPromise) {
    globalBootstrap.dbInitPromise = runBootstrap().then((ok) => {
      if (!ok) globalBootstrap.dbInitPromise = undefined;
      return ok;
    });
  }
  return globalBootstrap.dbInitPromise;
}

