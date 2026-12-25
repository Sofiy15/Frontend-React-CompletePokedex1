import { useEffect, useRef } from "react";
import { TEAM_SIZE } from "./useTeam.jsx";

const buttonClasses =
  "cursor-pointer rounded-md border border-slate-300 bg-white px-3 py-1 text-sm text-black disabled:cursor-not-allowed disabled:opacity-40";

export default function TeamSummary({ roster, team }) {
  const { ids, captainId, pendingId, locked } = team;
  const panel = useRef(null);
  const getName = id => roster.find(pokemon => pokemon.id === id)?.name;

  useEffect(() => {
    if (pendingId !== null) panel.current?.focus();
  }, [pendingId]);

  return (
    <section className="rounded-xl border border-yellow-400 bg-slate-800 p-4 text-slate-100">
  <h2 className="text-center font-bold text-yellow-400">Your team</h2>
      <p className="!text-left text-sm" aria-live="polite">Team count: {ids.length} of {TEAM_SIZE}</p>

      {ids.length === 0 && <p className="!text-left text-sm">Your team is empty.</p>}

      <ol className="mb-3 flex flex-col gap-2">
        {ids.map((id, index) => (
          <li key={id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span>
              {index + 1}. {getName(id)}
              {id === captainId && <strong className="ml-2 text-yellow-300">★ Captain</strong>}
            </span>
            <span className="flex flex-wrap gap-2 text-black">
              <button type="button" className={buttonClasses} disabled={locked || id === captainId}
                onClick={() => team.makeCaptain(id)}>Make captain</button>
              <button type="button" className={buttonClasses} disabled={locked || index === 0}
                onClick={() => team.move(id, -1)}>Move up</button>
              <button type="button" className={buttonClasses} disabled={locked || index === ids.length - 1}
                onClick={() => team.move(id, 1)}>Move down</button>
              <button type="button" className={buttonClasses} disabled={locked}
                onClick={() => team.remove(id)}>Remove</button>
            </span>
          </li>
        ))}
      </ol>

      {locked && (
        <div ref={panel} tabIndex={-1} className="mb-3 text-center">
          <p className="!text-center font-semibold">{getName(pendingId)} is waiting to join. Who should it replace?</p>
          <div className="flex flex-wrap justify-center gap-2">
            {ids.map(id => (
              <button key={id} type="button" className={buttonClasses}
                onClick={() => team.replace(id)}>Replace {getName(id)}</button>
            ))}
            <button type="button" className={buttonClasses} onClick={team.cancel}>Cancel</button>
          </div>
        </div>
      )}

      <div className="text-center">
        <button type="button" className={buttonClasses} disabled={locked || ids.length === 0}
          onClick={team.clear}>Clear team</button>
      </div>
    </section>
  );
}