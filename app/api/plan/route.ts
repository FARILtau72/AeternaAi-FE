import { NextResponse } from "next/server";
import { wasteService, type OperationalPlanRequestPayload } from "@/app/lib/waste-api";

export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    let body: OperationalPlanRequestPayload;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { status: "error", message: "Payload JSON tidak valid." },
        { status: 400 }
      );
    }

    const plan = await wasteService.planOperations(body);
    return NextResponse.json(plan, { status: 200 });
  } catch (error) {
    console.error("[POST /api/plan] Error:", error);
    return NextResponse.json(
      {
        status: "error",
        message:
          error instanceof Error
            ? error.message
            : "Gagal menghubungi layanan perencanaan backend.",
      },
      { status: 502 }
    );
  }
}

