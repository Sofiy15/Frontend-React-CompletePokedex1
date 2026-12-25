export const TYPE_COLORS = {
  normal: "#6b6b57", fire: "#c2410c", water: "#1d4ed8", electric: "#a16207", grass: "#15803d",
  ice: "#0e7490", fighting: "#991b1b", poison: "#7e22ce", ground: "#92400e", flying: "#4f46e5",
  psychic: "#be185d", bug: "#4d7c0f", rock: "#78622b", ghost: "#553c7b", dragon: "#5b21b6",
  dark: "#3f3f46", steel: "#475569", fairy: "#a21caf",
};

export const TYPES = Object.keys(TYPE_COLORS);

export async function getRelations(type) {
  const response = await fetch(`https://pokeapi.co/api/v2/type/${type.toLowerCase()}`);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const data = await response.json();
  return data.damage_relations;
}

