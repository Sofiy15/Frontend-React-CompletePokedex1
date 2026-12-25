import { useEffect, useState } from "react";
import { TYPES, getRelations } from "./types.js";

const COLORS = {
  normal: "#6b6b57", fire: "#c2410c", water: "#1d4ed8", electric: "#a16207", grass: "#15803d",
  ice: "#0e7490", fighting: "#991b1b", poison: "#7e22ce", ground: "#92400e", flying: "#4f46e5",
  psychic: "#be185d", bug: "#4d7c0f", rock: "#78622b", ghost: "#553c7b", dragon: "#5b21b6",
  dark: "#3f3f46", steel: "#475569", fairy: "#a21caf",
};

const groups = [
  ["⚔️ Attacking", [["Super effective", "2×", "double_damage_to"],
    ["Not very effective", "½×", "half_damage_to"], ["No effect", "0×", "no_damage_to"]]],
  ["🛡️ Defending", [["Weak to", "2×", "double_damage_from"],
    ["Resists", "½×", "half_damage_from"], ["Immune to", "0×", "no_damage_from"]]],
];

function TypeButton({ name, active, onClick }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={active}
      style={{ backgroundColor: COLORS[name] }}
      className={`cursor-pointer rounded-full px-4 py-2 text-sm font-semibold capitalize text-white transition hover:-translate-y-1 hover:shadow-lg active:scale-95 ${active ? "scale-110 ring-4 ring-yellow-400" : ""}`}>
      {name}
    </button>
  );
}

export default function TypeMatchups() {
  const [type, setType] = useState("fire");
  const [result, setResult] = useState(null);

  useEffect(() => {
    let ignore = false;
    getRelations(type)
      .then(data => { if (!ignore) setResult({ type, data }); })
      .catch(() => { if (!ignore) setResult({ type, error: true }); });
    return () => { ignore = true; };
  }, [type]);

  const ready = result?.type === type;

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 text-center">
      <h2 className="text-2xl font-bold">Type matchups</h2>
      <p className="!text-center text-slate-600">Tap any type to explore it.</p>

      <div className="flex flex-wrap justify-center gap-2">
        {TYPES.map(name => (
          <TypeButton key={name} name={name} active={name === type} onClick={() => setType(name)} />
        ))}
      </div>

      <h3 style={{ backgroundColor: COLORS[type] }} aria-live="polite"
        className="my-6 rounded-2xl p-6 text-3xl font-bold capitalize text-white shadow-lg transition-colors duration-500">
        {type}
      </h3>

      {!ready && <p className="!text-center animate-pulse">Loading…</p>}
      {ready && result.error && <p className="!text-center">Could not load. Try another type.</p>}
      {ready && result.data && (
        <div className="grid gap-4 md:grid-cols-2">
          {groups.map(([title, rows]) => (
            <section key={title} className="rounded-2xl bg-white p-4 shadow-md">
              <h3 className="mb-3 text-xl font-bold">{title}</h3>
              {rows.map(([label, amount, key]) => (
                <div key={key} className="border-t border-slate-200 py-3">
                  <h4 className="mb-2 font-semibold">{label} ({amount})</h4>
                  <div className="flex flex-wrap justify-center gap-2">
                    {result.data[key].length === 0 && <span className="text-slate-500">None</span>}
                    {result.data[key].map(t => (
                      <TypeButton key={t.name} name={t.name} onClick={() => setType(t.name)} />
                    ))}
                  </div>
                </div>
              ))}
            </section>
          ))}
        </div>
      )}
    </main>
  );
}
