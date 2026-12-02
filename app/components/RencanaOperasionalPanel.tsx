"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { toast } from "sonner";
import { AlertTriangle, CheckCircle2, CloudOff, CloudSun, Clock, Filter, Info, MessageSquare, ShieldAlert } from "lucide-react";
import { downloadOperationalPlanCsv, fetchOperationalPlan } from "@/services/wasteService";
import type {
  CapacityWarningItem,
  EventSensitivityItem,
  EventSensitivityScenario,
  OperationalPlanResponse,
  PlanRowItem,
} from "@/app/lib/types";
import PlanControlsCard, { type PlanFormState } from "./PlanControlsCard";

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
  const [searchQuery, setSearchQuery] = useState<string>("");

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
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${row.kecamatan} ${row.kota} ${row.zona} ${row.tanggal}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [planData, riskFilter, searchQuery]);

  const weatherStatus = planData?.status_cuaca;
  const ringkasan = planData?.ringkasan;
  const warnings: CapacityWarningItem[] = planData?.peringatan_kapasitas || [];
  const sensitivityList: EventSensitivityItem[] = planData?.analisis_sensitivitas_event || [];

  return (
    <div>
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
          style={{
            background: "var(--accent-red-dim)",
            border: "1px solid rgba(239, 68, 68, 0.35)",
            borderRadius: "var(--radius-md)",
            padding: "12px 16px",
            marginBottom: 18,
            color: "#fca5a5",
            fontSize: 13,
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          <AlertTriangle size={16} />
          <span>{error}</span>
        </div>
      )}

      {planData && (
        <>
          {weatherStatus && (() => {
            const isWeatherFallback = Boolean(weatherStatus.is_fallback ?? weatherStatus.fallback_aktif);
            const weatherDesc = weatherStatus.label || weatherStatus.keterangan || weatherStatus.sumber;
            return (
              <div
                style={{
                  background: isWeatherFallback ? "var(--accent-orange-dim)" : "var(--accent-blue-dim)",
                  border: `1px solid ${isWeatherFallback ? "rgba(245, 158, 11, 0.35)" : "rgba(56, 189, 248, 0.3)"}`,
                  borderRadius: "var(--radius-md)",
                  padding: "10px 14px",
                  marginBottom: 18,
                  display: "flex",
                  flexWrap: "wrap",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 8,
                  fontSize: 12.5,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8, color: isWeatherFallback ? "#fcd34d" : "#bae6fd" }}>
                  {isWeatherFallback ? <CloudOff size={16} /> : <CloudSun size={16} />}
                  <span>
                    <strong>Status Cuaca:</strong> {weatherDesc}
                  </span>
                </div>
                {isWeatherFallback && (
                  <span className="badge badge-warning">Mode Fallback Aktif</span>
                )}
              </div>
            );
          })()}

          {ringkasan && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" style={{ marginBottom: 20 }}>
              <div className="stat-card">
                <span className="stat-label">Estimasi Volume ({ringkasan.horizon_hari} Hari)</span>
                <div className="stat-value">
                  {Number(ringkasan.total_prediksi_p50_ton || 0).toLocaleString("id-ID", { maximumFractionDigits: 1 })}
                  <span className="unit">Ton (P50)</span>
                </div>
                <span className="stat-trend" style={{ color: "var(--text-secondary)" }}>
                  Batas atas P90: {Number(ringkasan.total_prediksi_p90_ton || 0).toLocaleString("id-ID", { maximumFractionDigits: 1 })} Ton
                </span>
              </div>

              <div className="stat-card">
                <span className="stat-label">Kebutuhan vs Armada (Truk-Hari)</span>
                <div className="stat-value">
                  {ringkasan.total_truk_hari_dibutuhkan}
                  <span className="fraction"> / {ringkasan.total_truk_hari_tersedia}</span>
                </div>
                <span
                  className={`stat-trend ${ringkasan.selisih_truk_hari_total >= 0 ? "positive" : "negative"}`}
                >
                  {ringkasan.selisih_truk_hari_total >= 0
                    ? `Surplus ${ringkasan.selisih_truk_hari_total} truk-hari`
                    : `Defisit ${Math.abs(ringkasan.selisih_truk_hari_total)} truk-hari`}
                </span>
              </div>

              <div className="stat-card">
                <span className="stat-label">Peringatan Kapasitas &amp; Risiko</span>
                <div className="stat-value" style={{ color: warnings.length > 0 ? "var(--accent-coral)" : "var(--accent-green)" }}>
                  {warnings.length}
                  <span className="unit">Peringatan</span>
                </div>
                <span className="stat-trend" style={{ color: "var(--text-secondary)" }}>
                  {ringkasan.baris_kritis} Kritis · {ringkasan.baris_waspada} Waspada
                </span>
              </div>

              <div className="stat-card">
                <span className="stat-label">Antisipasi Angkut Awal &amp; SDM PJLP</span>
                <div className="stat-value" style={{ color: "var(--accent-blue)" }}>
                  {ringkasan.baris_saran_angkut_awal}
                  <span className="unit">Titik H-1</span>
                </div>
                <span className="stat-trend" style={{ color: "var(--text-secondary)" }}>
                  Puncak: {ringkasan.puncak_kebutuhan_truk_harian} truk/hari · PJLP:{" "}
                  {Number(ringkasan.total_pjlp_teralokasi ?? 12881).toLocaleString("id-ID")} org
                </span>
              </div>
            </div>
          )}

          {warnings.length > 0 && (
            <div className="card" style={{ marginBottom: 20, borderColor: "rgba(239, 68, 68, 0.35)" }}>
              <div className="card-header" style={{ marginBottom: 12 }}>
                <span className="card-title" style={{ display: "flex", alignItems: "center", gap: 8, color: "#fca5a5" }}>
                  <ShieldAlert size={18} style={{ color: "var(--accent-red)" }} />
                  Daftar Peringatan Kapasitas ({warnings.length})
                </span>
                <span className="badge badge-critical">Butuh Relokasi / Ritase Ekstra</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 240, overflowY: "auto" }}>
                {warnings.slice(0, 25).map((w, idx) => (
                  <div
                    key={`${w.tanggal}-${w.kecamatan}-${idx}`}
                    style={{
                      background: "var(--bg-input)",
                      borderLeft: "4px solid var(--accent-red)",
                      borderRadius: "var(--radius-sm)",
                      padding: "10px 14px",
                      fontSize: 12.5,
                    }}
                  >
                    <div style={{ fontWeight: 700, color: "var(--text-heading)" }}>
                      [{w.tanggal}] {w.kecamatan} — Butuh {w.kebutuhan_truk} truk, tersedia {w.armada_tersedia}
                      {w.defisit_truk > 0 ? ` (Defisit ${w.defisit_truk})` : ""}
                    </div>
                    <div style={{ color: "var(--text-secondary)", marginTop: 3 }}>{w.pesan}</div>
                    {w.saran_relokasi && (
                      <div style={{ color: "var(--accent-green)", marginTop: 3, fontSize: 12 }}>{w.saran_relokasi}</div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {sensitivityList.length > 0 && (
            <div className="card" style={{ marginBottom: 20 }}>
              <div className="card-header" style={{ marginBottom: 12 }}>
                <span className="card-title">Analisis Sensitivitas Keramaian Event (±50% Kehadiran)</span>
                <span className="badge badge-warning">Timbulan Event Berstatus Asumsi</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {sensitivityList.slice(0, 4).map((item, idx) => (
                  <div key={`${item.tanggal}-${item.kecamatan}-${idx}`} style={{ background: "var(--bg-input)", padding: 12, borderRadius: "var(--radius-md)" }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: "var(--text-heading)", marginBottom: 8 }}>
                      {item.tanggal} · {item.kecamatan} — {item.nama_event} ({item.kelas_event})
                    </div>
                    <div style={{ overflowX: "auto" }}>
                      <table className="data-table">
                        <thead>
                          <tr>
                            <th>Skenario Kehadiran</th>
                            <th>Estimasi Pengunjung</th>
                            <th>Tambahan Sampah (Min–Maks)</th>
                            <th>Total Prediksi P90</th>
                            <th>Kebutuhan Truk</th>
                            <th>Selisih vs Dasar</th>
                          </tr>
                        </thead>
                        <tbody>
                          {item.skenario_sensitivitas.map((s: EventSensitivityScenario, sIdx: number) => (
                            <tr key={sIdx}>
                              <td style={{ fontWeight: 600 }}>{s.skenario_kehadiran}</td>
                              <td>{Number(s.estimasi_kehadiran_jiwa).toLocaleString("id-ID")} jiwa</td>
                              <td>{s.tambahan_sampah_ton_min}–{s.tambahan_sampah_ton_maks} Ton</td>
                              <td>{s.total_prediksi_p90_ton} Ton</td>
                              <td style={{ fontWeight: 700 }}>{s.kebutuhan_truk} truk</td>
                              <td
                                style={{
                                  color:
                                    s.selisih_kebutuhan_truk_vs_dasar > 0
                                      ? "var(--accent-coral)"
                                      : s.selisih_kebutuhan_truk_vs_dasar < 0
                                      ? "var(--accent-green)"
                                      : "var(--text-secondary)",
                                  fontWeight: 600,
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
            </div>
          )}

          <div className="card" style={{ marginBottom: 20 }}>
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
                <h3 className="card-title" style={{ margin: 0 }}>
                  Jadwal Pengangkutan &amp; Kebutuhan Truk ({filteredRows.length} baris)
                </h3>
                <p style={{ fontSize: 12, color: "var(--text-muted)", margin: "4px 0 0" }}>
                  Interval P10/P50/P90 dihitung dari kuantil residual data simulasi per zona; risiko memakai batas atas P90.
                </p>
              </div>

              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
                {selectedLocation && searchQuery !== selectedLocation && (
                  <button
                    type="button"
                    className="btn"
                    style={{ padding: "5px 10px", fontSize: 11.5 }}
                    onClick={() => setSearchQuery(selectedLocation)}
                  >
                    Filter Peta: {selectedLocation}
                  </button>
                )}
                {searchQuery && (
                  <button
                    type="button"
                    className="btn"
                    style={{ padding: "5px 10px", fontSize: 11.5 }}
                    onClick={() => setSearchQuery("")}
                  >
                    Reset Filter
                  </button>
                )}
                <Filter size={14} style={{ color: "var(--text-muted)" }} />
                <input
                  type="text"
                  placeholder="Cari kecamatan / tanggal..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{
                    background: "var(--bg-input)",
                    border: "1px solid var(--border-light)",
                    color: "var(--text-primary)",
                    borderRadius: "var(--radius-sm)",
                    padding: "6px 10px",
                    fontSize: 12,
                    width: 190,
                  }}
                />
                <select
                  value={riskFilter}
                  onChange={(e) => setRiskFilter(e.target.value)}
                  style={{
                    background: "var(--bg-input)",
                    border: "1px solid var(--border-light)",
                    color: "var(--text-primary)",
                    borderRadius: "var(--radius-sm)",
                    padding: "6px 10px",
                    fontSize: 12,
                  }}
                >
                  <option value="SEMUA">Semua Risiko</option>
                  <option value="KRITIS">KRITIS</option>
                  <option value="WASPADA">WASPADA</option>
                  <option value="AMAN">AMAN</option>
                </select>
              </div>
            </div>

            <div style={{ overflowX: "auto", maxHeight: 520, overflowY: "auto" }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Prioritas</th>
                    <th>Tanggal</th>
                    <th>Kecamatan &amp; Zona</th>
                    <th>Hujan</th>
                    <th>Prediksi P10 / P50 / P90</th>
                    <th>Truk (Butuh / Ada / Selisih)</th>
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
                        <td style={{ fontWeight: 700, color: "var(--text-heading)" }}>#{r.urutan_prioritas}</td>
                        <td>
                          <div style={{ fontWeight: 600 }}>{r.tanggal}</div>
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
                        <td>{r.curah_hujan_mm} mm</td>
                        <td>
                          <div style={{ fontWeight: 700 }}>
                            {r.prediksi_p50_ton} T{" "}
                            <span style={{ fontWeight: 400, fontSize: 11, color: "var(--text-muted)" }}>(P50)</span>
                          </div>
                          <div style={{ fontSize: 11, color: "var(--text-secondary)" }}>
                            P10: {r.prediksi_p10_ton}T · P90: {r.prediksi_p90_ton}T
                          </div>
                        </td>
                        <td>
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
                            {r.selisih_truk < 0 ? `Defisit ${Math.abs(r.selisih_truk)}` : `Surplus +${r.selisih_truk}`} (
                            {r.basis_perhitungan_truk})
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
                                color: "#fbbf24",
                                background: "rgba(245, 158, 11, 0.12)",
                                padding: "3px 6px",
                                borderRadius: 4,
                              }}
                            >
                              {r.saran_angkut_awal}
                            </div>
                          )}
                          <div style={{ fontSize: 11, color: "var(--text-secondary)", marginTop: 3 }}>
                            {r.rekomendasi_aksi}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {filteredRows.length > 120 && (
              <div style={{ paddingTop: 10, fontSize: 12, color: "var(--text-muted)" }}>
                Menampilkan 120 dari {filteredRows.length} baris. Gunakan filter pencarian atau Unduh CSV untuk data lengkap.
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="card">
              <div className="card-header" style={{ marginBottom: 10 }}>
                <span className="card-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <MessageSquare size={16} style={{ color: "var(--accent-green)" }} />
                  Pratinjau Teks Siap Tempel WhatsApp
                </span>
                <button
                  type="button"
                  className="btn"
                  onClick={() => void handleCopyWhatsapp()}
                  style={{ padding: "5px 12px", fontSize: 12 }}
                >
                  Salin Teks
                </button>
              </div>
              <pre
                style={{
                  background: "var(--bg-input)",
                  border: "1px solid var(--border-primary)",
                  borderRadius: "var(--radius-sm)",
                  padding: 12,
                  fontSize: 12,
                  lineHeight: 1.5,
                  color: "var(--text-secondary)",
                  whiteSpace: "pre-wrap",
                  margin: 0,
                  maxHeight: 220,
                  overflowY: "auto",
                }}
              >
                {planData.ringkasan_whatsapp}
              </pre>
            </div>

            <div className="card">
              <div className="card-header" style={{ marginBottom: 10 }}>
                <span className="card-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <Info size={16} style={{ color: "var(--accent-blue)" }} />
                  Transparansi Ketidakpastian &amp; Asumsi
                </span>
                <span className="badge badge-info">Pada Data Simulasi</span>
              </div>
              <p style={{ fontSize: 12.5, color: "var(--text-secondary)", lineHeight: 1.6, margin: "0 0 10px" }}>
                {planData.metode_ketidakpastian?.penjelasan_singkat || planData.metode_ketidakpastian?.penjelasan}
              </p>
              <div style={{ fontSize: 12, color: "var(--text-muted)", display: "flex", flexDirection: "column", gap: 6 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <CheckCircle2 size={13} style={{ color: "var(--accent-green)" }} />
                  Parameter armada aktif: {form.kapasitas_truk_ton} T/rit × {form.ritase_per_truk_per_hari} rit/hari ={" "}
                  {(form.kapasitas_truk_ton * form.ritase_per_truk_per_hari).toFixed(1)} T/truk/hari (Basis DLH: 1.600–1.700 unit campuran)
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <CheckCircle2 size={13} style={{ color: "var(--accent-green)" }} />
                  SDM PJLP DLH: {Number(ringkasan?.total_pjlp_teralokasi ?? 12881).toLocaleString("id-ID")} dari 12.881 orang (95,85% SDM DLH) ·{" "}
                  {Number(ringkasan?.total_kru_truk_hari ?? 0).toLocaleString("id-ID")} kru angkut truk-hari
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <CheckCircle2 size={13} style={{ color: "var(--accent-green)" }} />
                  {planData.peringatan_data}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
