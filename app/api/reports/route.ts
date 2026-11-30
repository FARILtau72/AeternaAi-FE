import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { ensureDatabaseReady } from "@/app/lib/bootstrap-db";

export async function GET() {
  try {
    const dbReady = await ensureDatabaseReady();
    if (!dbReady) {
      return NextResponse.json({ status: "success", data: [] });
    }

    const logs = await prisma.predictionLog.findMany({
      include: { area: true },
      orderBy: { prediction_date: "desc" },
    });

    return NextResponse.json({
      status: "success",
      data: logs,
    });
  } catch (error) {
    console.error("[GET /api/reports] Error:", error);
    return NextResponse.json(
      { status: "error", message: "Gagal mengambil riwayat laporan" },
      { status: 500 }
    );
  }
}
