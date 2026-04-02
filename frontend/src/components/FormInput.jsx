export default function FormInput({ label, as = 'input', options = [], className = '', ...props }) {
  const Component = as;

  return (
    <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
      <span>{label}</span>
      <Component
        className={`rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100 ${className}`}
        {...props}
      >
        {as === 'select'
          ? options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))
          : props.children}
      </Component>
    </label>
  );
}
