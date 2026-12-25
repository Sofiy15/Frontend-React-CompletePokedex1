import { useEffect, useState } from "react";
import { TYPES, getRelations } from "./types.js";

const COLORS = {
  normal: "#6b6b57",
  fire: "#c2410c",
  water: "#1d4ed8",
  electric: "#a16207",
  grass: "#15803d",
  ice: "#0e7490",
  fighting: "#991b1b",
  poison: "#7e22ce",
  ground: "#92400e",
  flying: "#4f46e5",
  psychic: "#be185d",
  bug: "#4d7c0f",
  rock: "#78622b",
  ghost: "#553c7b",
  dragon: "#5b21b6",
  dark: "#3f3f46",
  steel: "#475569",
  fairy: "#a21caf",
};

const STAT_NAMES = {
  hp: "HP",
  attack: "Attack",
  defense: "Defense",
  "special-attack": "Special attack",
  "special-defense": "Special defense",
  speed: "Speed",
};

function Chips({ list }) {
  if (list.length === 0) return <span className="text-slate-500">None</span>;
  return (
    <div className="flex flex-wrap justify-center gap-2">
      {list.map(([type, amount]) => (
        <span
          key={type}
          style={{ backgroundColor: COLORS[type] }}
          className="rounded-full px-3 py-1 text-sm font-semibold capitalize text-white"
        >
          {type} {amount}×
        </span>
      ))}
    </div>
  );
}

async function load(id) {
  const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const data = await response.json();
  const relations = await Promise.all(data.types.map((t) => getRelations(t.type.name)));
  const has = (list, name) => list.some((item) => item.name === name);
  const matchups = TYPES.map((attack) => [
    attack,
    relations.reduce((total, r) => {
      if (has(r.no_damage_from, attack)) return 0;
      if (has(r.double_damage_from, attack)) return total * 2;
      if (has(r.half_damage_from, attack)) return total / 2;
      return total;
    }, 1),
  ]);
  return { data, matchups };
}

export default function BattleFacts({ id }) {
  const [result, setResult] = useState(null);

  useEffect(() => {
    let ignore = false;
    load(id)
      .then((value) => {
        if (!ignore) setResult(value);
      })
      .catch(() => {
        if (!ignore) setResult({ error: true });
      });
    return () => {
      ignore = true;
    };
  }, [id]);

  if (!result)
    return (
      <p role="status" className="!text-center">
        Loading stats…
      </p>
    );
  if (result.error)
    return (
      <p role="alert" className="!text-center">
        Could not load stats and matchups. Refresh to try again.
      </p>
    );

  const { data, matchups } = result;
  const groups = [
    ["Weak to", (m) => m > 1],
    ["Resists", (m) => m > 0 && m < 1],
    ["Immune to", (m) => m === 0],
  ];

  return (
    <section className="my-4 space-y-3 border-t border-slate-200 pt-4">
      <h3 className="text-xl font-bold">Base stats</h3>
      <dl className="space-y-2">
        {data.stats.map((s) => (
          <div key={s.stat.name} className="flex items-center gap-3">
            <dt className="w-32 shrink-0 text-left text-sm">{STAT_NAMES[s.stat.name]}</dt>
            <dd className="m-0 flex flex-1 items-center gap-3">
              <span className="w-8 text-right font-bold">{s.base_stat}</span>
              <span className="h-3 flex-1 overflow-hidden rounded-full bg-slate-200">
                <span
                  className="block h-full rounded-full bg-green-500"
                  style={{ width: `${(s.base_stat / 255) * 100}%` }}
                />
              </span>
            </dd>
          </div>
        ))}
      </dl>
      <h3 className="text-xl font-bold">Type matchups</h3>
      {groups.map(([title, test]) => (
        <div key={title}>
          <h4 className="mb-1 font-semibold">{title}</h4>
          <Chips list={matchups.filter(([, m]) => test(m))} />
        </div>
      ))}
      <h3 className="text-xl font-bold">Training facts</h3>
      <p className="!text-center">
  Base experience: <strong>{data.base_experience ?? "Unknown"}</strong>
</p>
      <p className="!text-center capitalize">
        Abilities:{" "}
        {data.abilities.map((a) => a.ability.name.replace("-", " ")).join(", ")}
      </p>
    </section>
  );
}
