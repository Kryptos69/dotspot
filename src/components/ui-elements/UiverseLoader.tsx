/* From Uiverse.io by Li-Deheng - https://uiverse.io/Li-Deheng/bright-firefox-37
   MIT License, Copyright (c) Li-Deheng (李德恒)
   Adapted to React + scoped .ds-loader classes (see globals.css). */
export function UiverseLoader({ label = "Loading" }: { label?: string }) {
  return (
    <div className="flex flex-col items-center gap-5 py-4 text-neutral-900 dark:text-white" role="status" aria-label={label}>
      <div className="ds-loader" aria-hidden>
        {[0, 1, 2, 3].map((i) => (
          <div className="ds-circle" key={i}>
            <div className="ds-dot" />
            <div className="ds-outline" />
          </div>
        ))}
      </div>
      <span className="text-sm text-neutral-500 dark:text-neutral-400">{label}…</span>
    </div>
  );
}
