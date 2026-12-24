/* From Uiverse.io by Cevorob - https://uiverse.io/Cevorob/good-wolverine-51
   MIT License, Copyright (c) Cevorob (Cevorob)
   Adapted to a controlled React toggle + scoped .ds-burger classes (see globals.css). */
"use client";

export function Burger({ checked, onChange, label = "Toggle menu" }: { checked: boolean; onChange: (v: boolean) => void; label?: string }) {
  const id = "ds-burger-input";
  return (
    <label className="ds-burger" htmlFor={id} aria-label={label}>
      <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} aria-label={label} />
      <span />
      <span />
      <span />
    </label>
  );
}
