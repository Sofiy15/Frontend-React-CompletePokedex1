import { useState } from "react";

export default function PracticeCounter() {
  const [count, setCount] = useState(0);

  function addOne() {
    setCount(previousCount => previousCount + 1);
  }

  function minusOne() {
    setCount(previousCount => previousCount - 1);
  }

  function resetBtn() {
    setCount(0);
  }

  return (
    <div className="flex items-center justify-center gap-3 py-3">
      <button type="button" className="rounded border px-3" onClick={minusOne}>-1</button>
      <span>{count}</span>
      <button type="button" className="rounded border px-3" onClick={addOne}>+1</button>
      <button type="button" className="rounded border px-3" onClick={resetBtn}>Reset</button>
    </div>
  );
}