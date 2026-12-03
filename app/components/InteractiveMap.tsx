"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import type * as LeafletTypes from "leaflet";
import {
  MapPin,
  AlertTriangle,
  Activity,
  Layers,
  RefreshCw,
  Maximize2,
  Minimize2,
  ZoomIn,
  ZoomOut,
  Sun,
  Cloud,
  CloudRain,
  CloudLightning,
  CloudSnow,
  X,
} from "lucide-react";

type LeafletModule = typeof import("leaflet");

interface MapMarker {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  riskStatus?: string;
  volumeTon?: number;
  city?: string;
  zone?: string;
}

interface MapSummary {
  totalAreas: number;
  highRisk?: number;
  mediumRisk?: number;
}

interface MapData {
  markers: MapMarker[];
  summary: MapSummary;
}

interface WeatherDailyData {
  time: string[];
  temperature_2m_max: number[];
  temperature_2m_min: number[];
  weathercode: number[];
  precipitation_sum: number[];
}

function useLeaflet(): LeafletModule | null {
  const [leafletLib, setLeafletLib] = useState<LeafletModule | null>(null);

  useEffect(() => {
    let active = true;
    import("leaflet").then((mod) => {
      if (active) setLeafletLib((mod.default || mod) as LeafletModule);
    });
    return () => {
      active = false;
    };
  }, []);

  return leafletLib;
}

function getMarkerColor(riskStatus?: string): string {
  const r = (riskStatus || "").toUpperCase();
  if (r === "HIGH" || r === "CRITICAL" || r === "KRITIS") return "#ef4444";
  if (r === "MEDIUM" || r === "WARNING" || r === "WASPADA") return "#f59e0b";
  return "#10b981";
}

function createIcon(L: LeafletModule, name: string, riskStatus?: string, isSelected?: boolean) {
  const color = getMarkerColor(riskStatus);
  const dotSize = isSelected ? 15 : 11;
  const containerWidth = 92;

  return L.divIcon({
    className: "custom-map-marker",
    iconSize: [containerWidth, 36],
    iconAnchor: [containerWidth / 2, dotSize / 2],
    popupAnchor: [0, -dotSize],
    html: `
      <div style="
        width:${containerWidth}px;
        display:flex;
        flex-direction:column;
        align-items:center;
        gap:4px;
      ">
        <span style="
          display:block;
          width:${dotSize}px;
          height:${dotSize}px;
          border-radius:50%;
          background:${color};
          border:2px solid ${isSelected ? "#ffffff" : "#0f172a"};
          box-shadow:0 1px 4px rgba(0,0,0,0.45);
          flex-shrink:0;
        "></span>
        <span style="
          color:#ffffff;
          background:rgba(9,19,34,0.82);
          padding:1px 5px;
          border-radius:4px;
          font-size:10px;
          font-weight:${isSelected ? 700 : 600};
          font-family:Inter,system-ui,sans-serif;
          white-space:nowrap;
          border:1px solid ${isSelected ? color : "rgba(255,255,255,0.16)"};
          line-height:1.25;
        ">${name}</span>
      </div>
    `,
  });
}

interface InteractiveMapProps {
  onSelectLocation?: (locationName: string) => void;
  selectedLocation?: string;
}

export default function InteractiveMap({ onSelectLocation, selectedLocation }: InteractiveMapProps) {
  const [mapData, setMapData] = useState<MapData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [weatherData, setWeatherData] = useState<WeatherDailyData | null>(null);
  const [weatherFallback, setWeatherFallback] = useState(false);
  const [isWeatherLoading, setIsWeatherLoading] = useState(false);
  const [showWeather, setShowWeather] = useState(false);

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<LeafletTypes.Map | null>(null);
  const markersLayerRef = useRef<LeafletTypes.LayerGroup | null>(null);

  const L = useLeaflet();

  // Keyboard Escape closes floating weather card or fullscreen map (R-26 / R-32)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (showWeather) setShowWeather(false);
        else if (isFullscreen) {
          setIsFullscreen(false);
          setTimeout(() => mapInstanceRef.current?.invalidateSize(), 250);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showWeather, isFullscreen]);

  const loadMapFromApi = useCallback(async () => {
    const res = await fetch("/api/map");
    if (!res.ok) throw new Error("Gagal memuat data peta");
    const result = (await res.json()) as { status: string; data?: MapData; message?: string };
    if (result.status === "success" && result.data) {
      return result.data;
    }
    throw new Error(result.message || "Error tidak diketahui");
  }, []);

  const handleRefreshMap = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await loadMapFromApi();
      setMapData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat data peta");
    } finally {
      setIsLoading(false);
    }
  }, [loadMapFromApi]);

  useEffect(() => {
    let active = true;
    loadMapFromApi()
      .then((data) => {
        if (active) {
          setMapData(data);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Gagal memuat data peta");
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [loadMapFromApi]);

  const loadWeatherForMarker = useCallback(async (marker: MapMarker) => {
    setIsWeatherLoading(true);
    setWeatherFallback(false);
    setShowWeather(true);
    try {
      const res = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${marker.latitude}&longitude=${marker.longitude}&daily=temperature_2m_max,temperature_2m_min,weathercode,precipitation_sum&timezone=auto`,
        { signal: AbortSignal.timeout(4500) }
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as { daily?: WeatherDailyData };
      if (data?.daily) {
        setWeatherData(data.daily);
      } else {
        throw new Error("Format Open-Meteo kosong");
      }
    } catch (err) {
      console.warn("Open-Meteo fallback di peta:", err);
      const days = Array.from({ length: 7 }, (_, i) => {
        const d = new Date(Date.now() + i * 86400000);
        return d.toISOString().slice(0, 10);
      });
      setWeatherData({
        time: days,
        temperature_2m_max: Array(7).fill(32),
        temperature_2m_min: Array(7).fill(25),
        weathercode: Array(7).fill(3),
        precipitation_sum: Array(7).fill(8.0),
      });
      setWeatherFallback(true);
    } finally {
      setIsWeatherLoading(false);
    }
  }, []);

  function getWeatherIcon(code: number) {
    if (code === 0 || code === 1) return <Sun size={15} color="#f59e0b" />;
    if (code === 2 || code === 3) return <Cloud size={15} color="#94a3b8" />;
    if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return <CloudRain size={15} color="#38bdf8" />;
    if (code >= 71 && code <= 77) return <CloudSnow size={15} color="#cbd5e1" />;
    if (code >= 95) return <CloudLightning size={15} color="#a855f7" />;
    return <Cloud size={15} color="#94a3b8" />;
  }

  function getWeatherDesc(code: number) {
    if (code === 0) return "Cerah";
    if (code === 1 || code === 2 || code === 3) return "Berawan";
    if (code === 45 || code === 48) return "Berkabut";
    if (code >= 51 && code <= 55) return "Gerimis";
    if (code >= 61 && code <= 65) return "Hujan";
    if (code >= 71 && code <= 75) return "Salju";
    if (code >= 80 && code <= 82) return "Hujan Deras";
    if (code >= 95) return "Badai Petir";
    return "Berawan";
  }

  useEffect(() => {
    if (!L || !mapContainerRef.current || mapInstanceRef.current) return;

    if (!document.getElementById("leaflet-css")) {
      const link = document.createElement("link");
      link.id = "leaflet-css";
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(link);
    }

    const map = L.map(mapContainerRef.current, {
      center: [-6.2, 106.85],
      zoom: 11,
      zoomControl: false,
      attributionControl: false,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      subdomains: ["a", "b", "c"],
      className: "map-tiles-dark",
    }).addTo(map);

    L.control
      .attribution({ position: "bottomleft", prefix: false })
      .addAttribution(
        '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>'
      )
      .addTo(map);

    mapInstanceRef.current = map;
    markersLayerRef.current = L.layerGroup().addTo(map);

    return () => {
      try {
        map.remove();
      } catch (err) {
        console.error("Leaflet cleanup error:", err);
      }
      mapInstanceRef.current = null;
      markersLayerRef.current = null;
    };
  }, [L]);

  useEffect(() => {
    if (!L || !mapInstanceRef.current || !markersLayerRef.current || !mapData) return;

    const map = mapInstanceRef.current;
    const markersLayer = markersLayerRef.current;
    markersLayer.clearLayers();

    if (mapData.markers.length === 0) return;

    const bounds: [number, number][] = [];

    mapData.markers.forEach((marker) => {
      const icon = createIcon(L, marker.name, marker.riskStatus, marker.name === selectedLocation);
      const leafletMarker = L.marker([marker.latitude, marker.longitude], { icon });

      leafletMarker.on("click", () => {
        if (onSelectLocation) onSelectLocation(marker.name);
        void loadWeatherForMarker(marker);
      });

      leafletMarker.addTo(markersLayer);
      bounds.push([marker.latitude, marker.longitude]);
    });

    if (bounds.length > 0) {
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 12 });
    }
  }, [L, mapData, selectedLocation, onSelectLocation, loadWeatherForMarker]);

  const handleZoomIn = () => mapInstanceRef.current?.zoomIn();
  const handleZoomOut = () => mapInstanceRef.current?.zoomOut();
  const handleRecenter = () => {
    if (!mapInstanceRef.current || !mapData?.markers.length) return;
    const bounds: [number, number][] = mapData.markers.map((m) => [m.latitude, m.longitude]);
    mapInstanceRef.current.fitBounds(bounds, { padding: [40, 40], maxZoom: 12 });
  };

  const toggleFullscreen = () => {
    setIsFullscreen((prev) => !prev);
    setTimeout(() => {
      mapInstanceRef.current?.invalidateSize();
      handleRecenter();
    }, 280);
  };

  return (
    <div
      className={`interactive-map-card ${isFullscreen ? "interactive-map-fullscreen" : ""}`}
      style={{
        position: isFullscreen ? "fixed" : "relative",
        inset: isFullscreen ? 0 : undefined,
        zIndex: isFullscreen ? 1000 : undefined,
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Bar Header Solid di Atas Peta (Tidak Pernah Bertabrakan dengan Tombol Zoom!) */}
      <div className="interactive-map-topbar">
        <div>
          <h2
            style={{
              fontSize: 15,
              fontWeight: 700,
              color: "var(--text-heading)",
              margin: 0,
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <Activity size={16} style={{ color: "var(--accent-green)" }} />
            Peta 44 Kecamatan DKI Jakarta
          </h2>
          <p style={{ fontSize: 12, color: "var(--text-secondary)", margin: "2px 0 0" }}>
            Klik titik kecamatan untuk menyaring tabel jadwal &amp; melihat prakiraan cuaca Open-Meteo 7 hari.
          </p>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
          {selectedLocation && (
            <span className="badge badge-info">Aktif: {selectedLocation}</span>
          )}
          {mapData && (
            <span className="badge badge-success">
              <Layers size={12} /> {mapData.summary.totalAreas} Kecamatan
            </span>
          )}
        </div>
      </div>

      <div
        className="interactive-map-wrapper"
        style={{
          height: isFullscreen ? "calc(100dvh - 64px)" : 340,
          width: "100%",
        }}
      >
        <div
          ref={mapContainerRef}
          id="interactive-map"
          style={{ width: "100%", height: "100%", background: "var(--bg-card)" }}
        />

        {isLoading && (
          <div className="map-loading-overlay">
            <div className="map-loading-spinner" />
            <span style={{ color: "var(--text-secondary)", fontSize: 13, marginTop: 10 }}>
              Memuat koordinat 44 kecamatan...
            </span>
          </div>
        )}

        {error && !isLoading && (
          <div className="map-loading-overlay">
            <AlertTriangle size={26} style={{ color: "var(--accent-coral)" }} />
            <span style={{ color: "var(--accent-coral)", fontSize: 13, marginTop: 8 }}>{error}</span>
            <button type="button" className="btn btn-sm" onClick={handleRefreshMap} style={{ marginTop: 12 }}>
              <RefreshCw size={14} /> Coba Lagi
            </button>
          </div>
        )}

        <div className="map-zoom-controls">
          <button type="button" className="map-zoom-btn" onClick={handleZoomIn} aria-label="Perbesar peta" title="Perbesar">
            <ZoomIn size={16} />
          </button>
          <button type="button" className="map-zoom-btn" onClick={handleZoomOut} aria-label="Perkecil peta" title="Perkecil">
            <ZoomOut size={16} />
          </button>
          <div style={{ height: 1, background: "var(--border-primary)", margin: "2px 4px" }} />
          <button type="button" className="map-zoom-btn" onClick={handleRecenter} aria-label="Pusatkan peta Jakarta" title="Pusatkan Peta">
            <MapPin size={16} />
          </button>
          <button
            type="button"
            className="map-zoom-btn"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? "Keluar layar penuh" : "Buka layar penuh"}
            title={isFullscreen ? "Keluar Layar Penuh" : "Layar Penuh"}
          >
            {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </button>
        </div>

        <button
          type="button"
          className="map-refresh-btn"
          onClick={handleRefreshMap}
          disabled={isLoading}
          aria-label="Muat ulang data peta"
          title="Muat ulang data peta"
        >
          <RefreshCw size={14} className={isLoading ? "map-spin" : ""} />
        </button>
      </div>

      {selectedLocation &&
        weatherData &&
        showWeather &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-label={`Prakiraan cuaca 7 hari untuk ${selectedLocation}`}
            style={{
              position: "fixed",
              bottom: 16,
              right: 16,
              zIndex: 9999,
              background: "var(--bg-card)",
              border: "1px solid var(--border-light)",
              borderRadius: "var(--radius-lg)",
              padding: 15,
              boxShadow: "var(--shadow-elevated)",
              width: 315,
              maxWidth: "calc(100vw - 32px)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <h3 style={{ fontSize: 13.5, fontWeight: 700, color: "var(--text-heading)", margin: 0 }}>
                Prakiraan Cuaca 7 Hari
              </h3>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span className="badge badge-success">{selectedLocation}</span>
                <button
                  type="button"
                  aria-label="Tutup prakiraan cuaca"
                  onClick={() => setShowWeather(false)}
                  style={{
                    background: "none",
                    border: "1px solid var(--border-primary)",
                    borderRadius: 6,
                    color: "var(--text-secondary)",
                    cursor: "pointer",
                    width: 28,
                    height: 28,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <X size={14} />
                </button>
              </div>
            </div>

            {weatherFallback && (
              <div
                style={{
                  background: "var(--banner-warn-bg)",
                  border: "1px solid var(--banner-warn-border)",
                  color: "var(--banner-warn-title)",
                  fontSize: 11,
                  padding: "6px 8px",
                  borderRadius: 6,
                  marginBottom: 8,
                }}
              >
                Mode Fallback Cuaca: Open-Meteo tidak merespons, memakai asumsi musiman (8 mm).
              </div>
            )}

            {isWeatherLoading ? (
              <div style={{ padding: "18px 0", textAlign: "center", color: "var(--text-muted)", fontSize: 12 }}>
                Memuat cuaca...
              </div>
            ) : (
              (() => {
                const rains = weatherData.precipitation_sum?.slice(0, 7) || [];
                const totalRain = rains.reduce((a: number, b: number) => a + b, 0);
                const avgRain = totalRain / 7;
                const isWet = totalRain > 20;

                return (
                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    <div
                      style={{
                        background: isWet ? "var(--banner-info-bg)" : "var(--banner-warn-bg)",
                        border: `1px solid ${isWet ? "var(--banner-info-border)" : "var(--banner-warn-border)"}`,
                        borderRadius: 6,
                        padding: "8px 10px",
                        marginBottom: 2,
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <div>
                        <div style={{ fontSize: 10, color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 700 }}>
                          Ringkasan 7 Hari ({weatherFallback ? "Fallback" : "Open-Meteo"})
                        </div>
                        <div className="tabular-nums" style={{ fontSize: 12, fontWeight: 600, color: "var(--text-heading)", marginTop: 2 }}>
                          Total: {totalRain.toFixed(1)} mm · Rata2: {avgRain.toFixed(1)} mm/hr
                        </div>
                      </div>
                      <span className={`badge ${isWet ? "badge-info" : "badge-warning"}`}>
                        {isWet ? "BASAH" : "KERING"}
                      </span>
                    </div>

                    {weatherData.time?.slice(0, 7).map((time: string, idx: number) => {
                      const date = new Date(time);
                      const dayName = date.toLocaleDateString("id-ID", { weekday: "short" });
                      const maxTemp = weatherData.temperature_2m_max[idx];
                      const minTemp = weatherData.temperature_2m_min[idx];
                      const code = weatherData.weathercode[idx];
                      const rain = weatherData.precipitation_sum[idx];

                      return (
                        <div
                          key={idx}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            padding: "5px 9px",
                            background: "var(--bg-input)",
                            borderRadius: 6,
                          }}
                        >
                          <div style={{ display: "flex", alignItems: "center", gap: 10, width: 82 }}>
                            <span style={{ color: "var(--text-secondary)", fontSize: 11.5, fontWeight: 600, width: 32 }}>
                              {dayName}
                            </span>
                            {getWeatherIcon(code)}
                          </div>
                          <div style={{ flex: 1, color: "var(--text-primary)", fontSize: 11.5 }}>
                            {getWeatherDesc(code)}
                          </div>
                          <div className="tabular-nums" style={{ display: "flex", alignItems: "center", gap: 8, width: 92, justifyContent: "flex-end" }}>
                            {rain > 0 && <span style={{ color: "var(--accent-blue)", fontSize: 10.5 }}>{rain}mm</span>}
                            <div style={{ display: "flex", gap: 4, fontSize: 11.5, fontWeight: 600 }}>
                              <span style={{ color: "var(--text-heading)" }}>{Math.round(maxTemp)}°</span>
                              <span style={{ color: "var(--text-muted)" }}>{Math.round(minTemp)}°</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })()
            )}
          </div>,
          document.body
        )}
    </div>
  );
}
