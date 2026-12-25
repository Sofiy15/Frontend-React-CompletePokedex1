import { Link } from "react-router-dom";


export default function MissingPage({ title }) {
  return (
    <main className="flex-1 p-6 text-center">
      <h2 className="text-2xl font-bold">{title}</h2>
      <Link to="/" className="underline">Go home</Link>
    </main>
  );
}