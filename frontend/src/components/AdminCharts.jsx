export function MiniBarChart({ title, points = [], valueFormatter = (value) => value }) {
  const max = Math.max(...points.map((point) => point.value), 1);

  return (
    <div className="rounded-3xl bg-white p-5 shadow-sm">
      <p className="text-sm font-semibold text-slate-800">{title}</p>
      <div className="mt-5 flex h-48 items-end gap-3">
        {points.map((point) => (
          <div key={point.label} className="flex flex-1 flex-col items-center gap-2">
            <div className="text-xs font-semibold text-slate-600">{valueFormatter(point.value)}</div>
            <div className="flex w-full items-end justify-center rounded-t-2xl bg-slate-100" style={{ height: '140px' }}>
              <div
                className="w-full rounded-t-2xl bg-gradient-to-t from-teal-500 via-cyan-500 to-sky-500"
                style={{ height: `${Math.max((point.value / max) * 100, 8)}%` }}
              />
            </div>
            <div className="text-center text-xs text-slate-500">{point.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function MiniDonutChart({ title, points = [] }) {
  const total = points.reduce((sum, point) => sum + point.value, 0) || 1;
  let current = 0;
  const colors = ['#0f766e', '#ea580c', '#2563eb', '#7c3aed'];
  const segments = points.map((point, index) => {
    const start = (current / total) * 100;
    current += point.value;
    const end = (current / total) * 100;
    return `${colors[index % colors.length]} ${start}% ${end}%`;
  }).join(', ');

  return (
    <div className="rounded-3xl bg-white p-5 shadow-sm">
      <p className="text-sm font-semibold text-slate-800">{title}</p>
      <div className="mt-5 flex items-center gap-6">
        <div
          className="flex h-36 w-36 items-center justify-center rounded-full"
          style={{ background: `conic-gradient(${segments})` }}
        >
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white text-sm font-semibold text-slate-700">
            {total}
          </div>
        </div>
        <div className="space-y-3">
          {points.map((point, index) => (
            <div key={point.label} className="flex items-center gap-3 text-sm text-slate-600">
              <span className="h-3 w-3 rounded-full" style={{ backgroundColor: colors[index % colors.length] }} />
              <span>{point.label}</span>
              <span className="font-semibold text-slate-800">{point.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function MiniLineChart({ title, points = [], valueFormatter = (value) => value }) {
  const max = Math.max(...points.map((point) => point.value), 1);
  const coordinates = points.map((point, index) => {
    const x = points.length === 1 ? 0 : (index / (points.length - 1)) * 100;
    const y = 100 - (point.value / max) * 100;
    return `${x},${y}`;
  }).join(' ');

  return (
    <div className="rounded-3xl bg-white p-5 shadow-sm">
      <p className="text-sm font-semibold text-slate-800">{title}</p>
      <div className="mt-4">
        <svg viewBox="0 0 100 100" className="h-40 w-full overflow-visible">
          <polyline fill="none" stroke="#0f766e" strokeWidth="3" points={coordinates} />
          {points.map((point, index) => {
            const x = points.length === 1 ? 0 : (index / (points.length - 1)) * 100;
            const y = 100 - (point.value / max) * 100;
            return <circle key={point.label} cx={x} cy={y} r="2.5" fill="#06b6d4" />;
          })}
        </svg>
        <div className="mt-2 grid grid-cols-3 gap-2 text-xs text-slate-500 md:grid-cols-6">
          {points.map((point) => (
            <div key={point.label} className="rounded-2xl bg-slate-50 px-3 py-2">
              <div>{point.label}</div>
              <div className="mt-1 font-semibold text-slate-700">{valueFormatter(point.value)}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
