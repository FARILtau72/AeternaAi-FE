import { NextResponse } from "next/server";
import { wasteService, type OperationalPlanRequestPayload } from "@/app/lib/waste-api";

export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const body: OperationalPlanRequestPayload = await request.json();
    const { csv, filename } = await wasteService.exportPlanCsv(body);

    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename=${filename}`,
      },
    });
  } catch (error) {
    console.error("[POST /api/plan/csv] Error:", error);
    return NextResponse.json(
      {
        status: "error",
        message: error instanceof Error ? error.message : "Gagal mengekspor CSV.",
      },
      { status: 502 }
    );
  }
}

