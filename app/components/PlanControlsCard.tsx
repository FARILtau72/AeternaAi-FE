"use client";

import { Calendar, CloudRain, Download, Loader2, MessageSquare, Play, Sparkles, Truck, Users } from "lucide-react";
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

const INPUT_STYLE: React.CSSProperties = {
  width: "100%",
  background: "var(--bg-input)",
  border: "1px solid var(--border-light)",
  color: "var(--text-primary)",
  borderRadius: "var(--radius-sm)",
  padding: "8px 10px",
  fontSize: 13,
  outline: "none",
};

const LABEL_STYLE: React.CSSProperties = {
  display: "block",
  fontSize: 11,
  fontWeight: 600,
  color: "var(--text-secondary)",
  marginBottom: 5,
  letterSpacing: "0.03em",
  textTransform: "uppercase",
};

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
    <div className="card" style={{ marginBottom: 20 }}>
      {/* Header + 3 Tombol Skenario Cepat */}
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
          <h2 style={{ fontSize: 16, fontWeight: 700, color: "var(--text-heading)", margin: 0, display: "flex", alignItems: "center", gap: 8 }}>
            <Sparkles size={17} style={{ color: "var(--accent-green)" }} />
            Skenario Cepat Demo &amp; Parameter Armada
          </h2>
          <p style={{ fontSize: 12, color: "var(--text-muted)", margin: "4px 0 0" }}>
            Pilih skenario atau ubah asumsi operator; jadwal dan kebutuhan truk akan dihitung ulang otomatis.
          </p>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          <button
            type="button"
            className={`btn ${form.skenario === "hari_kerja_biasa" ? "btn-primary" : ""}`}
            onClick={() => onApplyScenario("hari_kerja_biasa")}
            disabled={isLoading}
          >
            <Calendar size={14} /> Hari kerja biasa
          </button>
          <button
            type="button"
            className={`btn ${form.skenario === "hujan_lebat" ? "btn-primary" : ""}`}
            onClick={() => onApplyScenario("hujan_lebat")}
            disabled={isLoading}
          >
            <CloudRain size={14} /> Hujan lebat
          </button>
          <button
            type="button"
            className={`btn ${form.skenario === "libur_nataru" ? "btn-primary" : ""}`}
            onClick={() => onApplyScenario("libur_nataru")}
            disabled={isLoading}
          >
            <Users size={14} /> Libur Natal &amp; Tahun Baru
          </button>
        </div>
      </div>

      {/* Grid Form Operasional */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" style={{ marginBottom: 16 }}>
        <div>
          <label style={LABEL_STYLE}>Target Wilayah</label>
          <select
            value={form.kecamatan}
            onChange={(e) => updateField("kecamatan", e.target.value)}
            style={INPUT_STYLE}
          >
            <option value="all">Semua 44 Kecamatan DKI Jakarta</option>
            {JAKARTA_KECAMATAN_LIST.map((k) => (
              <option key={k.name} value={k.name}>
                {k.name} ({k.city})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label style={LABEL_STYLE}>Tanggal Mulai</label>
          <input
            type="date"
            value={form.tanggal_mulai}
            onChange={(e) => updateField("tanggal_mulai", e.target.value)}
            style={INPUT_STYLE}
          />
        </div>

        <div>
          <label style={LABEL_STYLE}>Horizon Rencana (1–14 Hari)</label>
          <input
            type="number"
            min={1}
            max={14}
            value={form.horizon_hari}
            onChange={(e) => updateField("horizon_hari", Math.max(1, Math.min(14, Number(e.target.value) || 1)))}
            style={INPUT_STYLE}
          />
        </div>

        <div>
          <label style={LABEL_STYLE}>Curah Hujan Manual (mm, opsional)</label>
          <input
            type="number"
            min={0}
            max={500}
            step="0.5"
            placeholder="Kosongkan = Open-Meteo"
            value={form.curah_hujan_mm}
            onChange={(e) => updateField("curah_hujan_mm", e.target.value)}
            style={INPUT_STYLE}
          />
        </div>
      </div>

      {/* Parameter Asumsi Operator (Armada & Event) */}
      <div
        style={{
          background: "rgba(10, 22, 40, 0.55)",
          border: "1px solid var(--border-primary)",
          borderRadius: "var(--radius-md)",
          padding: 14,
          marginBottom: 16,
        }}
      >
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 12 }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: "var(--text-heading)", display: "flex", alignItems: "center", gap: 6 }}>
            <Truck size={15} style={{ color: "var(--accent-blue)" }} />
            Panel Armada DLH DKI (1.600–1.700 Unit · 12.881 PJLP) &amp; Event
          </span>
          <span className="badge badge-warning">Basis Referensi DLH + Dapat Diubah Operator</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <div>
            <label style={LABEL_STYLE}>Kapasitas Efektif (Ton/Rit)</label>
            <input
              type="number"
              min={1}
              max={50}
              step="0.5"
              value={form.kapasitas_truk_ton}
              onChange={(e) => updateField("kapasitas_truk_ton", Math.max(0.5, Number(e.target.value) || 6))}
              style={INPUT_STYLE}
            />
          </div>

          <div>
            <label style={LABEL_STYLE}>Ritase / Truk / Hari</label>
            <input
              type="number"
              min={0.5}
              max={10}
              step="0.5"
              value={form.ritase_per_truk_per_hari}
              onChange={(e) => updateField("ritase_per_truk_per_hari", Math.max(0.5, Number(e.target.value) || 1))}
              style={INPUT_STYLE}
            />
          </div>

          <div>
            <label style={LABEL_STYLE}>Armada Global (1.600–1.700)</label>
            <input
              type="number"
              min={0}
              max={20000}
              value={form.armada_tersedia_global}
              onChange={(e) => updateField("armada_tersedia_global", Math.max(0, Number(e.target.value) || 0))}
              style={INPUT_STYLE}
            />
          </div>

          <div>
            <label style={LABEL_STYLE}>Kelas Event Keramaian</label>
            <select
              value={form.kelas_event}
              onChange={(e) => updateField("kelas_event", e.target.value as PlanFormState["kelas_event"])}
              style={INPUT_STYLE}
            >
              <option value="tidak_ada">Tidak Ada Event</option>
              <option value="kecil">Kecil (5rb–25rb jiwa)</option>
              <option value="sedang">Sedang (25rb–85rb jiwa)</option>
              <option value="besar">Besar (85rb–200rb jiwa)</option>
            </select>
          </div>

          <div>
            <label style={LABEL_STYLE}>Kehadiran Kustom (Jiwa)</label>
            <input
              type="number"
              min={0}
              max={2000000}
              placeholder="Opsional (sesuai kelas)"
              value={form.kehadiran_kustom}
              onChange={(e) => updateField("kehadiran_kustom", e.target.value)}
              style={INPUT_STYLE}
            />
          </div>

          <div>
            <label style={LABEL_STYLE}>Nama Event / Kalender</label>
            <input
              type="text"
              placeholder="Mis. Perayaan Nataru"
              value={form.nama_event}
              onChange={(e) => updateField("nama_event", e.target.value)}
              style={INPUT_STYLE}
            />
          </div>
        </div>

        <label style={{ display: "inline-flex", alignItems: "center", gap: 8, marginTop: 10, fontSize: 12, color: "var(--text-secondary)", cursor: "pointer" }}>
          <input
            type="checkbox"
            checked={form.sertakan_kalender_2026}
            onChange={(e) => updateField("sertakan_kalender_2026", e.target.checked)}
          />
          Sertakan kalender event resmi Jakarta 2026 (event_jakarta_2026.txt) &amp; efek lag H+1
        </label>
      </div>

      {/* Tombol Submit & Ekspor */}
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          <button type="button" className="btn btn-primary" onClick={onSubmit} disabled={isLoading}>
            {isLoading ? <Loader2 size={15} className="animate-spin" /> : <Play size={15} />}
            {isLoading ? "Menghitung Rencana..." : "Hitung Rencana Armada"}
          </button>

          <button type="button" className="btn" onClick={onExportCsv} disabled={isExporting || isLoading}>
            <Download size={14} /> {isExporting ? "Mengunduh CSV..." : "Ekspor CSV Rencana"}
          </button>

          <button type="button" className="btn" onClick={onCopyWhatsapp} disabled={!hasPlan || isLoading}>
            <MessageSquare size={14} /> Salin Ringkasan WhatsApp
          </button>
        </div>

        <span style={{ fontSize: 11.5, color: "var(--text-muted)" }}>
          Perhitungan kebutuhan truk memakai batas atas <strong>P90</strong> untuk wilayah berisiko.
        </span>
      </div>
    </div>
  );
}

