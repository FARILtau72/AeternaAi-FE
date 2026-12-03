import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { ensureDatabaseReady, getLastDbError } from "@/app/lib/bootstrap-db";
import { resolveBackendConfig } from "@/app/lib/env";
import { wasteService } from "@/app/lib/waste-api";

export async function GET() {
  let dbConnected = false;
  let areaCount = 0;
  let dbError: string | null = null;

  try {
    const ready = await ensureDatabaseReady();
    if (ready) {
      areaCount = await prisma.masterArea.count();
      dbConnected = true;
    } else {
      dbError = getLastDbError() || "Database SQLite/libSQL gagal diinisialisasi.";
    }
  } catch (err) {
    dbConnected = false;
    dbError = err instanceof Error ? err.message : String(err);
  }

  const backendConfig = resolveBackendConfig();
  const backendHealth = await wasteService.getHealth();
  const backendReachable = Boolean(backendHealth.success);

  return NextResponse.json({
    status: backendReachable && dbConnected ? "ok" : "degraded",
    frontend: "aeterna-ai-nextjs",
    db_connected: dbConnected,
    db_error: dbError,
    master_areas_count: areaCount,
    backend_reachable: backendReachable,
    backend_health: backendHealth.data ?? null,
    backend_error: backendHealth.error ?? null,
    api_url_source: backendConfig.source,
    api_target_host: backendConfig.targetHost,
    catatan_data: "Angka agregat dari data publik DLH DKI Jakarta (Rekap Wilayah 2021/2022, Statistik Kepegawaian Des 2025, paparan Pansus DPRD Okt 2026); DLH tidak memberikan dataset internal, deret harian 44 kecamatan berupa simulasi mandiri.",
  });
}

