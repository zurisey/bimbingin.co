/** Input teks polos + label, dipakai di form Login/Register/Profile. */
export default function FormField({ label, className = "", inputClassName = "", ...props }) {
  return (
    <div className={className}>
      {label && <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest block mb-1.5">{label}</label>}
      <input
        {...props}
        className={`w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-bimbingin-teal font-medium transition-shadow ${inputClassName}`}
      />
    </div>
  );
}

/** Varian dengan ikon kiri (dipakai di Login untuk email/password). */
export function IconField({ label, icon, className = "", inputClassName = "", ...props }) {
  return (
    <div className={className}>
      {label && <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest block mb-2">{label}</label>}
      <div className="relative">
        {icon && <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">{icon}</span>}
        <input
          {...props}
          className={`w-full ${icon ? "pl-12" : "px-4"} pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-bimbingin-teal font-medium transition-shadow ${inputClassName}`}
        />
      </div>
    </div>
  );
}

/** Varian select, biar konsisten dengan FormField. */
export function SelectField({ label, className = "", children, ...props }) {
  return (
    <div className={className}>
      {label && <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest block mb-1.5">{label}</label>}
      <select
        {...props}
        className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-bimbingin-teal font-medium transition-shadow"
      >
        {children}
      </select>
    </div>
  );
}