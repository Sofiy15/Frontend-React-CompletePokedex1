import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const PER_PAGE = 30;

export default function About({ roster }) {
  const [list, setList] = useState([]);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);

  const totalPages = Math.ceil(list.length / PER_PAGE);
  const visible = list.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  function goTo(number) {
    setPage(number);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const buttonClasses = "cursor-pointer rounded-md bg-blue-200 px-4 py-2 text-black disabled:cursor-not-allowed disabled:opacity-40";

  useEffect(() => {
    let ignore = false;

    async function fetchList() {
      try {
        
        const response = await fetch("https://pokeapi.co/api/v2/pokemon?limit=1025");
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        if (ignore) return;

        
        setList(data.results.map(item => ({
          id: Number(item.url.split("/").filter(Boolean).pop()),
          name: item.name,
        })));
      } catch {
        if (!ignore) setError("Could not load the Pokémon list. Refresh to try again.");
      }
    }

    fetchList();
    return () => { ignore = true; };
  }, []);

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 text-center">
      <h2 className="text-2xl font-bold">All Pokémon</h2>
      {error && <p role="alert" className="!text-center text-red-700">{error}</p>}
      {!error && list.length === 0 && <p className="!text-center">Loading…</p>}

      <div className="flex flex-wrap justify-center gap-3">
        {visible.map(pokemon => {
          const card = (
            <>
              <img
                src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${pokemon.id}.png`}
                alt="" loading="lazy" className="h-28 w-full object-contain" />
              <span className="capitalize">{pokemon.name}</span>
            </>
          );
          const classes = "flex w-36 flex-col items-center rounded-md border bg-white p-3 text-black";

         
          return roster.some(p => p.id === pokemon.id) ? (
            <Link key={pokemon.id} to={`/pokemon/${pokemon.id}`} className={classes}>{card}</Link>
          ) : (
            <div key={pokemon.id} className={classes}>{card}</div>
          );
        })}
      </div>

      {totalPages > 1 && (
        <nav aria-label="Pokémon pages" className="mt-6 flex items-center justify-center gap-4">
          <button type="button" className={buttonClasses} disabled={page === 1} onClick={() => goTo(page - 1)}>
            Previous
          </button>
          <span>Page {page} of {totalPages}</span>
          <button type="button" className={buttonClasses} disabled={page === totalPages} onClick={() => goTo(page + 1)}>
            Next
          </button>
        </nav>
      )}
    </main>
  );
}
