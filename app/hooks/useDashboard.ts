"use client";

import { useState, useEffect, useMemo } from "react";
import { fetchPrediction, fetchAreas } from "@/services/wasteService";
import type { AreaItem, PredictApiResponse, PredictionDailyResult } from "@/app/lib/types";
import { toast } from "sonner";

function getTodayIsoWib(): string {
  const wib = new Date(Date.now() + 7 * 60 * 60 * 1000);
  return wib.toISOString().slice(0, 10);
}

export function useDashboard(initialLocation = "Cakung") {
  const [areas, setAreas] = useState<AreaItem[]>([]);
  const [location, setLocation] = useState(initialLocation);
  const [forecastDays, setForecastDays] = useState(7);
  const [startDate, setStartDate] = useState(getTodayIsoWib);
  const [rainfallMm, setRainfallMm] = useState(0);
  const [eventScale, setEventScale] = useState(0);
  const [granularity, setGranularity] = useState("daily");
  const [modelType, setModelType] = useState("gradient_boosting");

  const [predictionData, setPredictionData] = useState<PredictApiResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const areaData = await fetchAreas();
        if (areaData && areaData.length > 0) {
          setAreas(areaData);
          const hasPreferred = areaData.find((a) => a.name === initialLocation);
          const hasCakung = areaData.find((a) => a.name === "Cakung");
          setLocation(hasPreferred ? initialLocation : hasCakung ? "Cakung" : areaData[0].name);
        }
      } catch (err) {
        console.error("Initial areas error:", err);
      }
    };
    void loadInitialData();
  }, [initialLocation]);

  const handlePredict = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await fetchPrediction({
        location,
        forecast_days: forecastDays,
        start_date: startDate,
        rainfall_mm: rainfallMm,
        event_scale: eventScale,
        granularity,
        model_type: modelType,
      });
      setPredictionData(result);
    } catch (err) {
      console.error("Prediction error:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Gagal memuat data prediksi. Pastikan backend API aktif."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const generateNewReport = async () => {
    try {
      if (!predictionData?.data?.prediction_results) {
        toast.warning("Belum ada data prediksi untuk diekspor. Jalankan prediksi terlebih dahulu.");
        return;
      }

      const results = predictionData.data.prediction_results;
      const logistics = predictionData.data.logistics_plan;
      const loc = predictionData.data.location || location;

      const reportData = results.map((log: PredictionDailyResult, index: number) => {
        const volume = log.total_volume_ton || 0;
        const recommendedTrucks =
          log.recommended_trucks || (logistics?.trucks_needed ?? Math.max(1, Math.ceil(volume / 6)));
        const calculatedStaff = logistics?.manpower ?? recommendedTrucks * 3;
        const manHours = logistics?.estimated_duration_hours ?? calculatedStaff * 8;

        return {
          "Hari ke-": index + 1,
          Tanggal: log.date || "-",
          Kecamatan: loc,
          "Total Volume (Ton - Data Simulasi)": volume,
          "Organik (Ton)": log.organic_waste_ton || 0,
          "Plastik (Ton)": log.plastic_waste_ton || 0,
          "Kertas (Ton)": log.paper_waste_ton || 0,
          "Kaca (Ton)": log.glass_waste_ton || 0,
          "Logam (Ton)": log.metal_waste_ton || 0,
          "Tekstil (Ton)": log.textile_waste_ton || 0,
          "Lainnya (Ton)": log.other_waste_ton || 0,
          "Rekomendasi Truk": recommendedTrucks,
          "Estimasi Kru (Orang)": calculatedStaff,
          "Jam Kerja": manHours,
          "Status Risiko": log.risk_status || "-",
          "Keterangan Event": log.event_info || "-",
        };
      });

      const XLSX = await import("xlsx");
      const worksheet = XLSX.utils.json_to_sheet(reportData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Simulasi Prediksi AI");
      XLSX.writeFile(workbook, `Aeterna_Simulasi_${loc.replace(/\s+/g, "_")}_${Date.now()}.xlsx`);
      toast.success("File Excel simulasi berhasil diunduh.");
    } catch (excelErr) {
      console.error("Gagal export excel:", excelErr);
      toast.error("Gagal mengunduh laporan Excel.");
    }
  };

  const wasteBreakdown = useMemo(() => {
    if (!predictionData) return [];
    const allResults: PredictionDailyResult[] = predictionData.data?.prediction_results ?? [];
    if (allResults.length === 0) return [];

    const sum = (key: keyof PredictionDailyResult) =>
      parseFloat(
        allResults.reduce((acc, r) => acc + (Number(r[key]) || 0), 0).toFixed(2)
      );

    return [
      { name: "Organik", value: sum("organic_waste_ton"), color: "#2dd4a8" },
      { name: "Plastik", value: sum("plastic_waste_ton"), color: "#38bdf8" },
      { name: "Kertas", value: sum("paper_waste_ton"), color: "#94a3b8" },
      { name: "Kaca", value: sum("glass_waste_ton"), color: "#fcd34d" },
      { name: "Logam", value: sum("metal_waste_ton"), color: "#f87171" },
      { name: "Tekstil", value: sum("textile_waste_ton"), color: "#a78bfa" },
      { name: "Lainnya", value: sum("other_waste_ton"), color: "#f472b6" },
    ].filter((item) => item.value > 0);
  }, [predictionData]);

  const riskDonutData = useMemo(() => {
    const score = predictionData?.confidence_score ? Math.round(predictionData.confidence_score * 100) : 90;
    return [
      { name: "Skor Simulasi", value: score, color: "#2dd4a8" },
      { name: "Ketidakpastian", value: Math.max(0, 100 - score), color: "#1e3048" },
    ];
  }, [predictionData]);

  const riskStatusText = useMemo(() => {
    const allResults: PredictionDailyResult[] = predictionData?.data?.prediction_results ?? [];
    if (allResults.length === 0) return "AMAN";
    const priority: Record<string, number> = {
      CRITICAL: 5,
      KRITIS: 5,
      HIGH: 4,
      WARNING: 3,
      WASPADA: 3,
      MEDIUM: 2,
      SAFE: 1,
      AMAN: 1,
      LOW: 0,
    };
    const worst = allResults.reduce((currWorst, r) => {
      const w = priority[r.risk_status || ""] ?? -1;
      const b = priority[currWorst?.risk_status || ""] ?? -1;
      return w > b ? r : currWorst;
    }, allResults[0]);
    return worst?.risk_status || "SAFE";
  }, [predictionData]);

  const totalVolume = useMemo(() => {
    const allResults: PredictionDailyResult[] = predictionData?.data?.prediction_results ?? [];
    return parseFloat(
      allResults.reduce((acc, r) => acc + (r.total_volume_ton ?? 0), 0).toFixed(2)
    );
  }, [predictionData]);

  const staffCount = predictionData?.data?.logistics_plan?.manpower ?? 0;
  const manHours = predictionData?.data?.logistics_plan?.estimated_duration_hours ?? 0;
  const recommendedTrucks = predictionData?.data?.logistics_plan?.trucks_needed ?? 0;

  return {
    areas,
    location,
    setLocation,
    forecastDays,
    setForecastDays,
    startDate,
    setStartDate,
    rainfallMm,
    setRainfallMm,
    eventScale,
    setEventScale,
    granularity,
    setGranularity,
    modelType,
    setModelType,
    predictionData,
    isLoading,
    error,
    handlePredict,
    generateNewReport,
    wasteBreakdown,
    riskDonutData,
    riskStatusText,
    totalVolume,
    staffCount,
    manHours,
    recommendedTrucks,
  };
}
