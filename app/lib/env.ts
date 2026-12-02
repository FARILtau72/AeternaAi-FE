/** Normalisasi environment variable server-side untuk lokal, Docker, dan Vercel. */

export const DEFAULT_LOCAL_API_URL = "http://127.0.0.1:8000";
export const DEFAULT_HF_API_URL = "https://alamdieng-waste-prediction-api.hf.space";

export type BackendUrlSource = "env" | "vercel_hf_fallback" | "local_default";

export function stripWrappingQuotes(value?: string | null): string {
  if (!value) return "";
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

function isLocalhostUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return parsed.hostname === "127.0.0.1" || parsed.hostname === "localhost" || parsed.hostname === "0.0.0.0";
  } catch {
    return /^(https?:\/\/)?(127\.0\.0\.1|localhost|0\.0\.0\.0)(:|\/|$)/i.test(rawUrl);
  }
}

export function resolveBackendConfig(): {
  baseUrl: string;
  apiKey: string;
  source: BackendUrlSource;
  targetHost: string;
} {
  const isVercel = Boolean(process.env.VERCEL);
  const envApiUrl = stripWrappingQuotes(process.env.API_URL);
  const apiKey = stripWrappingQuotes(process.env.API_KEY);

  let rawUrl = envApiUrl;
  let source: BackendUrlSource = "env";

  if (!rawUrl) {
    rawUrl = isVercel ? DEFAULT_HF_API_URL : DEFAULT_LOCAL_API_URL;
    source = isVercel ? "vercel_hf_fallback" : "local_default";
  } else if (isVercel && isLocalhostUrl(rawUrl)) {
    // Hindari ECONNREFUSED di Vercel Serverless apabila .env lokal ikut tersalin.
    rawUrl = DEFAULT_HF_API_URL;
    source = "vercel_hf_fallback";
  }

  let baseUrl = rawUrl.replace(/\/+$/, "");
  let targetHost = baseUrl;
  try {
    const parsed = new URL(rawUrl);
    baseUrl = parsed.origin;
    targetHost = parsed.host;
  } catch {
    // Pertahankan fallback string yang sudah dibersihkan.
  }

  return { baseUrl, apiKey, source, targetHost };
}

