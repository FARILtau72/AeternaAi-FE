"use client";

import { Calendar, CloudRain, Download, Loader2, MessageSquare, Play, SlidersHorizontal, Truck, Users } from "lucide-react";
import { JAKARTA_KECAMATAN_LIST } from "@/app/lib/kecamatan-registry";

export interface PlanFormState {
  skenario: string;
  kecamatan: string;
  tanggal_mulai: string;
  horizon_hari: number;
  curah_hujan_mm: string;
  kelas_event: "tidak_ada" | "kecil" | "sedang" | "besar";
  kehadiran_kustom: string;
  nama_event: string;
  sertakan_kalender_2026: boolean;
  kapasitas_truk_ton: number;
  ritase_per_truk_per_hari: number;
  armada_tersedia_global: number;
}

interface PlanControlsCardProps {
  form: PlanFormState;
  setForm: React.Dispatch<React.SetStateAction<PlanFormState>>;
  onApplyScenario: (preset: "hari_kerja_biasa" | "hujan_lebat" | "libur_nataru") => void;
  onSubmit: () => void;
  onExportCsv: () => void;
  onCopyWhatsapp: () => void;
  isLoading: boolean;
  isExporting: boolean;
  hasPlan: boolean;
}

export default function PlanControlsCard({
  form,
  setForm,
  onApplyScenario,
  onSubmit,
  onExportCsv,
  onCopyWhatsapp,
  isLoading,
  isExporting,
  hasPlan,
}: PlanControlsCardProps) {
  const updateField = <K extends keyof PlanFormState>(key: K, value: PlanFormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value, skenario: "kustom" }));
  };

  return (
    <section className="card" aria-label="Kontrol skenario dan parameter armada">
      {/* Header + 3 Tombol Skenario Cepat Sejajar */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
          marginBottom: 18,
          paddingBottom: 14,
          borderBottom: "1px solid var(--border-primary)",
        }}
      >
        <div>
          <h2 className="card-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <SlidersHorizontal size={17} style={{ color: "var(--accent-green)" }} />
            Skenario Cepat Demo &amp; Parameter Armada
          </h2>
          <p style={{ fontSize: 12.5, color: "var(--text-muted)", margin: "4px 0 0" }}>
            Pilih skenario 1-klik atau ubah asumsi operator; jadwal dan kebutuhan truk langsung dihitung ulang.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 w-full lg:w-auto">
          <button
            type="button"
            className={`btn btn-sm ${form.skenario === "hari_kerja_biasa" ? "btn-primary" : ""}`}
            onClick={() => onApplyScenario("hari_kerja_biasa")}
            disabled={isLoading}
          >
            <Calendar size={14} /> Hari Kerja Biasa
          </button>
          <button
            type="button"
            className={`btn btn-sm ${form.skenario === "hujan_lebat" ? "btn-primary" : ""}`}
            onClick={() => onApplyScenario("hujan_lebat")}
            disabled={isLoading}
          >
            <CloudRain size={14} /> Hujan Lebat 45 mm
          </button>
          <button
            type="button"
            className={`btn btn-sm ${form.skenario === "libur_nataru" ? "btn-primary" : ""}`}
            onClick={() => onApplyScenario("libur_nataru")}
            disabled={isLoading}
          >
            <Users size={14} /> Libur Nataru 9 Hr
          </button>
        </div>
      </div>

      {/* Baris 1: Grid 4 Kolom Simetris (Wilayah, Tanggal, Horizon, Hujan) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" style={{ marginBottom: 16 }}>
        <div className="form-field">
          <label htmlFor="plan-kecamatan" className="form-label">Target Wilayah</label>
          <select
            id="plan-kecamatan"
            value={form.kecamatan}
            onChange={(e) => updateField("kecamatan", e.target.value)}
            className="form-select"
          >
            <option value="all">Semua 44 Kecamatan DKI Jakarta</option>
            {JAKARTA_KECAMATAN_LIST.map((k) => (
              <option key={k.name} value={k.name}>
                {k.name} ({k.city})
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="plan-tanggal" className="form-label">Tanggal Mulai</label>
          <input
            id="plan-tanggal"
            type="date"
            value={form.tanggal_mulai}
            onChange={(e) => updateField("tanggal_mulai", e.target.value)}
            className="form-input"
          />
        </div>

        <div className="form-field">
          <label htmlFor="plan-horizon" className="form-label">Horizon Rencana (1–14 Hari)</label>
          <input
            id="plan-horizon"
            type="number"
            min={1}
            max={14}
            value={form.horizon_hari}
            onChange={(e) => updateField("horizon_hari", Math.max(1, Math.min(14, Number(e.target.value) || 1)))}
            className="form-input tabular-nums"
          />
        </div>

        <div className="form-field">
          <label htmlFor="plan-hujan" className="form-label">Curah Hujan Manual (mm)</label>
          <input
            id="plan-hujan"
            type="number"
            min={0}
            max={500}
            step="0.5"
            placeholder="Kosong = Auto Open-Meteo"
            value={form.curah_hujan_mm}
            onChange={(e) => updateField("curah_hujan_mm", e.target.value)}
            className="form-input tabular-nums"
          />
        </div>
      </div>

      {/* Baris 2: Panel Asumsi Armada & Event (Grid 2x3 Simetris) */}
      <div
        style={{
          background: "var(--surface-subtle)",
          border: "1px solid var(--border-primary)",
          borderRadius: "var(--radius-md)",
          padding: "14px 16px",
          marginBottom: 16,
        }}
      >
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 8,
            marginBottom: 14,
          }}
        >
          <span style={{ fontSize: 12.5, fontWeight: 700, color: "var(--text-heading)", display: "flex", alignItems: "center", gap: 7 }}>
            <Truck size={15} style={{ color: "var(--accent-blue)" }} />
            Parameter Armada DLH DKI (1.600–1.700 Unit · 12.881 PJLP) &amp; Keramaian Event
          </span>
          <span className="badge badge-warning">Editable Operator</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="form-field">
            <label htmlFor="plan-kapasitas" className="form-label">Kapasitas Efektif (Ton / Rit)</label>
            <input
              id="plan-kapasitas"
              type="number"
              min={1}
              max={50}
              step="0.5"
              value={form.kapasitas_truk_ton}
              onChange={(e) => updateField("kapasitas_truk_ton", Math.max(0.5, Number(e.target.value) || 6))}
              className="form-input tabular-nums"
            />
          </div>

          <div className="form-field">
            <label htmlFor="plan-ritase" className="form-label">Ritase / Truk / Hr (Default Konservatif 1)</label>
            <input
              id="plan-ritase"
              type="number"
              min={0.5}
              max={10}
              step="0.5"
              value={form.ritase_per_truk_per_hari}
              onChange={(e) => updateField("ritase_per_truk_per_hari", Math.max(0.5, Number(e.target.value) || 1))}
              className="form-input tabular-nums"
            />
          </div>

          <div className="form-field">
            <label htmlFor="plan-armada" className="form-label">Armada Tersedia Global (Unit)</label>
            <input
              id="plan-armada"
              type="number"
              min={0}
              max={20000}
              value={form.armada_tersedia_global}
              onChange={(e) => updateField("armada_tersedia_global", Math.max(0, Number(e.target.value) || 0))}
              className="form-input tabular-nums"
            />
          </div>

          <div className="form-field">
            <label htmlFor="plan-event-kelas" className="form-label">Kelas Event Keramaian</label>
            <select
              id="plan-event-kelas"
              value={form.kelas_event}
              onChange={(e) => updateField("kelas_event", e.target.value as PlanFormState["kelas_event"])}
              className="form-select"
            >
              <option value="tidak_ada">Tidak Ada Event Tambahan</option>
              <option value="kecil">Kecil (5rb–25rb jiwa)</option>
              <option value="sedang">Sedang (25rb–85rb jiwa)</option>
              <option value="besar">Besar (85rb–200rb jiwa)</option>
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="plan-event-jiwa" className="form-label">Kehadiran Kustom (Jiwa, Opsional)</label>
            <input
              id="plan-event-jiwa"
              type="number"
              min={0}
              max={2000000}
              placeholder="Kosong = sesuai kelas event"
              value={form.kehadiran_kustom}
              onChange={(e) => updateField("kehadiran_kustom", e.target.value)}
              className="form-input tabular-nums"
            />
          </div>

          <div className="form-field">
            <label htmlFor="plan-event-nama" className="form-label">Nama Event / Keterangan</label>
            <input
              id="plan-event-nama"
              type="text"
              placeholder="Mis. Perayaan Nataru Jakarta"
              value={form.nama_event}
              onChange={(e) => updateField("nama_event", e.target.value)}
              className="form-input"
            />
          </div>
        </div>

        <label
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            marginTop: 12,
            fontSize: 12.5,
            color: "var(--text-secondary)",
            cursor: "pointer",
          }}
        >
          <input
            type="checkbox"
            checked={form.sertakan_kalender_2026}
            onChange={(e) => updateField("sertakan_kalender_2026", e.target.checked)}
          />
          Sertakan kalender event resmi Jakarta 2026 (event_jakarta_2026.txt) &amp; efek lag H+1
        </label>
      </div>

      {/* Baris Aksi Utama */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
        }}
      >
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          <button type="button" className="btn btn-primary" onClick={onSubmit} disabled={isLoading}>
            {isLoading ? <Loader2 size={15} className="animate-spin" /> : <Play size={15} />}
            {isLoading ? "Menghitung Rencana..." : "Hitung Rencana Armada"}
          </button>

          <button type="button" className="btn" onClick={onExportCsv} disabled={isExporting || isLoading}>
            <Download size={14} /> {isExporting ? "Mengunduh CSV..." : "Ekspor CSV"}
          </button>

          <button type="button" className="btn" onClick={onCopyWhatsapp} disabled={!hasPlan || isLoading}>
            <MessageSquare size={14} /> Salin WhatsApp
          </button>
        </div>

        <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
          Kebutuhan truk wilayah berisiko memakai batas atas <strong style={{ color: "var(--text-primary)" }}>P90</strong>.
        </span>
      </div>
    </section>
  );
}
