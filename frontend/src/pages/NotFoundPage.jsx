import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="card-surface max-w-md rounded-[2rem] p-10 text-center shadow-soft">
        <p className="text-sm uppercase tracking-[0.3em] text-slate-500">404</p>
        <h1 className="title-font mt-4 text-4xl font-bold text-slate-900">Page not found</h1>
        <p className="mt-3 text-slate-600">The page you requested does not exist.</p>
        <Link to="/" className="mt-6 inline-flex rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white">
          Go home
        </Link>
      </div>
    </div>
  );
}
