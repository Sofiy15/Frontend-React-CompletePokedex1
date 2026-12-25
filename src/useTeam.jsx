import { useEffect, useState } from "react";

const TEAM_KEY = "pokedex-team-v1";
export const TEAM_SIZE = 6;

function loadTeam(knownIds) {
  try {
    const saved = JSON.parse(localStorage.getItem(TEAM_KEY));
    const list = Array.isArray(saved?.ids) ? saved.ids : [];
    const ids = [...new Set(list)].filter(id => knownIds.includes(id)).slice(0, TEAM_SIZE);
    const captainId = ids.includes(saved?.captainId) ? saved.captainId : null;
    return { ids, captainId };
  } catch {
    return { ids: [], captainId: null };
  }
}

export default function useTeam(knownIds) {
  const [team, setTeam] = useState(() => loadTeam(knownIds));
  const [pendingId, setPendingId] = useState(null); 
  useEffect(() => {
    try {
      localStorage.setItem(TEAM_KEY, JSON.stringify(team));
    } catch {
      
    }
  }, [team]);

  const locked = pendingId !== null;

  function remove(id) {
    if (locked) return;
    setTeam(({ ids, captainId }) => ({
      ids: ids.filter(member => member !== id),
      captainId: captainId === id ? null : captainId,
    }));
  }

  function toggle(id) {
    if (locked) return;
    if (team.ids.includes(id)) remove(id);
    else if (team.ids.length < TEAM_SIZE) setTeam({ ...team, ids: [...team.ids, id] });
    else setPendingId(id);
  }

  function replace(oldId) {
    if (!locked || !team.ids.includes(oldId)) return;
    setTeam({
      ids: team.ids.map(member => (member === oldId ? pendingId : member)),
      captainId: team.captainId === oldId ? null : team.captainId,
    });
    setPendingId(null);
  }

  function makeCaptain(id) {
    if (!locked && team.ids.includes(id)) setTeam({ ...team, captainId: id });
  }


  function move(id, step) {
    const from = team.ids.indexOf(id);
    const to = from + step;
    if (locked || from < 0 || to < 0 || to >= team.ids.length) return;
    const ids = [...team.ids];
    [ids[from], ids[to]] = [ids[to], ids[from]];
    setTeam({ ...team, ids });
  }

  function clear() {
    if (!locked) setTeam({ ids: [], captainId: null });
  }

  return {
    ...team, pendingId, locked,
    toggle, remove, replace, makeCaptain, move, clear,
    cancel: () => setPendingId(null),
  };
}