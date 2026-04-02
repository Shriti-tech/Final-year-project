export default function StatCard({ label, value, accent }) {
  return (
    <div className="card-surface rounded-3xl p-5 shadow-soft">
      <div className={`mb-3 h-2 w-16 rounded-full ${accent}`} />
      <p className="text-sm uppercase tracking-[0.22em] text-slate-500">{label}</p>
      <p className="title-font mt-3 text-3xl font-bold text-slate-900">{value}</p>
    </div>
  );
}
