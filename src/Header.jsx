import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";

function showTeamHelp() {
  alert("Select the Pokémon you want on your team.");
}

function showRosterHelp() {
  alert("Choose a partner you like, because you will train together a lot.");
}

const navClasses = ({ isActive }) =>
  `px-4 py-2 rounded-md text-black ${isActive ? "bg-yellow-300 font-semibold" : "bg-blue-200"}`;

function getStartTheme() {
  try {
    const saved = localStorage.getItem("pokedex-theme");
    if (saved) return saved === "dark";
  } catch {
 
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function Header({ teamCount }) {
  const [dark, setDark] = useState(getStartTheme);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    try {
      localStorage.setItem("pokedex-theme", dark ? "dark" : "light");
    } catch {
      
    }
  }, [dark]);

  return (
    <header className="border-b-8 border-slate-900 bg-red-700 px-4 py-5">
  <div className="relative mx-auto w-full max-w-[62rem]">
    <img src="/pokemon.webp" alt="Pokémon logo" className="absolute left-0 top-1/2 h-11 w-11 -translate-y-1/2 object-contain" />
    <h1 className="text-3xl font-bold text-yellow-400">My PokédeX</h1>
    <button type="button" onClick={() => setDark(!dark)}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      title={dark ? "Light mode" : "Dark mode"}
      className="absolute right-0 top-1/2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-blue-200 text-xl">
      {dark ? "☀️" : "🌙"}
    </button>
  </div>
      <div className="mx-auto flex w-full max-w-[62rem] flex-wrap gap-2 *:flex-auto">
        <NavLink to="/" end className={navClasses}>Roster</NavLink>
        <NavLink to="/team" className={navClasses}>Team ({teamCount})</NavLink>
        <NavLink to="/about" className={navClasses}>Pokemon</NavLink>
        <NavLink to="/types" className={navClasses}>Type Match Stat</NavLink>
        <NavLink to="/compare" className={navClasses}>Compare Stat</NavLink>
        <NavLink to="/quiz" className={navClasses}>Quiz</NavLink>
        <button className="bg-blue-200 cursor-pointer px-4 py-2 rounded-md text-black" type="button" onClick={showTeamHelp}>Team help</button>
        <button className="bg-blue-200 cursor-pointer px-4 py-2 rounded-md text-black" type="button" onClick={showRosterHelp}>Roster Help</button>
      </div>
    </header>
  );
}

export default Header;