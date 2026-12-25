import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { TYPES, getRelations } from "./types.js";

const CLASS_IDS = Array.from({ length: 25 }, (_, i) => i + 1);

const COLORS = {
  normal: "#6b6b57", fire: "#c2410c", water: "#1d4ed8", electric: "#a16207", grass: "#15803d",
  ice: "#0e7490", fighting: "#991b1b", poison: "#7e22ce", ground: "#92400e", flying: "#4f46e5",
  psychic: "#be185d", bug: "#4d7c0f", rock: "#78622b", ghost: "#553c7b", dragon: "#5b21b6",
  dark: "#3f3f46", steel: "#475569", fairy: "#a21caf",
};

const sprite = id =>
  `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;

async function getProfile(id) {
  const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const data = await response.json();
  const types = data.types.map(t => t.type.name);
  const relations = await Promise.all(types.map(getRelations));
  const has = (list, name) => list.some(item => item.name === name);

  const matchups = TYPES.map(attack => [attack, relations.reduce((total, r) => {
    if (has(r.no_damage_from, attack)) return 0;
    if (has(r.double_damage_from, attack)) return total * 2;
    if (has(r.half_damage_from, attack)) return total / 2;
    return total;
  }, 1)]);

  const stats = data.stats.map(s => [s.stat.name.replace("-", " "), s.base_stat]);
  return { types, matchups, stats, total: stats.reduce((sum, s) => sum + s[1], 0) };
}

function useProfile(id) {
  const [result, setResult] = useState(null);

  useEffect(() => {
    let ignore = false;
    getProfile(id)
      .then(data => { if (!ignore) setResult({ id, data }); })
      .catch(() => { if (!ignore) setResult({ id, error: true }); });
    return () => { ignore = true; };
  }, [id]);

  return result?.id === id ? result : null;
}

function Chips({ list }) {
  if (list.length === 0) return <span className="text-slate-500">None</span>;
  return (
    <div className="flex flex-wrap justify-center gap-2">
      {list.map(([type, amount]) => (
        <span key={type} style={{ backgroundColor: COLORS[type] }}
          className="rounded-full px-3 py-1 text-sm font-semibold capitalize text-white">
          {type}{amount !== undefined && ` ${amount}×`}
        </span>
      ))}
    </div>
  );
}

function Side({ label, options, id, otherId, onChange, result }) {
  const name = options.find(p => p.id === id)?.name;
  const data = result?.data;
  return (


    <section className="space-y-3 rounded-l bg-white p-4 text-black shadow-md">
      <label className="block font-semibold">
        {label}
        <select value={id} onChange={e => onChange(Number(e.target.value))}
          className="mt-1 w-full cursor-pointer rounded-md border bg-white p-2 font-normal text-slate-900">
          {options.map(p => (
            <option key={p.id} value={p.id} disabled={p.id === otherId}>{p.name}</option>
          ))}
        </select>
      </label>
      <img src={sprite(id)} alt={name} className="mx-auto h-40 w-full object-contain" />
      <h3 className="text-xl font-bold">{name}</h3>
      {!result && <p className="!text-center animate-pulse">Loading…</p>}
      {result?.error && <p role="alert" className="!text-center">Could not load. Choose another Pokémon or refresh.</p>}
      {data && (
        <>
          <Chips list={data.types.map(type => [type])} />
          <p className="!text-center font-semibold">Base stat total: {data.total}</p>
          {[["Weak to", m => m > 1], ["Resists", m => m > 0 && m < 1], ["Immune to", m => m === 0]].map(([title, test]) => (
            <div key={title}>
              <h4 className="mb-1 font-semibold">{title}</h4>
              <Chips list={data.matchups.filter(([, amount]) => test(amount))} />
            </div>
          ))}
        </>
      )}
    </section>
  );
}

function Bar({ value, other, flip }) {
  return (
    <div className={`flex items-center gap-2 ${flip ? "flex-row-reverse" : ""}`}>
      <span className="w-10 font-bold">{value}</span>
      <div className={`flex h-3 flex-1 rounded-full bg-slate-200 ${flip ? "justify-end" : ""}`}>
        <div className={`rounded-full transition-all duration-700 ${value > other ? "bg-green-500" : "bg-slate-400"}`}
          style={{ width: `${(value / 255) * 100}%` }} />
      </div>
    </div>
  );
}

export default function Compare({ roster, team }) {
  const [params, setParams] = useSearchParams();

  const options = roster.filter(p => CLASS_IDS.includes(p.id) || team?.ids.includes(p.id));
  const allowed = id => options.some(p => p.id === id);

  const urlA = Number(params.get("a"));
  const urlB = Number(params.get("b"));
  const first = allowed(urlA) ? urlA : 1;
  const second = allowed(urlB) && urlB !== first ? urlB : (first === 4 ? 1 : 4);


  useEffect(() => {
    if (urlA !== first || urlB !== second) setParams({ a: first, b: second }, { replace: true });
  }, [urlA, urlB, first, second, setParams]);

  const choose = (a, b) => setParams({ a, b }, { replace: true });

  const left = useProfile(first);
  const right = useProfile(second);
  const a = left?.data;
  const b = right?.data;
  const getName = id => options.find(p => p.id === id)?.name;

  let verdict = "";
  if (a && b) {
    verdict = a.total === b.total
      ? `It’s a tie at ${a.total}.`
      : `${getName(a.total > b.total ? first : second)} has the higher total.`;
  }

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 space-y-4 px-4 py-6 text-center">
      <h2 className="text-2xl font-bold">Compare stats</h2>

      <button type="button" onClick={() => choose(second, first)}
        className="cursor-pointer rounded-md bg-blue-200 px-4 py-2 font-semibold text-black">
        ⇄ Swap
      </button>

      <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
        <Side label="First Pokémon" options={options} id={first} otherId={second}
          onChange={id => choose(id, second)} result={left} />
        <Side label="Second Pokémon" options={options} id={second} otherId={first}
          onChange={id => choose(first, id)} result={right} />
      </div>

      {a && b && (
        <div className="rounded-2xl bg-white p-4 text-black shadow-md">
          <div className="grid grid-cols-2 gap-3 font-bold">
            <span>{getName(first)}</span>
            <span>{getName(second)}</span>
          </div>
          {a.stats.map(([label, value], i) => (
            <div key={label} className="border-b border-slate-100 py-2">
              <h3 className="font-semibold capitalize">{label}</h3>
              <div className="grid grid-cols-2 gap-3">
                <Bar value={value} other={b.stats[i][1]} flip />
                <Bar value={b.stats[i][1]} other={value} />
              </div>
            </div>
          ))}
          <div className="py-2" aria-live="polite">
            <h3 className="font-semibold">Total</h3>
            <div className="grid grid-cols-2 text-xl font-bold">
              <span className={a.total > b.total ? "text-green-600" : ""}>{a.total}</span>
              <span className={b.total > a.total ? "text-green-600" : ""}>{b.total}</span>
            </div>
            <p className="!mb-0 !mt-2 !text-center">{verdict}</p>
          </div>
        </div>
      )}
    </main>
  );
}
