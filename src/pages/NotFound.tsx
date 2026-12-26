import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="card mx-auto max-w-md p-10 text-center animate-fade-up">
      <p className="font-display text-6xl font-extrabold text-brand-strong text-glow">404</p>
      <h2 className="mt-3 font-display text-xl font-bold text-white">Page not found</h2>
      <p className="mt-2 text-sm text-muted">The page you're looking for doesn't exist in this school.</p>
      <Link to="/dashboard" className="mt-6 inline-block rounded-xl bg-brand px-6 py-2.5 text-sm font-bold text-white glow-red-sm transition-all hover:bg-brand-strong">
        Back to Dashboard
      </Link>
    </div>
  );
}
