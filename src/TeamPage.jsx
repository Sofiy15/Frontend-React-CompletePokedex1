import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { TEAM_SIZE } from "./useTeam.jsx";
import { TYPES, TYPE_COLORS, getRelations } from "./types.js";

const buttonClasses =
  "cursor-pointer rounded-md border border-slate-300 bg-white px-3 py-1 text-sm text-black disabled:cursor-not-allowed disabled:opacity-40";
const sprite = id =>
  `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;

async function getMember(id) {
  const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const data = await response.json();
  return {
    types: data.types.map(t => t.type.name),
    stats: data.stats.map(s => [s.stat.name.replace("-", " "), s.base_stat]),
  };
}

async function analyse(ids) {
  const members = await Promise.all(ids.map(getMember));
  const ownTypes = [...new Set(members.flatMap(m => m.types))];
  const list = await Promise.all(ownTypes.map(getRelations));
  const relations = Object.fromEntries(ownTypes.map((type, i) => [type, list[i]]));
  const has = (items, name) => items.some(item => item.name === name);

  
  const covered = TYPES.filter(target => ownTypes.some(t => has(relations[t].double_damage_to, target)));

  
  const multiplier = (attack, member) => member.types.reduce((total, t) => {
    const r = relations[t];
    if (has(r.no_damage_from, attack)) return 0;
    if (has(r.double_damage_from, attack)) return total * 2;
    if (has(r.half_damage_from, attack)) return total / 2;
    return total;
  }, 1);
  const shared = TYPES.filter(attack => members.filter(m => multiplier(attack, m) > 1).length >= 2);

  const averages = members[0].stats.map(([name], i) =>
    [name, Math.round(members.reduce((sum, m) => sum + m.stats[i][1], 0) / members.length)]);
  const averageTotal = Math.round(
    members.reduce((sum, m) => sum + m.stats.reduce((a, s) => a + s[1], 0), 0) / members.length);

  return { covered, shared, averages, averageTotal };
}

function Badges({ list }) {
  if (list.length === 0) return <span className="text-slate-500">None</span>;
  return (
    <div className="flex flex-wrap justify-center gap-2">
      {list.map(t => (
        <span key={t} style={{ backgroundColor: TYPE_COLORS[t] }}
          className="rounded-full px-3 py-1 text-sm font-semibold capitalize text-white">
          {t}
        </span>
      ))}
    </div>
  );
}

export default function TeamPage({ roster, team }) {
  const [query, setQuery] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [result, setResult] = useState(null);
  const search = useRef(null);
  const members = team.ids.map(id => roster.find(p => p.id === id)).filter(Boolean);
  const key = team.ids.join(",");
  const full = team.ids.length >= TEAM_SIZE;

  useEffect(() => {
    if (!key) return;
    let ignore = false;
    analyse(key.split(",").map(Number))
      .then(data => { if (!ignore) setResult({ key, data }); })
      .catch(() => { if (!ignore) setResult({ key, error: true }); });
    return () => { ignore = true; };
  }, [key]);

  const ready = result?.key === key;
  const matches = roster.filter(p => p.name.toLowerCase().includes(query.trim().toLowerCase()));

  function goToPicker() {
    search.current.scrollIntoView({ behavior: "smooth", block: "center" });
    search.current.focus({ preventScroll: true });
  }

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 space-y-6 px-4 py-6 text-center">
      <h2 className="text-2xl font-bold">Team builder</h2>
      <p className="!text-center">{members.length} of {TEAM_SIZE} members</p>

      {team.locked && (
        <button type="button" className={buttonClasses} onClick={team.cancel}>Cancel waiting replacement</button>
      )}

      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {Array.from({ length: TEAM_SIZE }, (_, i) => {
          const p = members[i];
          return (
            <li key={p?.id ?? `empty-${i}`} className="!text-center">
              {p ? (
                <div className="h-full rounded-2xl bg-white p-3 text-black shadow-md">
                  <img src={sprite(p.id)} alt="" className="h-28 w-full object-contain" />
                  <Link to={`/pokemon/${p.id}`} state={{ from: "/team" }} className="block font-bold underline">
                    {p.name}{p.id === team.captainId && " ★"}
                  </Link>
                  <button type="button" className={buttonClasses} disabled={team.locked}
                    onClick={() => team.remove(p.id)}>Remove</button>
                </div>
              ) : (
                <button type="button" onClick={goToPicker}
                  className="h-full min-h-44 w-full cursor-pointer rounded-2xl border-2 border-dashed border-slate-400 text-slate-600 hover:bg-white">
                  + Empty slot
                </button>
              )}
            </li>
          );
        })}
      </ul>

      {members.length > 0 && (confirming ? (
        <div className="flex flex-wrap items-center justify-center gap-2">
          <span>Clear the whole team?</span>
          <button type="button" className={buttonClasses}
            onClick={() => { team.clear(); setConfirming(false); }}>Yes, clear</button>
          <button type="button" className={buttonClasses} onClick={() => setConfirming(false)}>Keep team</button>
        </div>
      ) : (
        <button type="button" className={buttonClasses} disabled={team.locked}
          onClick={() => setConfirming(true)}>Clear team</button>
      ))}

      {members.length > 0 && (
        <section className="space-y-3 rounded-2xl bg-white p-4 text-black shadow-md" aria-live="polite">
          <h3 className="text-xl font-bold">Team summary</h3>
          <p className="!text-center">Members: {members.map(p => p.name).join(", ")}</p>
          {!ready && <p className="!text-center">Analysing…</p>}
          {ready && result.error && <p className="!text-center">Could not analyse the team. Refresh to try again.</p>}
          {ready && result.data && (
            <>
              <p className="!text-center font-semibold">Average base stat total: {result.data.averageTotal}</p>
              <p className="!text-center font-semibold">Shared weaknesses: {result.data.shared.length}</p>
              <Badges list={result.data.shared} />
              <h4 className="font-semibold">Covered ({result.data.covered.length} of {TYPES.length})</h4>
              <Badges list={result.data.covered} />
              <h4 className="font-semibold">Uncovered ({TYPES.length - result.data.covered.length} of {TYPES.length})</h4>
              <Badges list={TYPES.filter(t => !result.data.covered.includes(t))} />
              <h4 className="font-semibold">Average base stats</h4>
              <dl className="grid grid-cols-2 gap-2 md:grid-cols-3">
                {result.data.averages.map(([name, value]) => (
                  <div key={name} className="rounded-md bg-slate-100 p-2">
                    <dt className="capitalize">{name}</dt><dd className="font-bold">{value}</dd>
                  </div>
                ))}
              </dl>
            </>
          )}
        </section>
      )}

      <section className="rounded-2xl bg-white p-4 text-black shadow-md">
        <h3 className="text-xl font-bold">Pick a Pokémon</h3>
        <input ref={search} type="search" value={query} onChange={e => setQuery(e.target.value)}
          aria-label="Search Pokémon to add" placeholder="Search by name"
          className="my-3 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-black" />
        <p className="!mb-2 !text-center text-sm text-slate-600">
          {full ? "Your team is full. Remove a member to add another." : `${matches.length} Pokémon`}
        </p>

        <ul className="grid max-h-[32rem] grid-cols-1 gap-2 overflow-y-auto p-1 [color-scheme:light] sm:grid-cols-2">
          {matches.map(p => {
            const added = team.ids.includes(p.id);
            return (
              <li key={p.id}
                className={`flex items-center gap-3 rounded-xl border p-2 ${added ? "border-green-500 bg-green-50" : "border-slate-200 hover:bg-slate-50"}`}>
                <img src={sprite(p.id)} alt="" loading="lazy" className="h-16 w-16 shrink-0 object-contain" />
                <div className="min-w-0 flex-1 text-left">
                  <span className="block text-xs text-slate-500">#{String(p.id).padStart(4, "0")}</span>
                  <span className="block truncate font-semibold">{p.name}</span>
                  <span className="text-xs text-slate-600">{p.type}</span>
                </div>
                <button type="button" onClick={() => team.toggle(p.id)} disabled={added || full || team.locked}
                  className="w-20 cursor-pointer rounded-md bg-green-400 py-2 text-sm font-semibold text-black disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500">
                  {added ? "Added" : "Add"}
                </button>
              </li>
            );
          })}
        </ul>
        {matches.length === 0 && <p className="!text-center">No Pokémon found.</p>}
      </section>
    </main>
  );
}
