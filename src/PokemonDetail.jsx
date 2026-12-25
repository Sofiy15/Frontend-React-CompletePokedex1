import { useEffect, useState } from "react";

const ENDPOINT = "https://pokeapi.co/api/v2/pokemon";

const factsKey = id => `pokedex-facts-${id}`;


function loadFacts(id) {
  try {
    const saved = JSON.parse(localStorage.getItem(factsKey(id)));
    const valid =
      typeof saved?.height === "number" &&
      typeof saved.weight === "number" &&
      typeof saved.type === "string" &&
      typeof saved.fetchedAt === "string";
    return valid ? saved : null;
  } catch {
    return null;
  }
}

const buttonClasses =
  "cursor-pointer rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-black disabled:cursor-not-allowed disabled:opacity-50";

export default function PokemonDetails({ id }) {
  const [facts, setFacts] = useState(() => loadFacts(id));
  const [source, setSource] = useState("Saved copy");
  const [loading, setLoading] = useState(() => loadFacts(id) === null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {

    if (attempt === 0 && loadFacts(id)) return;

    let ignore = false;

    async function fetchFacts() {
      try {
        const response = await fetch(`${ENDPOINT}/${id}/`, { cache: "no-store" });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        if (ignore) return; 
        const fresh = {
          height: data.height / 10,
          weight: data.weight / 10,
          type: data.types[0].type.name,
          fetchedAt: new Date().toISOString(),
        };
        try {
          localStorage.setItem(factsKey(id), JSON.stringify(fresh));
        } catch {

        }
        setFacts(fresh);
        setSource("Live");
        setLoading(false);
      } catch {
        if (ignore) return;

        setError("Could not load Pokémon details.");
        setLoading(false);
      }
    }

    fetchFacts();
    return () => { ignore = true; }; 
  }, [id, attempt]);

  function requestFacts() {
    setError("");
    setLoading(true);
    setAttempt(previous => previous + 1);
  }

  function clearFacts() {
    try {
      localStorage.removeItem(factsKey(id)); 
    } catch {
      
    }
    setFacts(null);
    setError("");
  }

  return (
    <div className="space-y-2 text-sm">
      {facts && (
        <>
          <dl className="grid grid-cols-2 gap-2 rounded-md bg-slate-100 p-3">
            <div><dt className="font-medium">Height</dt><dd>{facts.height} m</dd></div>
            <div><dt className="font-medium">Weight</dt><dd>{facts.weight} kg</dd></div>
            <div><dt className="font-medium">Primary type</dt><dd>{facts.type}</dd></div>
          </dl>
          <p className="!mb-0 !text-center text-slate-600">
            {source} · Last fetched {new Date(facts.fetchedAt).toLocaleString()}
          </p>
        </>
      )}

    </div>
  );
}