/** Input gaya pill-field (#F2ECE2) + label opsional dari design system demo. */
export default function FormField({ label, className = "", inputClassName = "", ...props }) {
  return (
    <div className={className}>
      {label && (
        <label className="text-xs font-bold text-bimbingin-dark/80 pl-3 block mb-1.5">
          {label}
        </label>
      )}
      <div className="pill-field pill-field--sm">
        <input
          {...props}
          className={`w-full bg-transparent outline-none text-bimbingin-dark font-medium ${inputClassName}`}
        />
      </div>
    </div>
  );
}

/** Varian dengan ikon kanan/kiri dan optional rightElement (mis. tombol eye toggle password). */
export function IconField({ label, icon, rightElement, className = "", inputClassName = "", ...props }) {
  return (
    <div className={className}>
      {label && (
        <label className="text-xs font-bold text-bimbingin-dark/80 pl-3 block mb-1.5">
          {label}
        </label>
      )}
      <div className="pill-field">
        <input
          {...props}
          className={`flex-1 bg-transparent outline-none text-bimbingin-dark font-medium ${inputClassName}`}
        />
        {rightElement ? (
          <div className="pill-field__icon">{rightElement}</div>
        ) : icon ? (
          <span className="pill-field__icon">{icon}</span>
        ) : null}
      </div>
    </div>
  );
}

/** Varian select dengan pill-field. */
export function SelectField({ label, className = "", children, ...props }) {
  return (
    <div className={className}>
      {label && (
        <label className="text-xs font-bold text-bimbingin-dark/80 pl-3 block mb-1.5">
          {label}
        </label>
      )}
      <div className="pill-field pill-field--sm">
        <select
          {...props}
          className="w-full bg-transparent outline-none text-bimbingin-dark font-medium cursor-pointer"
        >
          {children}
        </select>
      </div>
    </div>
  );
}
