import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { ensureDatabaseReady } from "@/app/lib/bootstrap-db";
import { wasteService } from "@/app/lib/waste-api";

export async function GET() {
  let dbConnected = false;
  let areaCount = 0;

  try {
    const ready = await ensureDatabaseReady();
    if (ready) {
      areaCount = await prisma.masterArea.count();
      dbConnected = true;
    }
  } catch {
    dbConnected = false;
  }

  const backendHealth = await wasteService.getHealth();
  const backendReachable = Boolean(backendHealth.success);

  return NextResponse.json({
    status: backendReachable && dbConnected ? "ok" : "degraded",
    frontend: "aeterna-ai-nextjs",
    db_connected: dbConnected,
    master_areas_count: areaCount,
    backend_reachable: backendReachable,
    backend_health: backendHealth.data ?? null,
    backend_error: backendHealth.error ?? null,
    catatan_data: "Data simulasi terkalibrasi, bukan data operasional DLH.",
  });
}

