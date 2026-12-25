import { useEffect, useState } from "react";

const CLASS_IDS = Array.from({ length: 25 }, (_, i) => i + 1);
const ROUNDS = 8;
const BEST_KEY = "pokedex-quiz-best-v1";

const shuffle = list => {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};


function newGame(pool) {
  return shuffle(pool).slice(0, ROUNDS).map(answer => {
    const wrong = shuffle(pool.filter(p => p.id !== answer.id)).slice(0, 3);
    return { answer, choices: shuffle([answer, ...wrong]) };
  });
}

function loadBest() {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
}

const start = { index: 0, picked: null, score: 0, streak: 0, bestStreak: 0, finished: false };

export default function Quiz({ roster }) {
  const pool = roster.filter(p => CLASS_IDS.includes(p.id));
  const [rounds, setRounds] = useState(() => newGame(pool));
  const [game, setGame] = useState(start);
  const [best, setBest] = useState(loadBest);
  const { index, picked, score, streak, bestStreak, finished } = game;
  const { answer, choices } = rounds[index];
  const answered = picked !== null;

  function choose(id) {
    if (answered || finished) return;
    const correct = id === answer.id;
    const newStreak = correct ? streak + 1 : 0;
    setGame({
      ...game, picked: id, score: score + (correct ? 1 : 0),
      streak: newStreak, bestStreak: Math.max(bestStreak, newStreak),
    });
  }

  function next() {
    if (index + 1 < rounds.length) {
      setGame({ ...game, index: index + 1, picked: null });
      return;
    }
    const newBest = Math.max(best, score);
    setBest(newBest);
    try {
      localStorage.setItem(BEST_KEY, String(newBest));
    } catch {

    }
    setGame({ ...game, finished: true });
  }

  function playAgain() {
    setRounds(newGame(pool));
    setGame(start);
  }


  useEffect(() => {
    function handleKey(event) {
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey || finished) return;
      const choice = choices[Number(event.key) - 1];
      if (choice) choose(choice.id);
      if (event.key === "Enter" && answered && !event.target.closest("a, button")) {
        event.preventDefault();
        next();
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  });

  const button = "cursor-pointer rounded-lg bg-yellow-300 px-4 py-2 font-semibold text-black";

  if (finished) {
    return (
      <main className="mx-auto w-full max-w-md flex-1 p-6 text-center">
        <h2 className="text-2xl font-bold">Results</h2>
        <dl className="my-4 grid grid-cols-2 gap-3">
          {[["Score", `${score} / ${rounds.length}`], ["Accuracy", `${Math.round((score / rounds.length) * 100)}%`],
            ["Best streak", bestStreak], ["Best score", `${best} / ${rounds.length}`]].map(([label, value]) => (
            <div key={label} className="rounded-xl bg-white p-4 text-black shadow">
              <dt>{label}</dt><dd className="text-2xl font-bold">{value}</dd>
            </div>
          ))}
        </dl>
        <button type="button" className={button} onClick={playAgain}>Play again</button>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 text-center">
      <div className="space-y-4 rounded-lg bg-white p-6 text-black shadow-xl">
        <h2 className="text-2xl font-bold">Who’s that Pokémon?</h2>

        <div>
          <p className="!mb-1 !text-center text-sm text-slate-600">Round {index + 1} of {rounds.length}</p>
          <div className="h-2 rounded-full bg-slate-200">
            <div className="h-2 rounded-full bg-red-600 transition-all duration-500"
              style={{ width: `${((index + (answered ? 1 : 0)) / rounds.length) * 100}%` }} />
          </div>
        </div>

        <dl className="grid grid-cols-3 gap-2">
          {[["Score", score], ["Streak", streak], ["Best streak", bestStreak]].map(([label, value]) => (
            <div key={label} className="rounded-xl bg-slate-100 p-2">
              <dt className="text-xs text-slate-600">{label}</dt>
              <dd className="text-xl font-bold">{value}</dd>
            </div>
          ))}
        </dl>

        <div className="rounded-2xl bg-gradient-to-b from-sky-100 to-sky-300 py-4">
          <img key={answer.id}
            src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${answer.id}.png`}
            alt={answered ? answer.name : "Mystery Pokémon silhouette"}
            className={`mx-auto h-56 w-56 object-contain ${answered ? "" : "brightness-0"}`} />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {choices.map((p, i) => {
            const isAnswer = answered && p.id === answer.id;
            const isWrong = answered && p.id === picked && !isAnswer;
            const colour = isAnswer ? "border-green-600 bg-green-200"
              : isWrong ? "border-red-600 bg-red-200"
              : answered ? "border-slate-200 bg-white opacity-50"
              : "border-slate-300 bg-white hover:-translate-y-1 hover:border-blue-500 hover:shadow-md";
            return (
              <button key={p.id} type="button" disabled={answered} onClick={() => choose(p.id)}
                className={`flex cursor-pointer items-center gap-3 rounded-xl border-2 p-3 font-semibold text-black transition disabled:cursor-default ${colour}`}>
                <span className="flex h-7 w-7 items-center justify-center rounded-md bg-slate-800 text-sm text-white">{i + 1}</span>
                <span className="flex-1 text-left">{p.name}</span>
                <span>{isAnswer && "✓"}{isWrong && "✗"}</span>
              </button>
            );
          })}
        </div>

        <div aria-live="polite" className="min-h-24">
          {answered ? (
            <>
              <p className={`!mb-2 !text-center font-bold ${picked === answer.id ? "text-green-700" : "text-red-700"}`}>
                {picked === answer.id ? "Correct!" : `Wrong. It was ${answer.name}.`}
              </p>
              <button type="button" className={button} onClick={next}>
                {index + 1 < rounds.length ? "Next (Enter)" : "See results (Enter)"}
              </button>
            </>
          ) : (
            <p className="!text-center text-sm text-slate-500">Press 1–4 or click an answer.</p>
          )}
        </div>
      </div>
    </main>
  );
}