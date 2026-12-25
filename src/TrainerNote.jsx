import { useEffect, useState } from "react";

const NOTES_KEY = "pokedex-notes-v1";

function isNote(note) {
  return typeof note?.id === "string" && typeof note.pokemonId === "number" &&
    typeof note.title === "string" && typeof note.text === "string";
}


function loadNotes() {
  try {
    const saved = JSON.parse(localStorage.getItem(NOTES_KEY));
    return Array.isArray(saved) && saved.every(isNote) ? saved : [];
  } catch {
    return [];
  }
}

const emptyDraft = { pokemonId: "", title: "", text: "" };

const fieldClasses = "rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900";
const labelClasses = "flex flex-col gap-1 text-left font-medium text-black";
const buttonClasses = "cursor-pointer rounded-md px-3 py-2 text-black";
const errorClasses = "!mb-0 !text-left text-red-400";

export default function TrainerNote({ roster }) {

  const [draft, setDraft] = useState(emptyDraft);  
  const [notes, setNotes] = useState(loadNotes);         
  const [editingId, setEditingId] = useState(null); 
  const [deletingId, setDeletingId] = useState(null); 
  const [filter, setFilter] = useState("All");
  const [errors, setErrors] = useState({});
    useEffect(() => {
    try {
      localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
    } catch {

    }
  }, [notes]);



  const visibleNotes = notes.filter(
    note => filter === "All" || note.pokemonId === Number(filter)
  );

  function getName(id) {
    return roster.find(pokemon => pokemon.id === id)?.name;
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setDraft({ ...draft, [name]: value });
  }

  function resetForm() {
    setDraft(emptyDraft);
    setEditingId(null);
    setErrors({});
  }

  function validate(pokemonId, title, text) {
    const found = {};
    if (!pokemonId) found.pokemonId = "Choose a Pokémon.";

    if (title.length < 3 || title.length > 30) {
      found.title = "Title must be 3–30 characters.";
    } else if (notes.some(note =>
      note.id !== editingId &&
      note.pokemonId === pokemonId &&
      note.title.toLowerCase() === title.toLowerCase()
    )) {
      found.title = "This Pokémon already has a note with that title.";
    }

    if (text.length < 5 || text.length > 80) {
      found.text = "Note must be 5–80 characters.";
    }
    return found;
  }

  function handleSubmit(event) {
    event.preventDefault();
    const pokemonId = Number(draft.pokemonId);
    const title = draft.title.trim();
    const text = draft.text.trim();

    const found = validate(pokemonId, title, text);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    if (editingId === null) {
      setNotes([{ id: crypto.randomUUID(), pokemonId, title, text }, ...notes]);
    } else {
      setNotes(notes.map(note =>
        note.id === editingId ? { ...note, pokemonId, title, text } : note
      ));
    }
    resetForm();
  }

  function startEdit(note) {
    setDraft({ pokemonId: String(note.pokemonId), title: note.title, text: note.text });
    setEditingId(note.id);
    setDeletingId(null);
    setErrors({});
  }

  function deleteNote(id) {
    setNotes(notes.filter(note => note.id !== id));
    setDeletingId(null);
    if (id === editingId) resetForm();
  }

   return (
        <div className="flex flex-col gap-4">
    
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
        <label className={labelClasses}>
          Pokémon
          <select name="pokemonId" value={draft.pokemonId} onChange={handleChange} className={fieldClasses}>
            <option value="">Choose a Pokémon</option>
            {roster.map(pokemon => (
              <option key={pokemon.id} value={pokemon.id}>{pokemon.name}</option>
            ))}
          </select>
        </label>
        {errors.pokemonId && <p role="alert" className={errorClasses}>{errors.pokemonId}</p>}

        <label className={labelClasses}>
          Title
          <input name="title" value={draft.title} onChange={handleChange} className={fieldClasses} />
        </label>
        {errors.title && <p role="alert" className={errorClasses}>{errors.title}</p>}

        <label className={labelClasses}>
          Note
          <textarea name="text" value={draft.text} onChange={handleChange} className={fieldClasses} />
        </label>
        <p className="!mb-0 !text-right text-white">{draft.text.trim().length} / 80</p>
        {errors.text && <p role="alert" className={errorClasses}>{errors.text}</p>}

        <button type="submit" className={`${buttonClasses} bg-green-400`}>
          {editingId === null ? "Add note" : "Save changes"}
        </button>
        {editingId !== null && (
          <button type="button" onClick={resetForm} className={`${buttonClasses} bg-slate-200`}>
            Cancel
          </button>
        )}
      </form>

     
      <div className="flex flex-col gap-3">
        <label className={labelClasses}>
          Show notes for
          <select value={filter} onChange={e => setFilter(e.target.value)} className={fieldClasses}>
            <option value="All">All Pokémon</option>
            {roster.map(pokemon => (
              <option key={pokemon.id} value={pokemon.id}>{pokemon.name}</option>
            ))}
          </select>
        </label>

        <p className="!mb-0 !text-left text-black" aria-live="polite">
          Showing {visibleNotes.length} of {notes.length} notes
        </p>

        {notes.length === 0 && <p className="!mb-0 !text-center text-white">No notes yet.</p>}

        {notes.length > 0 && visibleNotes.length === 0 && (
          <div className="flex flex-col items-center gap-2 text-white">
            <p className="!mb-0">No notes for this Pokémon.</p>
            <button type="button" onClick={() => setFilter("All")} className={`${buttonClasses} bg-blue-200`}>
              Show all notes
            </button>
          </div>
        )}

                <ul className="flex max-h-80 flex-col gap-3 overflow-y-auto pr-2">
          {visibleNotes.map(note => (
            <li key={note.id} className="rounded-xl bg-white p-4 text-black">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-bold break-all">{note.title}</h3>
                <span className="rounded bg-emerald-100 px-2 py-1 text-sm text-emerald-900">
                  {getName(note.pokemonId)}
                </span>
              </div>
              <p className="!my-3 !text-left break-words">{note.text}</p>

              {deletingId === note.id ? (
                <div className="flex flex-wrap items-center justify-end gap-2">
                  <span>Delete this note?</span>
                  <button type="button" onClick={() => setDeletingId(null)} className={`${buttonClasses} bg-slate-200`}>
                    Keep note
                  </button>
                  <button type="button" onClick={() => deleteNote(note.id)} className={`${buttonClasses} bg-red-300`}>
                    Delete note
                  </button>
                </div>
              ) : (
                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => startEdit(note)} className={`${buttonClasses} bg-blue-200`}>
                    Edit
                  </button>
                  <button type="button" onClick={() => setDeletingId(note.id)} className={`${buttonClasses} bg-red-200`}>
                    Delete
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}