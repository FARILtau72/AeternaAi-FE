"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { toast } from "sonner";
import {
  AlertTriangle,
  CheckCircle2,
  CloudOff,
  CloudSun,
  Clock,
  Filter,
  Info,
  Loader2,
  MessageSquare,
  RotateCcw,
  ShieldAlert,
  SlidersHorizontal,
  Truck,
} from "lucide-react";
import { downloadOperationalPlanCsv, fetchOperationalPlan } from "@/services/wasteService";
import type {
  CapacityWarningItem,
  EventSensitivityItem,
  EventSensitivityScenario,
  OperationalPlanResponse,
  PlanRowItem,
} from "@/app/lib/types";
import PlanControlsCard, { type PlanFormState } from "./PlanControlsCard";
import OperationalAnalyticsCharts from "./OperationalAnalyticsCharts";

function getTodayJakartaIso(): string {
  const now = new Date();
  const wib = new Date(now.getTime() + 7 * 60 * 60 * 1000);
  return wib.toISOString().slice(0, 10);
}

function buildRequestPayload(form: PlanFormState) {
  const rainTrimmed = String(form.curah_hujan_mm || "").trim();
  const custTrimmed = String(form.kehadiran_kustom || "").trim();
  return {
    kecamatan: form.kecamatan,
    tanggal_mulai: form.tanggal_mulai || getTodayJakartaIso(),
    horizon_hari: form.horizon_hari,
    curah_hujan_mm: rainTrimmed === "" ? null : Number(rainTrimmed),
    skenario: form.skenario,
    event: {
      kelas_event: form.kelas_event,
      kehadiran_kustom: custTrimmed === "" ? null : Number(custTrimmed),
      lokasi_event: form.kecamatan === "all" ? null : form.kecamatan,
      tanggal_event: form.tanggal_mulai || null,
      nama_event: form.nama_event.trim() || null,
      sertakan_kalender_2026: form.sertakan_kalender_2026,
    },
    parameter_armada: {
      kapasitas_truk_ton: form.kapasitas_truk_ton,
      ritase_per_truk_per_hari: form.ritase_per_truk_per_hari,
      armada_tersedia_global: form.armada_tersedia_global,
    },
  };
}

const INITIAL_FORM = (
  preset: "hari_kerja_biasa" | "hujan_lebat" | "libur_nataru" = "hari_kerja_biasa",
  kecamatanTarget = "all"
): PlanFormState => {
  const today = getTodayJakartaIso();
  if (preset === "hujan_lebat") {
    return {
      skenario: "hujan_lebat",
      kecamatan: kecamatanTarget,
      tanggal_mulai: today,
      horizon_hari: 7,
      curah_hujan_mm: "45",
      kelas_event: "tidak_ada",
      kehadiran_kustom: "",
      nama_event: "",
      sertakan_kalender_2026: true,
      kapasitas_truk_ton: 6,
      ritase_per_truk_per_hari: 1,
      armada_tersedia_global: 1650,
    };
  }
  if (preset === "libur_nataru") {
    return {
      skenario: "libur_nataru",
      kecamatan: kecamatanTarget,
      tanggal_mulai: "2026-12-24",
      horizon_hari: 9,
      curah_hujan_mm: "",
      kelas_event: "besar",
      kehadiran_kustom: "",
      nama_event: "Perayaan Natal & Tahun Baru Jakarta",
      sertakan_kalender_2026: true,
      kapasitas_truk_ton: 6,
      ritase_per_truk_per_hari: 1,
      armada_tersedia_global: 1650,
    };
  }
  return {
    skenario: "hari_kerja_biasa",
    kecamatan: kecamatanTarget,
    tanggal_mulai: today,
    horizon_hari: 7,
    curah_hujan_mm: "",
    kelas_event: "tidak_ada",
    kehadiran_kustom: "",
    nama_event: "",
    sertakan_kalender_2026: true,
    kapasitas_truk_ton: 6,
    ritase_per_truk_per_hari: 1,
    armada_tersedia_global: 1650,
  };
};

export default function RencanaOperasionalPanel({
  selectedLocation,
  initialScenario = "hari_kerja_biasa",
  initialKecamatan = "all",
}: {
  selectedLocation?: string;
  initialScenario?: "hari_kerja_biasa" | "hujan_lebat" | "libur_nataru";
  initialKecamatan?: string;
}) {
  const [form, setForm] = useState<PlanFormState>(() => INITIAL_FORM(initialScenario, initialKecamatan));
  const [planData, setPlanData] = useState<OperationalPlanResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [riskFilter, setRiskFilter] = useState<string>("SEMUA");
  const [cityFilter, setCityFilter] = useState<string>("SEMUA");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [actionTab, setActionTab] = useState<"defisit" | "h1">("defisit");
  const [showFormulaDetail, setShowFormulaDetail] = useState<boolean>(false);

  const executePlan = useCallback(async (targetForm: PlanFormState) => {
    setIsLoading(true);
    setError(null);
    try {
      const payload = buildRequestPayload(targetForm);
      const data = await fetchOperationalPlan(payload);
      setPlanData(data);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Gagal memuat rencana operasional.";
      setError(msg);
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const payload = buildRequestPayload(INITIAL_FORM(initialScenario, initialKecamatan));
    fetchOperationalPlan(payload)
      .then((data) => {
        if (active) {
          setPlanData(data);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Gagal memuat rencana operasional.");
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [initialScenario, initialKecamatan]);

  const handleApplyScenario = (preset: "hari_kerja_biasa" | "hujan_lebat" | "libur_nataru") => {
    const today = getTodayJakartaIso();
    let nextForm: PlanFormState;

    if (preset === "hujan_lebat") {
      nextForm = {
        ...form,
        skenario: "hujan_lebat",
        tanggal_mulai: today,
        horizon_hari: 7,
        curah_hujan_mm: "45",
        kelas_event: "tidak_ada",
        kehadiran_kustom: "",
        nama_event: "",
      };
    } else if (preset === "libur_nataru") {
      nextForm = {
        ...form,
        skenario: "libur_nataru",
        tanggal_mulai: "2026-12-24",
        horizon_hari: 9,
        curah_hujan_mm: "",
        kelas_event: "besar",
        kehadiran_kustom: "",
        nama_event: "Perayaan Natal & Tahun Baru Jakarta",
        sertakan_kalender_2026: true,
      };
    } else {
      nextForm = {
        ...form,
        skenario: "hari_kerja_biasa",
        tanggal_mulai: today,
        horizon_hari: 7,
        curah_hujan_mm: "",
        kelas_event: "tidak_ada",
        kehadiran_kustom: "",
        nama_event: "",
      };
    }

    setForm(nextForm);
    setRiskFilter("SEMUA");
    setCityFilter("SEMUA");
    void executePlan(nextForm);
  };

  // Fitur Tambahan: Simulasi Cepat Mitigasi Defisit (What-If 1-Klik)
  const applyQuickWhatIf = (patch: Partial<PlanFormState>, label: string) => {
    const nextForm: PlanFormState = { ...form, ...patch, skenario: "kustom" };
    setForm(nextForm);
    toast.info(`Menjalankan simulasi: ${label}`);
    void executePlan(nextForm);
  };

  const handleExportCsv = async () => {
    setIsExporting(true);
    try {
      await downloadOperationalPlanCsv(buildRequestPayload(form));
      toast.success("File CSV rencana operasional berhasil diunduh.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Gagal mengunduh CSV.");
    } finally {
      setIsExporting(false);
    }
  };

  const handleCopyWhatsapp = async () => {
    if (!planData?.ringkasan_whatsapp) return;
    try {
      await navigator.clipboard.writeText(planData.ringkasan_whatsapp);
      toast.success("Ringkasan WhatsApp disalin ke clipboard.");
    } catch {
      toast.error("Tidak dapat menyalin otomatis. Salin teks dari kotak pratinjau di bawah.");
    }
  };

  const filteredRows = useMemo(() => {
    const rows: PlanRowItem[] = planData?.rencana_harian || [];
    return rows.filter((row) => {
      if (riskFilter !== "SEMUA" && row.level_risiko !== riskFilter) return false;
      if (cityFilter !== "SEMUA" && row.kota !== cityFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${row.kecamatan} ${row.kota} ${row.zona} ${row.tanggal}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [planData, riskFilter, cityFilter, searchQuery]);

  const earlyPickupRows = useMemo(() => {
    return (planData?.rencana_harian || []).filter((r) => r.perlu_angkut_awal);
  }, [planData]);

  const whiteBoxStats = useMemo(() => {
    const rows: PlanRowItem[] = planData?.rencana_harian || [];
    let p90Count = 0;
    let p50Count = 0;
    let trucks10 = 0;
    let trucks15 = 0;
    let trucks20 = 0;
    const capTon = Math.max(0.5, Number(form.kapasitas_truk_ton) || 6);

    for (const r of rows) {
      const isP90 = String(r.basis_perhitungan_truk || "").toUpperCase().includes("P90");
      if (isP90) p90Count += 1;
      else p50Count += 1;
      const basisVol = isP90 ? Number(r.prediksi_p90_ton || 0) : Number(r.prediksi_p50_ton || 0);
      trucks10 += Math.max(1, Math.ceil(basisVol / (capTon * 1.0)));
      trucks15 += Math.max(1, Math.ceil(basisVol / (capTon * 1.5)));
      trucks20 += Math.max(1, Math.ceil(basisVol / (capTon * 2.0)));
    }
    return { totalRows: rows.length, p90Count, p50Count, trucks10, trucks15, trucks20 };
  }, [planData, form.kapasitas_truk_ton]);

  const handleFocusKecamatanInTable = (kecName: string) => {
    setSearchQuery(kecName);
    setRiskFilter("SEMUA");
    setCityFilter("SEMUA");
    const el = document.getElementById("tabel-jadwal-operasional");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const weatherStatus = planData?.status_cuaca;
  const ringkasan = planData?.ringkasan;
  const warnings: CapacityWarningItem[] = planData?.peringatan_kapasitas || [];
  const sensitivityList: EventSensitivityItem[] = planData?.analisis_sensitivitas_event || [];
  const dailyEffectiveTonPerTruck = form.kapasitas_truk_ton * form.ritase_per_truk_per_hari;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <PlanControlsCard
        form={form}
        setForm={setForm}
        onApplyScenario={handleApplyScenario}
        onSubmit={() => void executePlan(form)}
        onExportCsv={() => void handleExportCsv()}
        onCopyWhatsapp={() => void handleCopyWhatsapp()}
        isLoading={isLoading}
        isExporting={isExporting}
        hasPlan={Boolean(planData?.ringkasan_whatsapp)}
      />

      {error && (
        <div
          role="alert"
          style={{
            background: "var(--banner-danger-bg)",
            border: "1px solid var(--banner-danger-border)",
            borderRadius: "var(--radius-md)",
            padding: "12px 16px",
            color: "var(--banner-danger-text)",
            fontSize: 13,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 10,
          }}
        >
          <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
            <AlertTriangle size={16} />
            {error}
          </span>
          <button type="button" className="btn btn-sm" onClick={() => void executePlan(form)}>
            Coba Hitung Ulang
          </button>
        </div>
      )}

      {isLoading && !planData && (
        <div className="card" style={{ padding: "40px 20px", textAlign: "center", color: "var(--text-secondary)" }}>
          <Loader2 size={24} className="animate-spin" style={{ margin: "0 auto 10px", color: "var(--accent-green)" }} />
          <div style={{ fontSize: 14, fontWeight: 600, color: "var(--text-heading)" }}>
            Menghitung Rencana Armada 44 Kecamatan...
          </div>
          <p style={{ fontSize: 12.5, color: "var(--text-muted)", margin: "4px 0 0" }}>
            Mengambil prakiraan cuaca Open-Meteo dan menghitung kuantil ketidakpastian P10/P50/P90.
          </p>
        </div>
      )}

      {planData && (
        <>
          {/* Banner Status Cuaca */}
          {weatherStatus && (() => {
            const isWeatherFallback = Boolean(weatherStatus.is_fallback ?? weatherStatus.fallback_aktif);
            const weatherDesc = weatherStatus.label || weatherStatus.keterangan || weatherStatus.sumber;
            return (
              <div
                role="status"
                style={{
                  background: isWeatherFallback ? "var(--banner-warn-bg)" : "var(--banner-info-bg)",
                  border: `1px solid ${isWeatherFallback ? "var(--banner-warn-border)" : "var(--banner-info-border)"}`,
                  borderRadius: "var(--radius-md)",
                  padding: "10px 14px",
                  display: "flex",
                  flexWrap: "wrap",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 8,
                  fontSize: 12.5,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    color: isWeatherFallback ? "var(--banner-warn-title)" : "var(--banner-info-text)",
                  }}
                >
                  {isWeatherFallback ? <CloudOff size={16} /> : <CloudSun size={16} />}
                  <span>
                    <strong>Status Cuaca:</strong> {weatherDesc}
                  </span>
                </div>
                {isWeatherFallback && <span className="badge badge-warning">Mode Fallback Aktif</span>}
              </div>
            );
          })()}

          {/* 4 Kartu KPI Simetris */}
          {ringkasan && (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch">
              <div className="stat-card">
                <span className="stat-label">Estimasi Volume ({ringkasan.horizon_hari} Hari)</span>
                <div className="stat-value">
                  {Number(ringkasan.total_prediksi_p50_ton || 0).toLocaleString("id-ID", { maximumFractionDigits: 1 })}
                  <span className="unit">Ton (P50)</span>
                </div>
                <span className="stat-trend tabular-nums">
                  Batas atas P90: {Number(ringkasan.total_prediksi_p90_ton || 0).toLocaleString("id-ID", { maximumFractionDigits: 1 })} Ton
                </span>
              </div>

              <div className="stat-card">
                <span className="stat-label">Kebutuhan vs Armada (Truk-Hari)</span>
                <div className="stat-value">
                  {ringkasan.total_truk_hari_dibutuhkan.toLocaleString("id-ID")}
                  <span className="fraction"> / {ringkasan.total_truk_hari_tersedia.toLocaleString("id-ID")}</span>
                </div>
                <span className={`stat-trend tabular-nums ${ringkasan.selisih_truk_hari_total >= 0 ? "positive" : "negative"}`}>
                  {ringkasan.selisih_truk_hari_total >= 0
                    ? `Surplus +${ringkasan.selisih_truk_hari_total.toLocaleString("id-ID")} truk-hari`
                    : `Defisit ${Math.abs(ringkasan.selisih_truk_hari_total).toLocaleString("id-ID")} truk-hari`}
                </span>
              </div>

              <div className="stat-card">
                <span className="stat-label">Peringatan Kapasitas &amp; Risiko</span>
                <div className="stat-value" style={{ color: warnings.length > 0 ? "var(--accent-coral)" : "var(--accent-green)" }}>
                  {warnings.length}
                  <span className="unit">Peringatan</span>
                </div>
                <span className="stat-trend tabular-nums">
                  {ringkasan.baris_kritis} Kritis · {ringkasan.baris_waspada} Waspada
                </span>
              </div>

              <div className="stat-card">
                <span className="stat-label">Angkut Awal (H-1) &amp; SDM PJLP</span>
                <div className="stat-value" style={{ color: "var(--accent-blue)" }}>
                  {ringkasan.baris_saran_angkut_awal}
                  <span className="unit">Titik H-1</span>
                </div>
                <span className="stat-trend tabular-nums">
                  Puncak: {ringkasan.puncak_kebutuhan_truk_harian.toLocaleString("id-ID")} truk/hr ·{" "}
                  {Number(ringkasan.total_pjlp_teralokasi ?? 12881).toLocaleString("id-ID")} PJLP
                </span>
              </div>
            </div>
          )}

          {/* FITUR BARU 1: Simulator Cepat What-If Mitigasi Defisit (1-Klik Real-Time) */}
          <section
            aria-label="Simulasi cepat mitigasi defisit armada"
            className="card"
            style={{ padding: "14px 18px" }}
          >
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 12,
              }}
            >
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13.5, fontWeight: 700, color: "var(--text-heading)" }}>
                  <SlidersHorizontal size={15} style={{ color: "var(--accent-green)" }} />
                  Simulator Cepat Mitigasi Defisit &amp; Transparansi Rumus (What-If Real-Time)
                </div>
                <p className="tabular-nums" style={{ fontSize: 12, color: "var(--text-secondary)", margin: "3px 0 0" }}>
                  Kapasitas aktif: <strong>{form.kapasitas_truk_ton} T × {form.ritase_per_truk_per_hari} rit = {dailyEffectiveTonPerTruck.toFixed(1)} T/truk/hr</strong>{" "}
                  (baseline konservatif antrean padat, bebas diubah) · Armada: <strong>{form.armada_tersedia_global.toLocaleString("id-ID")} unit</strong>.
                </p>
              </div>

              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                <button
                  type="button"
                  className={`btn btn-sm ${showFormulaDetail ? "btn-primary" : ""}`}
                  aria-expanded={showFormulaDetail}
                  onClick={() => setShowFormulaDetail((prev) => !prev)}
                >
                  <Info size={13} /> {showFormulaDetail ? "Tutup Rumus P90" : "Lihat Rumus P50/P90"}
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${form.ritase_per_truk_per_hari === 1.5 ? "btn-primary" : ""}`}
                  disabled={isLoading}
                  onClick={() => applyQuickWhatIf({ ritase_per_truk_per_hari: 1.5 }, "Ritase 1,5x/hari")}
                >
                  <Truck size={13} /> Uji 1,5 Rit/Hari
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${form.ritase_per_truk_per_hari === 2 ? "btn-primary" : ""}`}
                  disabled={isLoading}
                  onClick={() => applyQuickWhatIf({ ritase_per_truk_per_hari: 2 }, "Ritase 2,0x/hari")}
                >
                  <Truck size={13} /> Uji 2,0 Rit/Hari
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${form.armada_tersedia_global === 1700 ? "btn-primary" : ""}`}
                  disabled={isLoading}
                  onClick={() => applyQuickWhatIf({ armada_tersedia_global: 1700 }, "Armada Maks DLH 1.700 unit")}
                >
                  Armada Maks 1.700
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  disabled={isLoading}
                  onClick={() =>
                    applyQuickWhatIf(
                      { kapasitas_truk_ton: 6, ritase_per_truk_per_hari: 1, armada_tersedia_global: 1650 },
                      "Reset ke Baseline Konservatif (6T × 1 rit · 1.650 unit)"
                    )
                  }
                >
                  <RotateCcw size={13} /> Reset Baseline
                </button>
              </div>
            </div>

            {showFormulaDetail && ringkasan && (
              <div
                style={{
                  marginTop: 14,
                  paddingTop: 14,
                  borderTop: "1px solid var(--border-primary)",
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))",
                  gap: 14,
                  fontSize: 12.5,
                  color: "var(--text-secondary)",
                  lineHeight: 1.6,
                }}
              >
                <div>
                  <div style={{ fontWeight: 700, color: "var(--text-heading)", marginBottom: 4 }}>
                    Cara Menurunkan Angka Truk ({ringkasan.total_truk_hari_dibutuhkan.toLocaleString("id-ID")} Truk-Hari)
                  </div>
                  <div>
                    Dari {whiteBoxStats.totalRows.toLocaleString("id-ID")} baris kecamatan-hari: <strong>{whiteBoxStats.p90Count.toLocaleString("id-ID")} baris</strong> memakai{" "}
                    <strong>P90</strong> (P90 &gt; 1,12x normal, hujan &gt;= 20 mm, event aktif, atau armada 0), dan <strong>{whiteBoxStats.p50Count.toLocaleString("id-ID")} baris</strong> memakai <strong>P50</strong>.
                  </div>
                  <div style={{ marginTop: 4, fontFamily: "var(--font-mono)", fontSize: 11.5, color: "var(--text-primary)" }}>
                    Truk = ceil(Basis_P50_atau_P90 / ({form.kapasitas_truk_ton} T x {form.ritase_per_truk_per_hari} rit))
                  </div>
                </div>

                <div>
                  <div style={{ fontWeight: 700, color: "var(--text-heading)", marginBottom: 4 }}>
                    Sensitivitas Ritase vs Armada ({ringkasan.total_truk_hari_tersedia.toLocaleString("id-ID")} Truk-Hari)
                  </div>
                  <div className="tabular-nums" style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                    <span>
                      1,0 rit/hr ({(form.kapasitas_truk_ton * 1.0).toFixed(1)} T/truk): <strong>{whiteBoxStats.trucks10.toLocaleString("id-ID")}</strong> butuh{" "}
                      ({ringkasan.total_truk_hari_tersedia - whiteBoxStats.trucks10 >= 0 ? `Surplus +${(ringkasan.total_truk_hari_tersedia - whiteBoxStats.trucks10).toLocaleString("id-ID")}` : `Defisit ${Math.abs(ringkasan.total_truk_hari_tersedia - whiteBoxStats.trucks10).toLocaleString("id-ID")}`})
                    </span>
                    <span>
                      1,5 rit/hr ({(form.kapasitas_truk_ton * 1.5).toFixed(1)} T/truk): <strong>{whiteBoxStats.trucks15.toLocaleString("id-ID")}</strong> butuh{" "}
                      ({ringkasan.total_truk_hari_tersedia - whiteBoxStats.trucks15 >= 0 ? `Surplus +${(ringkasan.total_truk_hari_tersedia - whiteBoxStats.trucks15).toLocaleString("id-ID")}` : `Defisit ${Math.abs(ringkasan.total_truk_hari_tersedia - whiteBoxStats.trucks15).toLocaleString("id-ID")}`})
                    </span>
                    <span>
                      2,0 rit/hr ({(form.kapasitas_truk_ton * 2.0).toFixed(1)} T/truk): <strong>{whiteBoxStats.trucks20.toLocaleString("id-ID")}</strong> butuh{" "}
                      ({ringkasan.total_truk_hari_tersedia - whiteBoxStats.trucks20 >= 0 ? `Surplus +${(ringkasan.total_truk_hari_tersedia - whiteBoxStats.trucks20).toLocaleString("id-ID")}` : `Defisit ${Math.abs(ringkasan.total_truk_hari_tersedia - whiteBoxStats.trucks20).toLocaleString("id-ID")}`})
                    </span>
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* FITUR BARU 2: Grafik Tren Harian P10/P50/P90 & Distribusi 6 Wilayah */}
          <OperationalAnalyticsCharts
            rows={planData.rencana_harian || []}
            fleetCapacityGlobal={form.armada_tersedia_global}
            selectedCity={cityFilter}
            onSelectCity={setCityFilter}
          />

          {/* FITUR BARU 3: Pusat Aksi Mitigasi Penumpukan (Tabbed: Defisit & Relokasi | Angkut Awal H-1) */}
          {(warnings.length > 0 || earlyPickupRows.length > 0) && (
            <section className="card" aria-label="Pusat aksi mitigasi penumpukan">
              <div className="card-header" style={{ marginBottom: 12 }}>
                <div>
                  <h3 className="card-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <ShieldAlert size={17} style={{ color: warnings.length > 0 ? "var(--accent-coral)" : "var(--accent-blue)" }} />
                    Pusat Aksi Mitigasi Penumpukan &amp; Relokasi
                  </h3>
                  <p style={{ fontSize: 12, color: "var(--text-muted)", margin: "3px 0 0" }}>
                    Klik kecamatan untuk langsung menyorot baris jadwalnya pada tabel operasional di bawah.
                  </p>
                </div>

                <div role="tablist" aria-label="Kategori aksi mitigasi" style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={actionTab === "defisit"}
                    className={`btn btn-sm ${actionTab === "defisit" ? "btn-primary" : ""}`}
                    onClick={() => setActionTab("defisit")}
                  >
                    Defisit &amp; Relokasi ({warnings.length})
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={actionTab === "h1"}
                    className={`btn btn-sm ${actionTab === "h1" ? "btn-primary" : ""}`}
                    onClick={() => setActionTab("h1")}
                  >
                    Angkut Awal H-1 ({earlyPickupRows.length})
                  </button>
                </div>
              </div>

              {actionTab === "defisit" ? (
                warnings.length > 0 ? (
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 360px), 1fr))", gap: 10, maxHeight: 280, overflowY: "auto", paddingRight: 4 }}>
                    {warnings.slice(0, 24).map((w, idx) => (
                      <div
                        key={`${w.tanggal}-${w.kecamatan}-${idx}`}
                        style={{
                          background: "var(--bg-input)",
                          border: "1px solid var(--banner-danger-border)",
                          borderRadius: "var(--radius-md)",
                          padding: "12px 14px",
                          display: "flex",
                          flexDirection: "column",
                          justifyContent: "space-between",
                          gap: 6,
                          fontSize: 12.5,
                        }}
                      >
                        <div>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 4 }}>
                            <strong style={{ color: "var(--text-heading)" }}>
                              {w.kecamatan} · {w.tanggal}
                            </strong>
                            <span className="badge badge-critical tabular-nums">
                              Defisit {w.defisit_truk} truk
                            </span>
                          </div>
                          <div className="tabular-nums" style={{ color: "var(--text-secondary)", fontSize: 12 }}>
                            Butuh <strong>{w.kebutuhan_truk}</strong> truk, tersedia <strong>{w.armada_tersedia}</strong> unit. {w.pesan}
                          </div>
                          {w.saran_relokasi && (
                            <div style={{ color: "var(--accent-green)", marginTop: 4, fontSize: 11.5, fontWeight: 600 }}>
                              {w.saran_relokasi}
                            </div>
                          )}
                        </div>
                        <div>
                          <button
                            type="button"
                            className="btn btn-sm"
                            style={{ minHeight: 34, padding: "4px 10px", fontSize: 11.5 }}
                            onClick={() => handleFocusKecamatanInTable(w.kecamatan)}
                          >
                            Saring {w.kecamatan} di Tabel
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ padding: "18px 14px", borderRadius: "var(--radius-md)", background: "var(--bg-input)", fontSize: 13, color: "var(--accent-green)" }}>
                    Tidak ada defisit kapasitas armada pada skenario aktif ini. Seluruh 44 kecamatan terpenuhi.
                  </div>
                )
              ) : earlyPickupRows.length > 0 ? (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 340px), 1fr))", gap: 10, maxHeight: 280, overflowY: "auto", paddingRight: 4 }}>
                  {earlyPickupRows.slice(0, 24).map((r, idx) => (
                    <div
                      key={`${r.tanggal}-${r.kecamatan}-h1-${idx}`}
                      style={{
                        background: "var(--bg-input)",
                        border: "1px solid var(--banner-warn-border)",
                        borderRadius: "var(--radius-md)",
                        padding: "12px 14px",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        gap: 6,
                        fontSize: 12.5,
                      }}
                    >
                      <div>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 4 }}>
                          <strong style={{ color: "var(--text-heading)" }}>
                            {r.kecamatan} ({r.kota})
                          </strong>
                          <span className="badge badge-warning tabular-nums">{r.tanggal}</span>
                        </div>
                        <div style={{ color: "var(--banner-warn-title)", fontSize: 12, fontWeight: 600 }}>
                          {r.saran_angkut_awal || "Kosongkan TPS lebih awal H-1 sebelum puncak esok hari."}
                        </div>
                        <div style={{ color: "var(--text-secondary)", fontSize: 11.5, marginTop: 3 }}>
                          Jendela: {r.jendela_waktu} · P90 {r.prediksi_p90_ton} T ({r.kebutuhan_truk} truk)
                        </div>
                      </div>
                      <div>
                        <button
                          type="button"
                          className="btn btn-sm"
                          style={{ minHeight: 34, padding: "4px 10px", fontSize: 11.5 }}
                          onClick={() => handleFocusKecamatanInTable(r.kecamatan)}
                        >
                          Lihat Jadwal {r.kecamatan}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ padding: "18px 14px", borderRadius: "var(--radius-md)", background: "var(--bg-input)", fontSize: 13, color: "var(--text-secondary)" }}>
                  Belum ada kecamatan yang memerlukan angkut awal H-1 pada rentang tanggal ini.
                </div>
              )}
            </section>
          )}

          {/* Sensitivitas Event ±50% */}
          {sensitivityList.length > 0 && (
            <section className="card" aria-label="Analisis sensitivitas event">
              <div className="card-header" style={{ marginBottom: 12 }}>
                <h3 className="card-title">Analisis Sensitivitas Keramaian Event (±50% Kehadiran)</h3>
                <span className="badge badge-warning">Timbulan Event Berstatus Asumsi</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {sensitivityList.slice(0, 4).map((item, idx) => (
                  <div
                    key={`${item.tanggal}-${item.kecamatan}-${idx}`}
                    style={{
                      background: "var(--surface-subtle)",
                      border: "1px solid var(--border-primary)",
                      padding: 14,
                      borderRadius: "var(--radius-md)",
                    }}
                  >
                    <div style={{ fontSize: 13.5, fontWeight: 700, color: "var(--text-heading)", marginBottom: 10 }}>
                      {item.tanggal} · {item.kecamatan}: {item.nama_event} ({item.kelas_event})
                    </div>
                    <div className="table-scroll">
                      <table className="data-table">
                        <thead>
                          <tr>
                            <th>Skenario Kehadiran</th>
                            <th className="num">Estimasi Pengunjung</th>
                            <th className="num">Tambahan Sampah</th>
                            <th className="num">Total P90</th>
                            <th className="num">Kebutuhan Truk</th>
                            <th className="num">Selisih vs Dasar</th>
                          </tr>
                        </thead>
                        <tbody>
                          {item.skenario_sensitivitas.map((s: EventSensitivityScenario, sIdx: number) => (
                            <tr key={sIdx}>
                              <td style={{ fontWeight: 600 }}>{s.skenario_kehadiran}</td>
                              <td className="num">{Number(s.estimasi_kehadiran_jiwa).toLocaleString("id-ID")} jiwa</td>
                              <td className="num">{s.tambahan_sampah_ton_min}–{s.tambahan_sampah_ton_maks} T</td>
                              <td className="num">{s.total_prediksi_p90_ton} T</td>
                              <td className="num" style={{ fontWeight: 700 }}>{s.kebutuhan_truk} truk</td>
                              <td
                                className="num"
                                style={{
                                  color:
                                    s.selisih_kebutuhan_truk_vs_dasar > 0
                                      ? "var(--accent-coral)"
                                      : s.selisih_kebutuhan_truk_vs_dasar < 0
                                      ? "var(--accent-green)"
                                      : "var(--text-secondary)",
                                  fontWeight: 700,
                                }}
                              >
                                {s.selisih_kebutuhan_truk_vs_dasar > 0
                                  ? `+${s.selisih_kebutuhan_truk_vs_dasar}`
                                  : s.selisih_kebutuhan_truk_vs_dasar}{" "}
                                truk
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Tabel Jadwal Pengangkutan Utama (Sticky Header + Uniform Toolbar + Tabular Nums) */}
          <section id="tabel-jadwal-operasional" className="card" aria-label="Tabel jadwal pengangkutan">
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 12,
                marginBottom: 14,
              }}
            >
              <div>
                <h3 className="card-title">
                  Jadwal Pengangkutan &amp; Kebutuhan Truk ({filteredRows.length.toLocaleString("id-ID")} baris)
                </h3>
                <p style={{ fontSize: 12, color: "var(--text-muted)", margin: "3px 0 0" }}>
                  Interval P10/P50/P90 dihitung dari kuantil residual simulasi per zona; risiko memakai batas atas P90.
                </p>
              </div>

              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
                {selectedLocation && searchQuery !== selectedLocation && (
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => setSearchQuery(selectedLocation)}
                  >
                    Filter Peta: {selectedLocation}
                  </button>
                )}
                {(searchQuery || riskFilter !== "SEMUA" || cityFilter !== "SEMUA") && (
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => {
                      setSearchQuery("");
                      setRiskFilter("SEMUA");
                      setCityFilter("SEMUA");
                    }}
                  >
                    Reset Filter
                  </button>
                )}
                <div style={{ position: "relative", display: "inline-flex", alignItems: "center" }}>
                  <Filter size={14} style={{ position: "absolute", left: 10, color: "var(--text-muted)", pointerEvents: "none" }} />
                  <input
                    type="text"
                    aria-label="Cari kecamatan, kota, atau tanggal"
                    placeholder="Cari kecamatan / tanggal..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="form-input-compact"
                    style={{ paddingLeft: 30, width: 205 }}
                  />
                </div>
                <select
                  aria-label="Saring berdasarkan level risiko"
                  value={riskFilter}
                  onChange={(e) => setRiskFilter(e.target.value)}
                  className="form-select-compact"
                >
                  <option value="SEMUA">Semua Risiko</option>
                  <option value="KRITIS">KRITIS</option>
                  <option value="WASPADA">WASPADA</option>
                  <option value="AMAN">AMAN</option>
                </select>
              </div>
            </div>

            {filteredRows.length === 0 ? (
              <div
                style={{
                  padding: "32px 16px",
                  textAlign: "center",
                  background: "var(--bg-input)",
                  border: "1px dashed var(--border-light)",
                  borderRadius: "var(--radius-md)",
                  color: "var(--text-secondary)",
                  fontSize: 13,
                }}
              >
                Tidak ada jadwal yang cocok dengan filter aktif ({cityFilter !== "SEMUA" ? cityFilter : "Semua Wilayah"} · {riskFilter}).
                <div style={{ marginTop: 10 }}>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => {
                      setSearchQuery("");
                      setRiskFilter("SEMUA");
                      setCityFilter("SEMUA");
                    }}
                  >
                    Tampilkan Semua Baris
                  </button>
                </div>
              </div>
            ) : (
              <div className="table-scroll table-scroll-sticky" style={{ maxHeight: 520, overflowY: "auto" }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th className="num">Prioritas</th>
                      <th>Tanggal</th>
                      <th>Kecamatan &amp; Zona</th>
                      <th className="num">Hujan</th>
                      <th className="num">Prediksi P10 / P50 / P90</th>
                      <th className="num">Truk (Butuh / Ada)</th>
                      <th>Risiko</th>
                      <th>Jendela Jadwal &amp; Saran</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRows.slice(0, 120).map((r, idx) => {
                      const riskClass =
                        r.level_risiko === "KRITIS"
                          ? "badge-critical"
                          : r.level_risiko === "WASPADA"
                          ? "badge-warning"
                          : "badge-success";

                      return (
                        <tr key={`${r.tanggal}-${r.kecamatan}-${idx}`}>
                          <td className="num" style={{ fontWeight: 700, color: "var(--text-heading)" }}>
                            #{r.urutan_prioritas}
                          </td>
                          <td style={{ whiteSpace: "nowrap" }}>
                            <div className="tabular-nums" style={{ fontWeight: 600 }}>{r.tanggal}</div>
                            <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{r.hari}</div>
                          </td>
                          <td>
                            <div style={{ fontWeight: 600, color: "var(--text-heading)" }}>{r.kecamatan}</div>
                            <div style={{ fontSize: 11, color: "var(--text-muted)" }}>
                              {r.kota} · {r.zona}
                            </div>
                            {r.info_event && (
                              <div style={{ fontSize: 11, color: "var(--accent-blue)", marginTop: 2 }}>{r.info_event}</div>
                            )}
                          </td>
                          <td className="num" style={{ whiteSpace: "nowrap" }}>{r.curah_hujan_mm} mm</td>
                          <td className="num" style={{ whiteSpace: "nowrap" }}>
                            <div style={{ fontWeight: 700 }}>
                              {r.prediksi_p50_ton} T{" "}
                              <span style={{ fontWeight: 400, fontSize: 11, color: "var(--text-muted)" }}>(P50)</span>
                            </div>
                            <div style={{ fontSize: 11, color: "var(--text-secondary)" }}>
                              {r.prediksi_p10_ton}–{r.prediksi_p90_ton} T
                            </div>
                          </td>
                          <td className="num" style={{ whiteSpace: "nowrap" }}>
                            <div style={{ fontWeight: 700 }}>
                              {r.kebutuhan_truk} / {r.armada_tersedia} truk
                            </div>
                            <div
                              style={{
                                fontSize: 11,
                                color: r.selisih_truk < 0 ? "var(--accent-coral)" : "var(--accent-green)",
                                fontWeight: 600,
                              }}
                            >
                              {r.selisih_truk < 0 ? `Defisit ${Math.abs(r.selisih_truk)}` : `Surplus +${r.selisih_truk}`} ({r.basis_perhitungan_truk})
                            </div>
                          </td>
                          <td>
                            <span className={`badge ${riskClass}`}>{r.level_risiko}</span>
                          </td>
                          <td style={{ minWidth: 230 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 5, fontWeight: 600, fontSize: 12 }}>
                              <Clock size={12} style={{ color: "var(--accent-blue)", flexShrink: 0 }} />
                              {r.jendela_waktu}
                            </div>
                            {r.perlu_angkut_awal && r.saran_angkut_awal && (
                              <div
                                style={{
                                  marginTop: 4,
                                  fontSize: 11,
                                  color: "var(--banner-warn-title)",
                                  background: "var(--banner-warn-bg)",
                                  border: "1px solid var(--banner-warn-border)",
                                  padding: "3px 7px",
                                  borderRadius: 4,
                                }}
                              >
                                {r.saran_angkut_awal}
                              </div>
                            )}
                            <div style={{ fontSize: 11.5, color: "var(--text-secondary)", marginTop: 3 }}>
                              {r.rekomendasi_aksi}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {filteredRows.length > 120 && (
              <div style={{ paddingTop: 10, fontSize: 12, color: "var(--text-muted)" }}>
                Menampilkan 120 dari {filteredRows.length.toLocaleString("id-ID")} baris. Gunakan filter pencarian/wilayah atau Ekspor CSV untuk data lengkap.
              </div>
            )}
          </section>

          {/* 2 Kartu Bawah Sejajar (WhatsApp & Transparansi) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
            <div className="card flex flex-col justify-between h-full">
              <div className="card-header" style={{ marginBottom: 10 }}>
                <span className="card-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <MessageSquare size={16} style={{ color: "var(--accent-green)" }} />
                  Pratinjau Teks Siap Tempel WhatsApp
                </span>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => void handleCopyWhatsapp()}
                >
                  Salin Teks
                </button>
              </div>
              <pre
                style={{
                  background: "var(--bg-input)",
                  border: "1px solid var(--border-primary)",
                  borderRadius: "var(--radius-md)",
                  padding: 12,
                  fontSize: 12,
                  lineHeight: 1.55,
                  color: "var(--text-secondary)",
                  whiteSpace: "pre-wrap",
                  margin: 0,
                  flex: 1,
                  maxHeight: 220,
                  overflowY: "auto",
                  fontFamily: "var(--font-mono)",
                }}
              >
                {planData.ringkasan_whatsapp}
              </pre>
            </div>

            <div className="card flex flex-col justify-between h-full">
              <div>
                <div className="card-header" style={{ marginBottom: 10 }}>
                  <span className="card-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <Info size={16} style={{ color: "var(--accent-blue)" }} />
                    Transparansi Ketidakpastian &amp; Asumsi
                  </span>
                  <span className="badge badge-info">Pada Data Simulasi</span>
                </div>
                <p style={{ fontSize: 12.5, color: "var(--text-secondary)", lineHeight: 1.6, margin: "0 0 12px" }}>
                  {planData.metode_ketidakpastian?.penjelasan_singkat || planData.metode_ketidakpastian?.penjelasan}
                </p>
              </div>

              <div
                style={{
                  fontSize: 12,
                  color: "var(--text-secondary)",
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                  padding: "12px 14px",
                  borderRadius: "var(--radius-md)",
                  background: "var(--bg-input)",
                  border: "1px solid var(--border-primary)",
                }}
              >
                <div style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
                  <CheckCircle2 size={14} style={{ color: "var(--accent-green)", flexShrink: 0, marginTop: 2 }} />
                  <span>
                    Armada aktif: <strong>{form.kapasitas_truk_ton} T/rit × {form.ritase_per_truk_per_hari} rit/hr = {dailyEffectiveTonPerTruck.toFixed(1)} T/truk/hr</strong> (Basis DLH: 1.600–1.700 unit campuran)
                  </span>
                </div>
                <div style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
                  <CheckCircle2 size={14} style={{ color: "var(--accent-green)", flexShrink: 0, marginTop: 2 }} />
                  <span>
                    SDM PJLP DLH: <strong>{Number(ringkasan?.total_pjlp_teralokasi ?? 12881).toLocaleString("id-ID")}</strong> dari 12.881 orang (95,85% SDM DLH) ·{" "}
                    {Number(ringkasan?.total_kru_truk_hari ?? 0).toLocaleString("id-ID")} kru angkut truk-hari
                  </span>
                </div>
                <div style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
                  <CheckCircle2 size={14} style={{ color: "var(--accent-green)", flexShrink: 0, marginTop: 2 }} />
                  <span>{planData.peringatan_data}</span>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
