import './App.css'
import PokemonCard from "./PokemonCard"
import Header from "./Header.jsx"
import Footer from "./Footer.jsx"
import Section from "./section.jsx"
import {useState, useEffect} from "react";
import TrainerNote from './TrainerNote.jsx'
import useTeam from './useTeam.jsx'
import TeamSummary from './TeamSummary.jsx'
import { Routes, Route } from "react-router-dom";
import PokemonPage from "./PokemonPage.jsx";
import About from './about.jsx'
import MissingPage from "./MissingPage.jsx";
import TeamPage from "./TeamPage.jsx";
import TypeMatchups from "./TypeMatchups.jsx";
import Compare from "./Compare.jsx";
import Quiz from "./Quiz.jsx";
import pokemon from "./sample-pokemon.json";




const STARTERS = "My Pokemon";
const OTHERS = "Other Pokémon";

const myRoster = [
  { id: 1, name: "Bulbasaur", type: "Grass", group: STARTERS, description: "Grass/Poison-type Seed Pokémon and one of the original Generation I starters from the Kanto region, famous for the plant bulb growing on its back." },
  { id: 4, name: "Charmander", type: "Fire", group: STARTERS, description: "Fire-type Lizard Pokémon and one of the original Generation I Kanto starter Pokémon, known for its bipedal orange body and the flame burning on the tip of its tail." },
  { id: 7, name: "Squirtle", type: "Water", group: STARTERS, description: "Water-type Tiny Turtle Pokémon and one of the original Generation I starter Pokémon from the Kanto region." },
  { id: 25, name: "Pikachu", type: "Electric", group: OTHERS, description: "Electric-type Mouse Pokémon and the official mascot of the Pokémon franchise." },
  { id: 74, name: "Geodude", type: "Rock", group: OTHERS, description: "A Rock-type Pokémon." },
  { id: 133, name: "Eevee", type: "Normal", group: OTHERS, description: "A Normal-type Pokémon that can evolve into many different forms." },
  { id: 37, name: "Vulpix", type: "Fire", group: OTHERS, description: "A Fire-type fox Pokémon with curled tails." },
  { id: 54, name: "Psyduck", type: "Water", group: OTHERS, description: "A Water-type duck Pokémon often troubled by headaches." },
    { id: 2, name: "Ivysaur", type: "Grass", group: OTHERS, description: "A Grass/Poison-type Seed Pokémon." },
  { id: 6, name: "Charizard", type: "Fire", group: OTHERS, description: "A Fire/Flying-type Flame Pokémon." },
];

const fieldClasses = "rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-400";
const labelClasses = "flex flex-col gap-1 font-medium text-slate-800";

const gridClasses = "grid grid-cols-1 items-start gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";


const LIMIT = 1025;
const PER_PAGE = 12;
const API = "https://pokeapi.co/api/v2/pokemon";
const capitalize = word => word[0].toUpperCase() + word.slice(1);

async function getJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

async function loadRoster() {
  const list = await getJson(`${API}?limit=${LIMIT}`);

  
  const typeList = await getJson("https://pokeapi.co/api/v2/type?limit=100");
  const typeData = await Promise.all(typeList.results.map(item => getJson(item.url)));
  const primaryType = {};
  typeData.forEach(data => {
    data.pokemon
      .filter(entry => entry.slot === 1)
      .forEach(entry => { primaryType[entry.pokemon.name] = capitalize(data.name); });
  });

  const added = list.results
    .map(item => {
      const type = primaryType[item.name] ?? "Unknown";
      return {
        id: Number(item.url.split("/").filter(Boolean).pop()),
        name: capitalize(item.name), type, group: OTHERS,
        description: `A ${type}-type Pokémon.`,
      };
    })
    .filter(item => !myRoster.some(pokemon => pokemon.id === item.id));

  return [...myRoster, ...added].sort((a, b) => a.id - b.id);
}


export default function App() {
  const [roster, setRoster] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    loadRoster()
      .then(result => { if (!ignore) setRoster(result); })
      .catch(() => { if (!ignore) setError("Could not load Pokémon. Refresh to try again."); });
    return () => { ignore = true; };
  }, []);

  if (!roster) return <p className="p-6">{error || "Loading…"}</p>;
  return <Pokedex roster={roster} />;
}

function Pokedex({ roster }) {
  const types = [...new Set(roster.map(pokemon => pokemon.type))];
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState("");
  const [type, setType] = useState("All");
  const [sort, setSort] = useState("number");
  const [openId, setOpenId] = useState(null);
  const [onlyFavourites, setOnlyFavourites] = useState(false);
  const [favourites, setFavourites] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("pokedex-favourites"));
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("pokedex-favourites", JSON.stringify(favourites));
    } catch {
     
    }
  }, [favourites]);

  function toggleFavourite(id) {
    setFavourites(previous =>
      previous.includes(id) ? previous.filter(item => item !== id) : [...previous, id]
    );
  }
  const team = useTeam(roster.map(pokemon => pokemon.id));

  function toggleDetails(id) {
    setOpenId(previous => (previous === id ? null : id));
  }

  const search = query.trim().toLowerCase();
  const filtered = roster.filter(pokemon =>
    pokemon.name.toLowerCase().includes(search) &&
    (type === "All" || pokemon.type === type) &&
    (!onlyFavourites || favourites.includes(pokemon.id))
  );

  const sorted = [...filtered].sort((a, b) =>
    sort === "name" ? a.name.localeCompare(b.name) : a.id - b.id
  );
  
  const ordered = [
    ...sorted.filter(pokemon => pokemon.group === STARTERS),
    ...sorted.filter(pokemon => pokemon.group === OTHERS),
  ];
  const totalPages = Math.max(1, Math.ceil(ordered.length / PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const visible = ordered.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE);
  const starters = visible.filter(pokemon => pokemon.group === STARTERS);
  const others = visible.filter(pokemon => pokemon.group === OTHERS);

  
  useEffect(() => {
    setPage(1);
  }, [query, type, sort, onlyFavourites]);

  function clearFilters() {
    setQuery("");
    setType("All");
    setSort("number");
    setOnlyFavourites(false);
  }

    const rosterPage = (
    <>
      

      <main className="mx-auto w-full max-w-5xl space-y-8 px-4 py-6">
        <Section title="My Team">
          <TeamSummary roster={roster} team={team} />
        </Section>

        <div className="flex flex-wrap items-end justify-center gap-4">
          <label className={labelClasses}>
            Search Pokémon
            <input type="search" value={query} placeholder="e.g. Pikachu"
              onChange={e => setQuery(e.target.value)} className={fieldClasses} />
          </label>

          <label className={labelClasses}>
            Type
            <select value={type} onChange={e => setType(e.target.value)} className={fieldClasses}>
              <option value="All">All types</option>
              {types.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </label>

          <label className={labelClasses}>
            Sort by
            <select value={sort} onChange={e => setSort(e.target.value)} className={fieldClasses}>
              <option value="number">Pokédex number</option>
              <option value="name">Name A–Z</option>
            </select>
          </label>

          <label className="flex items-center gap-2 py-2 font-medium text-slate-800">
            <input type="checkbox" checked={onlyFavourites}
              onChange={e => setOnlyFavourites(e.target.checked)} />
            Favourites only
          </label>

          <button type="button" onClick={clearFilters}
            className="cursor-pointer rounded-md bg-blue-200 px-4 py-2 text-black">
            Clear filters
          </button>
        </div>

        <p className="!text-center text-slate-800" aria-live="polite">
          Showing {filtered.length} of {roster.length} Pokémon
        </p>

        {filtered.length === 0 && (
          <p className="!text-center text-slate-800">No Pokémon match these filters.</p>
        )}

        {starters.length > 0 && (
          <Section title={STARTERS}>
            <div id="roster" className="flex flex-wrap items-start justify-center gap-4">
              {starters.map(pokemon => (
                <div key={pokemon.id} className="w-full md:w-[calc(50%-0.5rem)] lg:w-[calc(33.333%-0.667rem)] xl:w-[calc(25%-0.75rem)]">
                  <PokemonCard pokemon={pokemon}
                  selected={team.ids.includes(pokemon.id)} isCaptain={team.captainId === pokemon.id}
                  locked={team.locked} onSelect={() => team.toggle(pokemon.id)}
                  isFavourite={favourites.includes(pokemon.id)} onFavourite={() => toggleFavourite(pokemon.id)}
                  isOpen={openId === pokemon.id} onToggle={() => toggleDetails(pokemon.id)} />
                  </div>
                ))}
                </div>
          </Section>
        )}

        {others.length > 0 && (
          <Section title={OTHERS}>
            <div className={gridClasses}>
              {others.map(pokemon => (
                <PokemonCard key={pokemon.id} pokemon={pokemon}
                  selected={team.ids.includes(pokemon.id)} isCaptain={team.captainId === pokemon.id}
                  locked={team.locked} onSelect={() => team.toggle(pokemon.id)}
                  isFavourite={favourites.includes(pokemon.id)} onFavourite={() => toggleFavourite(pokemon.id)}
                  isOpen={openId === pokemon.id} onToggle={() => toggleDetails(pokemon.id)} />
              ))}
            </div>
          </Section>
        )}

        {totalPages > 1 && (
          <nav aria-label="Roster pages" className="flex items-center justify-center gap-4">
            <button type="button" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}
              className="cursor-pointer rounded-md bg-blue-200 px-4 py-2 text-black disabled:cursor-not-allowed disabled:opacity-40">
              Previous
            </button>
            <span>Page {currentPage} of {totalPages}</span>
            <button type="button" disabled={currentPage === totalPages} onClick={() => setPage(currentPage + 1)}
              className="cursor-pointer rounded-md bg-blue-200 px-4 py-2 text-black disabled:cursor-not-allowed disabled:opacity-40">
              Next
            </button>
          </nav>
        )}

        <Section title="Field Notebook">
          <TrainerNote roster={roster} />

          
        </Section>

      

        <Section title="Trainer’s Guide">
          <p className="text-black">Choosing your first Pokémon is exciting. Here are three tips.</p>
          <ul className="list-disc space-y-2 pl-5 text-black">
            <li>Choose a partner you like, because you will train together a lot.</li>
            <li>Learn which types are strong or weak against each other.</li>
            <li>Be patient, since every Pokémon needs time to grow.</li>
          </ul>
        </Section>
      </main>
        </>
  );
    

      return (
    <div className="flex min-h-screen flex-col bg-slate-100 text-slate-900">
      <Header teamCount={team.ids.length} />  
      <Routes>
        <Route path="/" element={rosterPage} />
        <Route path="/team" element={<TeamPage roster={roster} team={team} />} />   
        <Route path="/pokemon/:id" element={<PokemonPage roster={roster} />} />
        <Route path="/about" element={<About roster={roster} />} />
        <Route path="/types" element={<TypeMatchups />} />
        <Route path="/compare" element={<Compare roster={roster} />} />
        <Route path="/quiz" element={<Quiz roster={roster} />} />
        <Route path="*" element={<MissingPage title="Page not found" />} />
      </Routes>
      <Footer />
    </div>
  );
}
