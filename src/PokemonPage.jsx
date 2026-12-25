import { useEffect, useState } from "react";
import { useParams, useLocation, Link } from "react-router-dom";
import MissingPage from "./MissingPage.jsx";
import PokemonDetails from "./PokemonDetail.jsx";
import BattleFacts from "./BattleFacts.jsx";

const sprite = id =>
  `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;

async function getJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}


function toStages(node, depth = 0, stages = []) {
  (stages[depth] ??= []).push({
    id: Number(node.species.url.split("/").filter(Boolean).pop()),
    name: node.species.name,
  });
  node.evolves_to.forEach(child => toStages(child, depth + 1, stages));
  return stages;
}

function EvolutionChain({ id }) {
  const [result, setResult] = useState(null);
  const { state } = useLocation();

  useEffect(() => {
    let ignore = false;
    getJson(`https://pokeapi.co/api/v2/pokemon-species/${id}`)
      .then(species => getJson(species.evolution_chain.url))
      .then(data => { if (!ignore) setResult({ id, stages: toStages(data.chain) }); })
      .catch(() => { if (!ignore) setResult({ id, error: true }); });
    return () => { ignore = true; };
  }, [id]);

  const ready = result?.id === id;

  return (
    <section className="my-4 border-t border-slate-200 pt-4">
      
      <h3 className="mb-3 text-xl font-bold">Evolution</h3>

      {!ready && <p role="status" className="!text-center">Loading evolution…</p>}
      {ready && result.error && (
        <p role="alert" className="!text-center">Could not load the evolution chain. Refresh to try again.</p>
      )}
      {ready && result.stages?.length === 1 && (
        <p className="!text-center">This Pokémon does not evolve.</p>
      )}

     {ready && result.stages?.length > 1 && (
  <div className="flex flex-col items-center justify-center gap-2 sm:flex-row">
    {result.stages.map((stage, index) => (
      <div key={index} className="flex min-w-0 flex-col items-center gap-2 sm:flex-row">
        {index > 0 && (
          <span aria-hidden="true" className="text-2xl">
            <span className="sm:hidden">↓</span>
            <span className="hidden sm:inline">→</span>
          </span>
        )}
        <ul aria-label={`Stage ${index + 1}`} className="flex flex-wrap justify-center gap-2">
          {stage.map(member => {
            const current = member.id === id;
            return (
              <li key={member.id}>
                <Link to={`/pokemon/${member.id}`} state={state}
                  aria-current={current ? "page" : undefined}
                  className={`flex w-24 flex-col items-center rounded-lg p-2 text-center text-sm ${current ? "bg-yellow-300 font-bold text-black" : "bg-slate-100"}`}>
                  <img src={sprite(member.id)} alt="" className="h-20 w-20 object-contain" />
                  <span className="capitalize">{member.name}</span>
                  {current && <span className="text-xs">You are here</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    ))}
  </div>
)}
    </section>
  );
}

export default function PokemonPage({ roster }) {
  const { id } = useParams();
  const { state } = useLocation();
  const index = roster.findIndex(p => String(p.id) === id);

  if (index === -1) {
    return <MissingPage title="Pokémon not found" />;
  }

  const pokemon = roster[index];
  const previous = roster[index - 1];
  const next = roster[index + 1];
  const fromTeam = state?.from === "/team";

  return (
        <main className="w-full flex-1 px-4 py-6 text-center">
      <article className="mx-auto w-full max-w-[62rem] rounded-xl border bg-white p-6 text-slate-900 shadow-md">
        <h2 className="text-2xl font-bold">{pokemon.name}</h2>
        <img src={sprite(pokemon.id)} alt={pokemon.name}
          className="mx-auto my-3 h-64 w-64 max-w-full object-contain" />
        <p className="!text-center">Type: {pokemon.type}</p>
        <p className="!text-center">{pokemon.description}</p>

                <div className="mb-4">
          <PokemonDetails key={pokemon.id} id={pokemon.id} />
        </div>

        <BattleFacts key={`battle-${pokemon.id}`} id={pokemon.id} />

        <EvolutionChain id={pokemon.id} />

        <nav aria-label="Other Pokémon" className="grid grid-cols-2 gap-3 border-t border-slate-200 pt-4">
          {previous && (
            <Link to={`/pokemon/${previous.id}`} state={state}
              className="col-start-1 rounded-lg bg-red-100 p-3 text-left hover:bg-blue-200">
              <span className="block text-xs text-slate-600">← Previous Pokémon</span>
              <span className="font-semibold">{previous.name}</span>
            </Link>
          )}
          {next && (
            <Link to={`/pokemon/${next.id}`} state={state}
              className="col-start-2 rounded-lg bg-green-100 p-3 text-right hover:bg-blue-200">
              <span className="block text-xs text-slate-600">Next Pokémon →</span>
              <span className="font-semibold">{next.name}</span>
            </Link>
          )}
        </nav>

        <div className="mt-3 flex flex-wrap justify-center gap-3">
          <Link to="/" className="rounded-lg bg-yellow-300 px-4 py-2 font-semibold hover:bg-yellow-400">
            Back to roster
          </Link>
          {fromTeam && (
            <Link to="/team" className="rounded-lg border border-slate-300 px-4 py-2 font-semibold hover:bg-slate-100">
              Back to team
            </Link>
          )}
        </div>
      </article>
    </main>
  );
}