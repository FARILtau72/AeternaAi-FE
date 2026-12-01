import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { ensureDatabaseReady } from "@/app/lib/bootstrap-db";
import { KECAMATAN_MAP, classifyAreaRisk } from "@/app/lib/kecamatan-registry";
import { wasteService } from "@/app/lib/waste-api";

export const maxDuration = 60;

interface RequestPayload {
  locationName: string;
  visitor_count?: number;
  forecast_days?: number;
  start_date?: string;
  rainfall_mm?: number;
  event_scale?: number;
  jumlah_jiwa?: number;
  granularity?: "daily" | "hourly";
  model_type?: "chronos" | "gradient_boosting";
}

function resolveCoordinates(locationName: string) {
  const meta = KECAMATAN_MAP[locationName];
  if (meta) return { lat: meta.latitude, lng: meta.longitude };
  return { lat: -6.2088, lng: 106.8456 };
}

export async function POST(request: Request) {
  try {
    let body: RequestPayload;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { status: "error", message: "Payload JSON tidak valid." },
        { status: 400 }
      );
    }

    const {
      locationName,
      visitor_count,
      forecast_days,
      start_date,
      rainfall_mm,
      event_scale,
      jumlah_jiwa,
      granularity,
      model_type,
    } = body;

    if (!locationName || typeof locationName !== "string") {
      return NextResponse.json(
        { status: "error", message: "Field 'locationName' wajib diisi." },
        { status: 400 }
      );
    }

    const coordinates = resolveCoordinates(locationName);
    const predictionResponse = await wasteService.predict({
      locationName,
      visitor_count,
      forecast_days,
      start_date,
      rainfall_mm,
      event_scale,
      jumlah_jiwa,
      granularity,
      model_type: model_type ?? "gradient_boosting",
    });

    const prediction = predictionResponse.prediction;
    const riskStatus =
      prediction.risk_status || classifyAreaRisk(prediction.total_volume_ton, locationName);

    let dbSynced = false;
    let isAreaRegistered = false;
    let databaseLog: Record<string, unknown> | null = null;

    try {
      const dbReady = await ensureDatabaseReady();
      if (dbReady) {
        let masterArea = await prisma.masterArea.findUnique({
          where: { name: locationName },
        });
        isAreaRegistered = masterArea !== null;

        if (!masterArea) {
          masterArea = await prisma.masterArea.create({
            data: {
              name: locationName,
              latitude: coordinates.lat,
              longitude: coordinates.lng,
            },
          });
        }

        const today = new Date();
        today.setUTCHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);

        const existingLog = await prisma.predictionLog.findFirst({
          where: {
            areaId: masterArea.id,
            prediction_date: { gte: today, lt: tomorrow },
          },
        });

        const savedLog = existingLog
          ? await prisma.predictionLog.update({
              where: { id: existingLog.id },
              data: {
                volume_ton: prediction.total_volume_ton,
                confidence_score: prediction.confidence_score ?? 0.9,
                risk_status: riskStatus,
              },
            })
          : await prisma.predictionLog.create({
              data: {
                areaId: masterArea.id,
                prediction_date: new Date(),
                volume_ton: prediction.total_volume_ton,
                confidence_score: prediction.confidence_score ?? 0.9,
                risk_status: riskStatus,
              },
            });

        dbSynced = true;
        databaseLog = {
          id: savedLog.id,
          areaId: savedLog.areaId,
          prediction_date: savedLog.prediction_date.toISOString(),
          volume_ton: savedLog.volume_ton,
          confidence_score: savedLog.confidence_score,
          risk_status: savedLog.risk_status,
          created_at: savedLog.createdAt.toISOString(),
        };
      }
    } catch (dbErr) {
      console.warn("[POST /api/waste] Gagal mencatat ke Prisma, hasil prediksi tetap dikembalikan:", dbErr);
    }

    const allDailyResults =
      predictionResponse.all_results && predictionResponse.all_results.length > 0
        ? predictionResponse.all_results
        : [
            {
              total_volume_ton: prediction.total_volume_ton,
              organic_waste_ton: prediction.organic_waste_ton,
              plastic_waste_ton: prediction.plastic_waste_ton,
              paper_waste_ton: prediction.paper_waste_ton,
              glass_waste_ton: prediction.glass_waste_ton,
              metal_waste_ton: prediction.metal_waste_ton,
              textile_waste_ton: prediction.textile_waste_ton,
              other_waste_ton: prediction.other_waste_ton,
              recommended_trucks: prediction.recommended_trucks,
              risk_status: riskStatus,
              event_info: prediction.event_info,
              location: locationName,
            },
          ];

    return NextResponse.json(
      {
        status: "success",
        message: predictionResponse.message || "Prediksi selesai (data simulasi).",
        confidence_score: prediction.confidence_score,
        generated_at: new Date().toISOString(),
        db_synced: dbSynced,
        data: {
          location: locationName,
          is_area_registered: isAreaRegistered,
          coordinates,
          prediction_results: allDailyResults,
          logistics_plan: predictionResponse.logistics,
          database_log: databaseLog,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("[POST /api/waste] Error:", error);
    return NextResponse.json(
      {
        status: "error",
        message: error instanceof Error ? error.message : "Terjadi kesalahan saat memanggil layanan AI.",
      },
      { status: 502 }
    );
  }
}
