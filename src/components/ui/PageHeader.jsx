export default function PageHeader({ title, subtitle, action, className = "" }) {
  return (
    <div className={`mb-6 md:mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4 animate-fade-in-up ${className}`}>
      <div>
        <h1 className="font-display text-2xl md:text-4xl text-bimbingin-dark tracking-wide">{title}</h1>
        {subtitle && <p className="text-sm text-bimbingin-muted mt-1 font-medium">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
