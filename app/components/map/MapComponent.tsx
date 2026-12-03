"use client";

import { useEffect, useSyncExternalStore } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { AutopilotLocation } from "@/app/lib/types";

const DefaultIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  tooltipAnchor: [16, -28],
  shadowSize: [41, 41],
});

L.Marker.prototype.options.icon = DefaultIcon;

const createCustomIcon = (color: string, isSelected: boolean) => {
  const size = isSelected ? 20 : 14;
  const anchor = size / 2;
  return L.divIcon({
    className: "custom-marker",
    html: `
      <div style="
        background-color: ${color};
        width: ${size}px;
        height: ${size}px;
        border-radius: 50%;
        border: ${isSelected ? "3px solid #ffffff" : "2px solid #0f172a"};
        box-shadow: ${isSelected ? `0 0 0 4px ${color}55` : "0 1px 4px rgba(0,0,0,0.45)"};
      "></div>
    `,
    iconSize: [size, size],
    iconAnchor: [anchor, anchor],
  });
};

function ChangeView({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom, map]);
  return null;
}

const emptySubscribe = () => () => {};

interface MapComponentProps {
  locations: AutopilotLocation[];
  selectedLocation?: string | null;
  onSelectLocation?: (locationName: string) => void;
}

export default function MapComponent({
  locations,
  selectedLocation,
  onSelectLocation,
}: MapComponentProps) {
  const isMounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  if (!isMounted) {
    return (
      <div
        style={{
          height: 460,
          width: "100%",
          background: "var(--bg-input)",
          borderRadius: "var(--radius-md)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "var(--text-muted)",
          fontSize: 13,
        }}
      >
        Memuat Peta...
      </div>
    );
  }

  const activeLoc = selectedLocation
    ? locations.find((l) => l.location === selectedLocation)
    : locations[0];

  const center: [number, number] =
    activeLoc?.latitude && activeLoc?.longitude
      ? [activeLoc.latitude, activeLoc.longitude]
      : [-6.2, 106.8456];

  const zoom = selectedLocation && activeLoc?.latitude ? 12 : 11;

  return (
    <MapContainer
      center={center}
      zoom={zoom}
      style={{ height: "460px", width: "100%", zIndex: 1 }}
    >
      <ChangeView center={center} zoom={zoom} />
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        className="map-tiles-dark"
      />
      {locations.map((loc) => {
        if (!loc.latitude || !loc.longitude) return null;

        let markerColor = "#10b981";
        const s = (loc.status || "").toUpperCase();
        if (s === "CRITICAL" || s === "KRITIS" || s === "DANGER") markerColor = "#ef4444";
        else if (s === "WARNING" || s === "WASPADA" || s === "SEDANG") markerColor = "#f59e0b";

        const isSelected = selectedLocation === loc.location;

        return (
          <Marker
            key={loc.location}
            position={[loc.latitude, loc.longitude]}
            icon={createCustomIcon(markerColor, isSelected)}
            eventHandlers={{
              click: () => onSelectLocation?.(loc.location),
            }}
          >
            <Popup>
              <div style={{ color: "#0f172a", minWidth: 165 }}>
                <h3 style={{ margin: "0 0 4px 0", fontSize: 14, fontWeight: 700 }}>
                  {loc.location}
                </h3>
                <p style={{ margin: "0 0 6px 0", fontSize: 12, color: "#475569" }}>{loc.city}</p>
                <div style={{ borderTop: "1px solid #cbd5e1", paddingTop: 6, fontSize: 12 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                    <span>Volume:</span> <strong>{loc.volume_ton} Ton</strong>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                    <span>Armada:</span> <strong>{loc.trucks} Truk</strong>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span>Status:</span> <strong>{loc.status}</strong>
                  </div>
                </div>
              </div>
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
}
