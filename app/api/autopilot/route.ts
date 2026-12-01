import { NextResponse } from "next/server";
import { wasteService } from "@/app/lib/waste-api";

export const maxDuration = 60;

export async function GET() {
  try {
    const data = await wasteService.getAutopilot();
    return NextResponse.json(data);
  } catch (error) {
    console.error("[GET /api/autopilot] Error:", error);
    return NextResponse.json(
      {
        status: "error",
        message:
          error instanceof Error
            ? error.message
            : "Gagal terhubung ke layanan Autopilot backend.",
      },
      { status: 502 }
    );
  }
}
