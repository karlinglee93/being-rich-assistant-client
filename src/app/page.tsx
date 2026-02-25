"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";

import { PriceChart } from "@/components/PriceChart";
import { Watchlist } from "@/components/Watchlist";
import { getHealth, getHistory, getLatestPrice, type PricePoint } from "@/lib/api";

const WATCHLIST_KEY = "being-rich-assistant.watchlist";

function formatDateInput(date: Date): string {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function defaultDateRange() {
  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(endDate.getDate() - 30);
  return {
    startDate: formatDateInput(startDate),
    endDate: formatDateInput(endDate),
  };
}

export default function Home() {
  const initialRange = useMemo(defaultDateRange, []);

  const [inputTicker, setInputTicker] = useState("AAPL");
  const [selectedTicker, setSelectedTicker] = useState("AAPL");
  const [watchlist, setWatchlist] = useState<string[]>([]);

  const [startDate, setStartDate] = useState(initialRange.startDate);
  const [endDate, setEndDate] = useState(initialRange.endDate);

  const [latestPrice, setLatestPrice] = useState<number | null>(null);
  const [currency, setCurrency] = useState<string | null>(null);
  const [points, setPoints] = useState<PricePoint[]>([]);

  const [healthStatus, setHealthStatus] = useState<"checking" | "ok" | "failed">("checking");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(WATCHLIST_KEY);
      if (!saved) {
        return;
      }

      const parsed = JSON.parse(saved) as unknown;
      if (Array.isArray(parsed)) {
        const normalized = parsed
          .filter((value): value is string => typeof value === "string")
          .map((value) => value.toUpperCase().trim())
          .filter((value) => value.length > 0);
        setWatchlist(Array.from(new Set(normalized)));
      }
    } catch {
      setWatchlist([]);
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem(WATCHLIST_KEY, JSON.stringify(watchlist));
  }, [watchlist]);

  useEffect(() => {
    async function checkHealth() {
      try {
        const result = await getHealth();
        setHealthStatus(result.status === "ok" ? "ok" : "failed");
      } catch {
        setHealthStatus("failed");
      }
    }

    checkHealth();
  }, []);

  const loadMarketData = useCallback(async () => {
    if (!selectedTicker.trim()) {
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const ticker = selectedTicker.trim().toUpperCase();
      const [latest, history] = await Promise.all([
        getLatestPrice(ticker),
        getHistory(ticker, startDate, endDate),
      ]);

      setLatestPrice(latest.price);
      setCurrency(latest.currency);
      setPoints(history.points);
    } catch (loadError) {
      setPoints([]);
      setLatestPrice(null);
      setCurrency(null);
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Unable to load market data."
      );
    } finally {
      setIsLoading(false);
    }
  }, [endDate, selectedTicker, startDate]);

  useEffect(() => {
    loadMarketData();
  }, [loadMarketData]);

  function onSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalized = inputTicker.trim().toUpperCase();
    if (!normalized) {
      return;
    }
    setSelectedTicker(normalized);
  }

  function addToWatchlist() {
    const ticker = selectedTicker.trim().toUpperCase();
    if (!ticker) {
      return;
    }

    setWatchlist((current) => {
      if (current.includes(ticker)) {
        return current;
      }
      return [ticker, ...current];
    });
  }

  function removeFromWatchlist(ticker: string) {
    setWatchlist((current) => current.filter((value) => value !== ticker));
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-6 p-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold">Stock Tracker</h1>
        <p className="text-sm text-zinc-600">
          Search a ticker, view recent daily history, and manage your watchlist.
        </p>
        <p className="text-xs text-zinc-500">
          API status: {healthStatus === "checking" ? "checking..." : healthStatus}
        </p>
      </header>

      <section className="grid gap-4 rounded-xl border border-zinc-200 p-4 md:grid-cols-[2fr_1fr]">
        <form onSubmit={onSearch} className="grid gap-3 sm:grid-cols-[1fr_auto_auto]">
          <input
            value={inputTicker}
            onChange={(event) => setInputTicker(event.target.value)}
            className="rounded-md border border-zinc-300 px-3 py-2 text-sm"
            placeholder="Ticker (e.g. AAPL)"
            aria-label="Ticker"
          />
          <button
            type="submit"
            className="rounded-md bg-zinc-900 px-3 py-2 text-sm text-white hover:bg-zinc-800"
          >
            Search
          </button>
          <button
            type="button"
            onClick={addToWatchlist}
            className="rounded-md border border-zinc-300 px-3 py-2 text-sm hover:bg-zinc-100"
          >
            Add to Watchlist
          </button>
        </form>

        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-2">
          <label className="text-sm">
            <span className="mb-1 block text-zinc-600">Start date</span>
            <input
              type="date"
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
              className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
            />
          </label>
          <label className="text-sm">
            <span className="mb-1 block text-zinc-600">End date</span>
            <input
              type="date"
              value={endDate}
              onChange={(event) => setEndDate(event.target.value)}
              className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
            />
          </label>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="space-y-4">
          <div className="rounded-xl border border-zinc-200 p-4">
            <p className="text-sm text-zinc-600">Selected ticker</p>
            <div className="mt-1 flex items-baseline gap-3">
              <h2 className="text-xl font-semibold">{selectedTicker.toUpperCase()}</h2>
              <p className="text-sm text-zinc-600">
                {latestPrice === null
                  ? "No price"
                  : `${currency ?? "USD"} ${latestPrice.toFixed(2)}`}
              </p>
            </div>
          </div>

          {error ? (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          ) : null}

          {isLoading ? (
            <div className="rounded-xl border border-zinc-200 p-6 text-sm text-zinc-600">
              Loading market data...
            </div>
          ) : (
            <PriceChart ticker={selectedTicker.toUpperCase()} points={points} />
          )}
        </div>

        <Watchlist
          items={watchlist}
          selectedTicker={selectedTicker.toUpperCase()}
          onSelect={(ticker) => {
            setInputTicker(ticker);
            setSelectedTicker(ticker);
          }}
          onRemove={removeFromWatchlist}
        />
      </section>
    </main>
  );
}
