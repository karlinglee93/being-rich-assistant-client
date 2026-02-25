export type PricePoint = {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
};

export type LatestPriceResponse = {
  ticker: string;
  price: number;
  currency: string | null;
};

export type HistoryResponse = {
  ticker: string;
  start_date: string;
  end_date: string;
  points: PricePoint[];
};

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:8000";

function buildErrorMessage(status: number): string {
  if (status === 400) {
    return "Invalid request. Check ticker and date range.";
  }
  if (status === 404) {
    return "Ticker not found or no data in this range.";
  }
  if (status === 503) {
    return "Market data provider unavailable or rate-limited. Please retry shortly.";
  }
  if (status === 502) {
    return "Upstream market data error. Please retry.";
  }
  return "Unexpected server error.";
}

async function fetchJson<T>(path: string, params?: Record<string, string>) {
  const url = new URL(path, API_BASE_URL);

  if (params) {
    for (const [key, value] of Object.entries(params)) {
      url.searchParams.set(key, value);
    }
  }

  const response = await fetch(url.toString(), {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(buildErrorMessage(response.status));
  }

  return (await response.json()) as T;
}

export async function getHealth() {
  return fetchJson<{ status: string }>("/health");
}

export async function getLatestPrice(ticker: string) {
  return fetchJson<LatestPriceResponse>("/api/v1/market/price", { ticker });
}

export async function getHistory(ticker: string, startDate: string, endDate: string) {
  return fetchJson<HistoryResponse>("/api/v1/market/history", {
    ticker,
    start_date: startDate,
    end_date: endDate,
  });
}