"use client";

import { Play, Settings } from "lucide-react";
import { JAKARTA_KECAMATAN_LIST } from "@/app/lib/kecamatan-registry";
import type { AreaItem } from "@/app/lib/types";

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
  const areaOptions =
    areas.length > 0
      ? areas
      : JAKARTA_KECAMATAN_LIST.map((k, i) => ({ id: i + 1, name: k.name }));

  return (
    <section id="prediction-parameters" className="card" aria-label="Parameter simulasi detail kecamatan">
      <div
        className="card-header"
        style={{
          paddingBottom: 14,
          marginBottom: 18,
          borderBottom: "1px solid var(--border-primary)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Settings size={18} style={{ color: "var(--accent-green)" }} />
          <h2 className="card-title">Parameter Prediksi Detail Kecamatan</h2>
        </div>
        <span className="badge badge-info">Endpoint /api/v1/predict · Data Simulasi</span>
      </div>

      {/* Baris 1: 4 Input Utama Simetris */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" style={{ marginBottom: 16 }}>
        <div className="form-field">
          <label htmlFor="pred-kecamatan" className="form-label">Kecamatan Target</label>
          <select
            id="pred-kecamatan"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="form-select"
          >
            {areaOptions.map((area) => (
              <option key={area.id ?? area.name} value={area.name}>
                {area.name}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="pred-tanggal" className="form-label">Tanggal Mulai</label>
          <input
            id="pred-tanggal"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="form-input"
          />
        </div>

        <div className="form-field">
          <label htmlFor="pred-model" className="form-label">Model AI (Data Simulasi)</label>
          <select
            id="pred-model"
            value={modelType}
            onChange={(e) => setModelType(e.target.value)}
            className="form-select"
          >
            <option value="gradient_boosting">Stacking Regressor / GBR (Utama)</option>
            <option value="chronos">Chronos-T5 Tiny (Opsional Server)</option>
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="pred-granularity" className="form-label">Granularitas Waktu</label>
          <select
            id="pred-granularity"
            value={granularity}
            onChange={(e) => setGranularity(e.target.value)}
            className="form-select"
          >
            <option value="daily">Harian (Daily)</option>
            <option value="hourly">Per Jam (Hourly)</option>
          </select>
        </div>
      </div>

      {/* Baris 2: 3 Kartu Slider Simetris */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
        <div
          style={{
            background: "var(--surface-subtle)",
            border: "1px solid var(--border-primary)",
            borderRadius: "var(--radius-md)",
            padding: "14px 16px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            gap: 10,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8 }}>
            <label htmlFor="pred-horizon" className="form-label" style={{ margin: 0 }}>
              Horizon Prediksi
            </label>
            <span className="tabular-nums" style={{ color: "var(--text-heading)", fontWeight: 700, fontSize: 14 }}>
              {forecastDays} Hari
            </span>
          </div>
          <input
            id="pred-horizon"
            type="range"
            min="1"
            max="30"
            value={forecastDays}
            onChange={(e) => setForecastDays(Number(e.target.value))}
            style={{ width: "100%", accentColor: "var(--accent-green)", cursor: "pointer" }}
          />
          <span style={{ fontSize: 11.5, color: "var(--text-muted)" }}>Rentang 1 hingga 30 hari ke depan</span>
        </div>

        <div
          style={{
            background: "var(--surface-subtle)",
            border: "1px solid var(--border-primary)",
            borderRadius: "var(--radius-md)",
            padding: "14px 16px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            gap: 10,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8 }}>
            <label htmlFor="pred-rain" className="form-label" style={{ margin: 0 }}>
              Override Curah Hujan
            </label>
            <span className="tabular-nums" style={{ color: "var(--text-heading)", fontWeight: 700, fontSize: 14 }}>
              {rainfallMm === 0 ? "Auto" : `${rainfallMm} mm`}
            </span>
          </div>
          <input
            id="pred-rain"
            type="range"
            min="0"
            max="100"
            step="0.5"
            value={rainfallMm}
            onChange={(e) => setRainfallMm(Number(e.target.value))}
            style={{ width: "100%", accentColor: "var(--accent-green)", cursor: "pointer" }}
          />
          <span style={{ fontSize: 11.5, color: "var(--text-muted)" }}>
            {rainfallMm === 0 ? "0 mm = otomatis prakiraan Open-Meteo" : `Simulasi manual ${rainfallMm} mm/hari`}
          </span>
        </div>

        <div
          style={{
            background: "var(--surface-subtle)",
            border: "1px solid var(--border-primary)",
            borderRadius: "var(--radius-md)",
            padding: "14px 16px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            gap: 10,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8 }}>
            <label htmlFor="pred-event" className="form-label" style={{ margin: 0 }}>
              Skala Event Legacy
            </label>
            <span className="tabular-nums" style={{ color: "var(--text-heading)", fontWeight: 700, fontSize: 14 }}>
              Level {eventScale}
            </span>
          </div>
          <input
            id="pred-event"
            type="range"
            min="0"
            max="5"
            value={eventScale}
            onChange={(e) => setEventScale(Number(e.target.value))}
            style={{ width: "100%", accentColor: "var(--accent-green)", cursor: "pointer" }}
          />
          <span style={{ fontSize: 11.5, color: "var(--text-muted)" }}>
            {eventScale === 0 ? "Tanpa tambahan keramaian manual" : `Asumsi +${(eventScale * 20).toLocaleString("id-ID")}.000 jiwa`}
          </span>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          style={{
            marginTop: 16,
            color: "var(--banner-danger-text)",
            fontSize: 13,
            background: "var(--banner-danger-bg)",
            padding: "10px 14px",
            borderRadius: "var(--radius-md)",
            border: "1px solid var(--banner-danger-border)",
          }}
        >
          {error}
        </div>
      )}

      <div style={{ marginTop: 18, display: "flex", justifyContent: "flex-end" }}>
        <button
          type="button"
          onClick={onPredict}
          disabled={isLoading}
          className="btn btn-primary"
        >
          <Play size={15} />
          {isLoading ? "Menjalankan Prediksi..." : "Jalankan Prediksi AI"}
        </button>
      </div>
    </section>
  );
}
