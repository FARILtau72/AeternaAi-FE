import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { ensureDatabaseReady } from "@/app/lib/bootstrap-db";
import { ALLOWED_KECAMATAN_NAMES, JAKARTA_KECAMATAN_LIST } from "@/app/lib/kecamatan-registry";

export async function GET() {
  try {
    const dbReady = await ensureDatabaseReady();
    if (dbReady) {
      const areas = await prisma.masterArea.findMany({
        orderBy: { name: "asc" },
        select: { id: true, name: true },
      });

      const validAreas = areas.filter((a) => ALLOWED_KECAMATAN_NAMES.has(a.name));
      if (validAreas.length > 0) {
        return NextResponse.json({
          status: "success",
          source: "prisma",
          data: validAreas,
        });
      }
    }
  } catch (error) {
    console.warn("[GET /api/areas] Fallback ke registri 44 kecamatan:", error);
  }

  return NextResponse.json({
    status: "success",
    source: "fallback_registry",
    data: JAKARTA_KECAMATAN_LIST.slice()
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((k, idx) => ({ id: idx + 1, name: k.name })),
  });
}
