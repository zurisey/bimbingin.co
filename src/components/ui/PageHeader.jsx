export default function PageHeader({ title, subtitle, action, className = "" }) {
  return (
    <div className={`mb-6 md:mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4 animate-fade-in-up ${className}`}>
      <div>
        <h1 className="text-2xl md:text-4xl font-extrabold text-slate-900 tracking-tight">{title}</h1>
        {subtitle && <p className="text-xs md:text-sm text-slate-500 mt-1.5 font-medium">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}