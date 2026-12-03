import { useMemo, useState } from "react";
import { computeFlip, FLIP_PLATFORMS, type FlipPlatformId } from "@/lib/flip";

export function FlipCalculator({ sellPrice }: { sellPrice: number }) {
  const [buy, setBuy] = useState("");
  const [sell, setSell] = useState(String(sellPrice));
  const [ship, setShip] = useState("");
  const [platform, setPlatform] = useState<FlipPlatformId>("ebay");
  const r = useMemo(
    () => computeFlip(Number(buy), Number(sell), platform, Number(ship)),
    [buy, sell, ship, platform],
  );
  const field =
    "mt-1 w-full rounded-md border border-border bg-background px-2 py-1 text-sm tabular-nums";
  return (
    <div className="mt-3 rounded-lg border border-border bg-background/60 p-3">
      <h3 className="text-xs font-medium text-primary">Flip profit calculator</h3>
      <div className="mt-2 grid grid-cols-2 gap-2">
        <label className="text-[10px] uppercase tracking-wide text-muted-foreground">
          Buy price ($)
          <input inputMode="decimal" type="number" min="0" value={buy} placeholder="0"
            onChange={(e) => setBuy(e.target.value)} className={field} />
        </label>
        <label className="text-[10px] uppercase tracking-wide text-muted-foreground">
          Sell price ($)
          <input inputMode="decimal" type="number" min="0" value={sell}
            onChange={(e) => setSell(e.target.value)} className={field} />
        </label>
        <label className="text-[10px] uppercase tracking-wide text-muted-foreground">
          Platform
          <select value={platform} onChange={(e) => setPlatform(e.target.value as FlipPlatformId)}
            className={field}>
            {FLIP_PLATFORMS.map((p) => (
              <option key={p.id} value={p.id}>{p.label}</option>
            ))}
          </select>
        </label>
        <label className="text-[10px] uppercase tracking-wide text-muted-foreground">
          Your shipping ($)
          <input inputMode="decimal" type="number" min="0" value={ship} placeholder="0"
            onChange={(e) => setShip(e.target.value)} className={field} />
        </label>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2 text-center">
        <div>
          <div className="text-[10px] uppercase text-muted-foreground">Fees</div>
          <div className="text-sm font-medium tabular-nums">${r.fees.toFixed(2)}</div>
        </div>
        <div>
          <div className="text-[10px] uppercase text-muted-foreground">Profit</div>
          <div className={`text-lg font-bold tabular-nums ${r.profit >= 0 ? "text-primary" : "text-destructive"}`}>
            {r.profit < 0 ? "-" : ""}${Math.abs(r.profit).toFixed(2)}
          </div>
        </div>
        <div>
          <div className="text-[10px] uppercase text-muted-foreground">ROI</div>
          <div className="text-sm font-medium tabular-nums">
            {r.roiPct === null ? "—" : `${r.roiPct}%`}
          </div>
        </div>
      </div>
      <p className="mt-2 text-[10px] text-muted-foreground">
        Fee rates are approximate and can change; check the platform before listing.
      </p>
    </div>
  );
}
