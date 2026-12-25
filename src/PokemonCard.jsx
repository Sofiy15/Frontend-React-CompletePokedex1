import { useState } from "react";
import PokemonDetails from './PokemonDetail.jsx'
import { Link } from "react-router-dom";

const COLORS = {
  normal: "#6b6b57", fire: "#c2410c", water: "#1d4ed8", electric: "#a16207", grass: "#15803d",
  ice: "#0e7490", fighting: "#991b1b", poison: "#7e22ce", ground: "#92400e", flying: "#4f46e5",
  psychic: "#be185d", bug: "#4d7c0f", rock: "#78622b", ghost: "#553c7b", dragon: "#5b21b6",
  dark: "#3f3f46", steel: "#475569", fairy: "#a21caf",
};


export default function PokemonCard({ pokemon, isOpen, onToggle, selected, isCaptain, locked, onSelect, isFavourite, onFavourite }) {

  
  const src = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${pokemon.id}.png`;


const [level, setLevel] = useState(1);
function lowerLevel(){
  setLevel(previous => previous - 1);
}

function raiseLevel(){
  setLevel(previous => previous + 1);
}

function resetLevel(){
  setLevel(0);
}

const buttonClasses = "rounded-sm border px-2 py-1 text-sm disabled:cursor-not-allowed disabled:opacity-50" 


  return (
  
    <article className={`relative rounded-xl border bg-white p-4 ${selected ? "ring-4 ring-green-600" : ""}`}>
      <button
      type="button"
      onClick={onFavourite}
      aria-pressed={isFavourite}
      aria-label={`Favourite ${pokemon.name}`}
      className="absolute right-1 top-1 z-10 flex h-11 w-11 cursor-pointer items-center justify-center text-2xl text-red-600">
        {isFavourite ? "♥" : "♡"}
        </button>
      <img src={src} alt={pokemon.name} className="h-40 w-full object-contain" />
      <p className="!text-center text-m font-semibold text-slate-500">
        #{String(pokemon.id).padStart(3,"0")}
      </p>
      
      <h3 className="text-xl text-black-100 font-bold">
  <Link to={`/pokemon/${pokemon.id}`} className="after:absolute after:inset-0">{pokemon.name}</Link>
  </h3>
  
  <span
  style={{ backgroundColor: COLORS[pokemon.type.toLowerCase()] ?? "#475569" }}
  className="mt-2 inline-block rounded-full px-3 py-1 text-sm font-semibold text-white">
  {pokemon.type}
  </span>

      <div className="relative z-10 mt-2 flex flex-wrap justify-center gap-2">
        
      <button className={`py-1 px-2 rounded-sm border font-medium text-black cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ${selected ? "bg-yellow-300" : "bg-green-400"}`}
  type="button" aria-pressed={selected} onClick={onSelect} disabled={locked}>
  Select for team
</button>

        <button type="button" className={`${buttonClasses} bg-white text-black`} aria-expanded={isOpen} onClick={onToggle}>
  {isOpen ? "Hide details" : "Show details"}
</button>
</div>

      <p className="mt-2 text-center font-semibold">{selected ? "On your team" : "Not selected"}</p>

      {isOpen && (
        <div className="relative z-10 mt-2 text-center text-black">
          <p className="text-black">{pokemon.description}</p>
           <PokemonDetails id={pokemon.id} />
          <p className="font-semibold text-black">Training level: {level} / 5</p>
          <div className="mt-2 flex flex-wrap justify-center gap-2 text-black">

            <button className={`${buttonClasses} bg-white text-black`} type="button" onClick={lowerLevel} disabled={level === 1}> -1 </button>
            
            <button className={`${buttonClasses} bg-white text-black`} type="button" onClick={raiseLevel} disabled={level === 5}> +1 </button>
            
            <button className={`${buttonClasses} bg-white text-black`} type="button" onClick={resetLevel}>Reset</button>
          </div>
        </div>
      )}

    </article>
  );
}
