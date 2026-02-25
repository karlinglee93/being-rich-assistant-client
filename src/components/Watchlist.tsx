"use client";

type WatchlistProps = {
  items: string[];
  selectedTicker: string | null;
  onSelect: (ticker: string) => void;
  onRemove: (ticker: string) => void;
};

export function Watchlist({
  items,
  selectedTicker,
  onSelect,
  onRemove,
}: WatchlistProps) {
  return (
    <section className="rounded-xl border border-zinc-200 p-4">
      <h2 className="mb-3 text-base font-semibold">Watchlist</h2>
      {items.length === 0 ? (
        <p className="text-sm text-zinc-600">No tickers yet. Add one from search.</p>
      ) : (
        <ul className="space-y-2">
          {items.map((ticker) => {
            const isSelected = ticker === selectedTicker;

            return (
              <li key={ticker} className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onSelect(ticker)}
                  className={`rounded-md px-3 py-2 text-sm ${
                    isSelected
                      ? "bg-zinc-900 text-white"
                      : "bg-zinc-100 text-zinc-900 hover:bg-zinc-200"
                  }`}
                >
                  {ticker}
                </button>
                <button
                  type="button"
                  onClick={() => onRemove(ticker)}
                  className="rounded-md border border-zinc-300 px-2 py-1 text-xs hover:bg-zinc-100"
                  aria-label={`Remove ${ticker} from watchlist`}
                >
                  Remove
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}