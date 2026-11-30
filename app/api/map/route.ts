import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { ensureDatabaseReady } from "@/app/lib/bootstrap-db";
import {
  ALLOWED_KECAMATAN_NAMES,
  JAKARTA_KECAMATAN_LIST,
  KECAMATAN_MAP,
  classifyAreaRisk,
} from "@/app/lib/kecamatan-registry";

export async function GET() {
  try {
    const dbReady = await ensureDatabaseReady();
    if (dbReady) {
      const areas = await prisma.masterArea.findMany({
        include: {
          predictionLogs: {
            orderBy: { prediction_date: "desc" },
          },
        },
      });

      const validAreas = areas.filter((a) => ALLOWED_KECAMATAN_NAMES.has(a.name));
      if (validAreas.length > 0) {
        const markers = validAreas.map((area) => {
          const meta = KECAMATAN_MAP[area.name];
          const logs = area.predictionLogs;
          const latestLog = logs[0] || null;
          const totalLogs = logs.length;
          const avgVolume =
            totalLogs > 0
              ? logs.reduce((sum, l) => sum + l.volume_ton, 0) / totalLogs
              : meta?.normalAvg ?? 0;
          const avgConfidence =
            totalLogs > 0
              ? logs.reduce((sum, l) => sum + l.confidence_score, 0) / totalLogs
              : 0.9;

          const volumeTon = latestLog ? latestLog.volume_ton : meta?.normalAvg ?? 0;
          const riskStatus = latestLog
            ? classifyAreaRisk(volumeTon, area.name)
            : "LOW";

          return {
            id: area.id,
            name: area.name,
            city: meta?.city ?? "DKI Jakarta",
            zone: meta?.zone ?? "-",
            normalAvg: meta?.normalAvg ?? 0,
            latitude: area.latitude,
            longitude: area.longitude,
            riskStatus,
            volumeTon,
            confidenceScore: latestLog?.confidence_score ?? 0.9,
            avgVolume: Number(avgVolume.toFixed(1)),
            avgConfidence: Number(avgConfidence.toFixed(2)),
            totalPredictions: totalLogs,
            predictionDate: latestLog?.prediction_date ?? null,
          };
        });

        const totalAreas = markers.length;
        const highRisk = markers.filter((m) => m.riskStatus === "HIGH").length;
        const mediumRisk = markers.filter((m) => m.riskStatus === "MEDIUM").length;
        const totalVolume = markers.reduce((sum, m) => sum + m.volumeTon, 0);

        return NextResponse.json({
          status: "success",
          source: "prisma",
          data: {
            markers,
            summary: {
              totalAreas,
              highRisk,
              mediumRisk,
              totalVolume: Number(totalVolume.toFixed(1)),
            },
          },
        });
      }
    }
  } catch (error) {
    console.warn("[GET /api/map] Fallback ke registri 44 kecamatan:", error);
  }

  const fallbackMarkers = JAKARTA_KECAMATAN_LIST.map((k, idx) => ({
    id: idx + 1,
    name: k.name,
    city: k.city,
    zone: k.zone,
    normalAvg: k.normalAvg,
    latitude: k.latitude,
    longitude: k.longitude,
    riskStatus: "LOW",
    volumeTon: k.normalAvg,
    confidenceScore: 0.9,
    avgVolume: k.normalAvg,
    avgConfidence: 0.9,
    totalPredictions: 0,
    predictionDate: null,
  }));

  return NextResponse.json({
    status: "success",
    source: "fallback_registry",
    data: {
      markers: fallbackMarkers,
      summary: {
        totalAreas: fallbackMarkers.length,
        highRisk: 0,
        mediumRisk: 0,
        totalVolume: Number(fallbackMarkers.reduce((s, m) => s + m.volumeTon, 0).toFixed(1)),
      },
    },
  });
}
