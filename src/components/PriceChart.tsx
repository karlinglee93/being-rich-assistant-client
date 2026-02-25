"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type { PricePoint } from "@/lib/api";

type PriceChartProps = {
  ticker: string;
  points: PricePoint[];
};

function formatDateLabel(value: string) {
  const date = new Date(value);
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

export function PriceChart({ ticker, points }: PriceChartProps) {
  if (points.length === 0) {
    return (
      <div className="rounded-xl border border-zinc-200 p-6 text-sm text-zinc-600">
        No data points available for this range.
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-zinc-200 p-4">
      <h2 className="mb-3 text-base font-semibold">{ticker} Price History</h2>
      <div className="h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={points} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
            <XAxis
              dataKey="date"
              tickFormatter={formatDateLabel}
              minTickGap={24}
              tick={{ fontSize: 12 }}
            />
            <YAxis
              domain={["auto", "auto"]}
              tick={{ fontSize: 12 }}
              tickFormatter={(value: number) => value.toFixed(2)}
            />
            <Tooltip
              formatter={(value) => {
                const numericValue = Array.isArray(value)
                  ? Number(value[0])
                  : Number(value);
                return [`$${numericValue.toFixed(2)}`, "Close"];
              }}
            />
            <Line
              type="monotone"
              dataKey="close"
              name="Close"
              stroke="var(--foreground)"
              dot={false}
              strokeWidth={2}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}