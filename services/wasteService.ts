import type {
  AreaItem,
  AutopilotResponse,
  HealthResponse,
  OperationalPlanResponse,
  PredictApiResponse,
} from "@/app/lib/types";
import type { OperationalPlanRequestPayload, PredictPayload } from "@/app/lib/waste-api";

export const fetchAreas = async (): Promise<AreaItem[]> => {
  const res = await fetch("/api/areas", {
    method: "GET",
    headers: { "Content-Type": "application/json" },
    cache: "no-store",
  });

  if (!res.ok) throw new Error("Gagal mengambil daftar 44 kecamatan dari server");

  const result = (await res.json()) as { status: string; data?: AreaItem[]; message?: string };
  if (result.status === "success" && result.data) {
    return result.data;
  }
  throw new Error(result.message || "Gagal memuat data lokasi");
};

export interface ClientPredictInput {
  location: string;
  forecast_days: number;
  start_date: string;
  rainfall_mm: number;
  event_scale: number;
  jumlah_jiwa?: number;
  granularity: string;
  model_type: string;
}

export const fetchPrediction = async (payload: ClientPredictInput): Promise<PredictApiResponse> => {
  const mappedPayload: PredictPayload = {
    locationName: payload.location,
    forecast_days: payload.forecast_days,
    start_date: payload.start_date,
    rainfall_mm: payload.rainfall_mm,
    event_scale: payload.event_scale,
    jumlah_jiwa: payload.jumlah_jiwa,
    granularity: payload.granularity as "daily" | "hourly",
    model_type: payload.model_type as "chronos" | "gradient_boosting",
  };

  const res = await fetch("/api/waste", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(mappedPayload),
    cache: "no-store",
  });

  if (!res.ok) {
    const errBody = (await res.json().catch(() => ({}))) as { message?: string };
    throw new Error(errBody.message || "Gagal mengambil data prediksi dari server");
  }

  const result = (await res.json()) as PredictApiResponse & { message?: string };
  if (result.status === "success") {
    return result;
  }
  throw new Error(result.message || "Prediksi gagal dijalankan");
};

export const fetchOperationalPlan = async (
  payload: OperationalPlanRequestPayload
): Promise<OperationalPlanResponse> => {
  const res = await fetch("/api/plan", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    cache: "no-store",
  });

  if (!res.ok) {
    const errBody = (await res.json().catch(() => ({}))) as { message?: string };
    throw new Error(errBody.message || "Gagal menyusun rencana operasional armada");
  }

  return (await res.json()) as OperationalPlanResponse;
};

export const downloadOperationalPlanCsv = async (
  payload: OperationalPlanRequestPayload
): Promise<void> => {
  const res = await fetch("/api/plan/csv", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    cache: "no-store",
  });

  if (!res.ok) {
    const errBody = (await res.json().catch(() => ({}))) as { message?: string };
    throw new Error(errBody.message || "Gagal mengekspor CSV rencana armada");
  }

  const blob = await res.blob();
  const disposition = res.headers.get("content-disposition") || "";
  const match = disposition.match(/filename=([^\s;]+)/i);
  const filename = match?.[1]?.replace(/"/g, "") || "rencana_armada_aeterna.csv";

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
};

export const fetchAutopilotData = async (): Promise<AutopilotResponse> => {
  const res = await fetch("/api/autopilot", {
    method: "GET",
    headers: { "Content-Type": "application/json" },
    cache: "no-store",
  });

  if (!res.ok) {
    const errBody = (await res.json().catch(() => ({}))) as { message?: string };
    throw new Error(errBody.message || "Gagal mengambil data Autopilot dari server");
  }

  return (await res.json()) as AutopilotResponse;
};

export const fetchSystemHealth = async (): Promise<HealthResponse> => {
  const res = await fetch("/api/health", {
    method: "GET",
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Health endpoint HTTP ${res.status}`);
  }
  return (await res.json()) as HealthResponse;
};

export const fetchAllReports = async (): Promise<Record<string, unknown>[]> => {
  const res = await fetch("/api/reports", {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  });

  if (!res.ok) throw new Error("Gagal mengambil data laporan dari server");

  const result = (await res.json()) as {
    status: string;
    data?: Record<string, unknown>[];
    message?: string;
  };
  if (result.status === "success" && result.data) {
    return result.data;
  }
  throw new Error(result.message || "Gagal memuat laporan");
};
