import { NextResponse } from "next/server";
import { wasteService } from "@/app/lib/waste-api";

export async function GET() {
  const result = await wasteService.getAssumptions();
  if (result.success && result.data) {
    return NextResponse.json(result.data);
  }

  return NextResponse.json(
    {
      _status_umum: "REFERENSI DLH DKI JAKARTA + ASUMSI OPERASIONAL EDITABLE",
      armada: {
        kapasitas_truk_ton: 6.0,
        ritase_per_truk_per_hari: 1.0,
        armada_tersedia_global_default: 1650,
        armada_tersedia_min: 1600,
        armada_tersedia_maks: 1700,
        armada_tersedia_rentang: "1.600 - 1.700 unit",
        komposisi_armada: "Gabungan ukuran besar, sedang, dan kecil; jenis dump truck, compactor, dan arm roll",
      },
      sdm_pjlp: {
        total_pjlp: 12881,
        persentase_pjlp_terhadap_sdm_dlh: 95.85,
        estimasi_total_sdm_dlh: 13439,
        rasio_kru_per_truk_angkut: 3,
      },
      distribusi_wilayah_dlh: {
        total_tahunan_ton: 3083435,
        total_harian_ton: 8445.6,
        jumlah_kecamatan: 44,
      },
      fallback_offline: true,
      error: result.error,
    },
    { status: 200 }
  );
}

