import { NextResponse } from "next/server";
import { wasteService } from "@/app/lib/waste-api";

export async function GET() {
  const result = await wasteService.getAssumptions();
  if (result.success && result.data) {
    return NextResponse.json(result.data);
  }

  return NextResponse.json(
    {
      _status_umum: "ASUMSI - BELUM DIVALIDASI",
      armada: {
        kapasitas_truk_ton: 8.0,
        ritase_per_truk_per_hari: 2.0,
        armada_tersedia_global_default: 640,
      },
      fallback_offline: true,
      error: result.error,
    },
    { status: 200 }
  );
}

