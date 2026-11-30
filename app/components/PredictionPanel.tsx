"use client";

import { Settings } from "lucide-react";
import { JAKARTA_KECAMATAN_LIST } from "@/app/lib/kecamatan-registry";
import type { AreaItem } from "@/app/lib/types";

const SELECT_STYLE: React.CSSProperties = {
  background: "var(--bg-input)",
  border: "1px solid var(--border-light)",
  color: "#f8fafc",
  padding: "11px 14px",
  borderRadius: "8px",
  outline: "none",
  fontSize: "13.5px",
  appearance: "none",
  backgroundImage: `url("data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2224%22%20height%3D%2224%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%2364748b%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpolyline%20points%3D%226%209%2012%2015%2018%209%22%3E%3C%2Fpolyline%3E%3C%2Fsvg%3E")`,
  backgroundRepeat: "no-repeat",
  backgroundPosition: "right 14px center",
  backgroundSize: "16px",
};

const LABEL_STYLE: React.CSSProperties = {
  fontSize: "11px",
  color: "var(--text-muted)",
  fontWeight: 700,
  letterSpacing: "0.05em",
  textTransform: "uppercase",
};

const OPT = { background: "#0f172a", color: "#ffffff" };

interface PredictionPanelProps {
  areas: AreaItem[];
  location: string;
  setLocation: (v: string) => void;
  startDate: string;
  setStartDate: (v: string) => void;
  modelType: string;
  setModelType: (v: string) => void;
  granularity: string;
  setGranularity: (v: string) => void;
  forecastDays: number;
  setForecastDays: (v: number) => void;
  rainfallMm: number;
  setRainfallMm: (v: number) => void;
  eventScale: number;
  setEventScale: (v: number) => void;
  isLoading: boolean;
  error: string | null;
  onPredict: () => void;
}

export default function PredictionPanel({
  areas,
  location,
  setLocation,
  startDate,
  setStartDate,
  modelType,
  setModelType,
  granularity,
  setGranularity,
  forecastDays,
  setForecastDays,
  rainfallMm,
  setRainfallMm,
  eventScale,
  setEventScale,
  isLoading,
  error,
  onPredict,
}: PredictionPanelProps) {
  const areaOptions = areas.length > 0 ? areas : JAKARTA_KECAMATAN_LIST.map((k, i) => ({ id: i + 1, name: k.name }));

  return (
    <div
      id="prediction-parameters"
      className="card animate-fade-in"
      style={{ marginBottom: 24 }}
    >
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 10, marginBottom: 22 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Settings size={20} style={{ color: "var(--accent-green)" }} />
          <h2 style={{ fontSize: "15px", fontWeight: 700, color: "#ffffff", letterSpacing: "0.04em", margin: 0 }}>
            PARAMETER PREDIKSI KECAMATAN (ENDPOINT /api/v1/predict)
          </h2>
        </div>
        <span className="badge badge-info">Evaluasi Pada Data Simulasi</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-start">
        {/* Kolom Kiri */}
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "7px" }}>
            <label style={LABEL_STYLE}>KECAMATAN TARGET</label>
            <select value={location} onChange={(e) => setLocation(e.target.value)} style={SELECT_STYLE}>
              {areaOptions.map((area) => (
                <option key={area.id ?? area.name} value={area.name} style={OPT}>
                  {area.name}
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "7px" }}>
            <label style={LABEL_STYLE}>TANGGAL MULAI</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              style={{ ...SELECT_STYLE, backgroundImage: "none" }}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "7px" }}>
            <label style={LABEL_STYLE}>MODEL AI (DATA SIMULASI)</label>
            <select value={modelType} onChange={(e) => setModelType(e.target.value)} style={SELECT_STYLE}>
              <option value="gradient_boosting" style={OPT}>
                Stacking Regressor / GBR (Utama &amp; Cepat)
              </option>
              <option value="chronos" style={OPT}>
                Chronos-T5 Tiny (Opsional jika dimuat di server)
              </option>
            </select>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "7px" }}>
            <label style={LABEL_STYLE}>GRANULARITAS WAKTU</label>
            <select value={granularity} onChange={(e) => setGranularity(e.target.value)} style={SELECT_STYLE}>
              <option value="daily" style={OPT}>Harian (Daily)</option>
              <option value="hourly" style={OPT}>Per Jam (Hourly)</option>
            </select>
          </div>
        </div>

        {/* Kolom Kanan */}
        <div style={{ display: "flex", flexDirection: "column", gap: "22px" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <label style={LABEL_STYLE}>HORIZON PREDIKSI</label>
            <input
              type="range"
              min="1"
              max="30"
              value={forecastDays}
              onChange={(e) => setForecastDays(Number(e.target.value))}
              style={{ flex: 1, accentColor: "#2dd4a8", cursor: "pointer" }}
            />
            <span style={{ color: "#ffffff", fontWeight: 700, fontSize: "14px" }}>{forecastDays} Hari</span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <label style={LABEL_STYLE}>OVERRIDE CURAH HUJAN (mm · 0 = Otomatis Open-Meteo)</label>
            <input
              type="range"
              min="0"
              max="100"
              step="0.5"
              value={rainfallMm}
              onChange={(e) => setRainfallMm(Number(e.target.value))}
              style={{ flex: 1, accentColor: "#2dd4a8", cursor: "pointer" }}
            />
            <span style={{ color: "#ffffff", fontWeight: 700, fontSize: "14px" }}>
              {rainfallMm === 0 ? "0 mm (Auto Open-Meteo)" : `${rainfallMm} mm`}
            </span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <label style={LABEL_STYLE}>SKALA KERAMAIAN EVENT LEGACY (0 - 5)</label>
            <input
              type="range"
              min="0"
              max="5"
              value={eventScale}
              onChange={(e) => setEventScale(Number(e.target.value))}
              style={{ flex: 1, accentColor: "#2dd4a8", cursor: "pointer" }}
            />
            <span style={{ color: "#ffffff", fontWeight: 700, fontSize: "14px" }}>
              {eventScale === 0 ? "Level 0 (Tanpa Tambahan Event Manual)" : `Level ${eventScale} (+${eventScale * 20}.000 jiwa asumsi)`}
            </span>
          </div>
        </div>
      </div>

      {error && (
        <div
          style={{
            marginTop: 20,
            color: "#fca5a5",
            fontSize: 13,
            background: "rgba(239,68,68,0.1)",
            padding: "10px 14px",
            borderRadius: "8px",
            border: "1px solid rgba(239,68,68,0.2)",
          }}
        >
          {error}
        </div>
      )}

      <div style={{ marginTop: 24, display: "flex", justifyContent: "flex-end" }}>
        <button
          onClick={onPredict}
          disabled={isLoading}
          className="btn btn-primary"
          style={{
            borderRadius: "9999px",
            padding: "10px 24px",
            opacity: isLoading ? 0.7 : 1,
          }}
        >
          {isLoading ? "Menjalankan Prediksi..." : "Jalankan Prediksi AI"}
        </button>
      </div>
    </div>
  );
}
