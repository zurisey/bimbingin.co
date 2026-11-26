/** Input gaya pill-field (#F2ECE2) + label opsional + state error bergetar lembut. */
export default function FormField({ label, error, shakeKey, className = "", inputClassName = "", ...props }) {
  return (
    <div className={className}>
      {label && (
        <label className={`text-xs font-bold pl-3 block mb-1.5 ${error ? "text-[#E02424]" : "text-bimbingin-dark/80"}`}>
          {label}
        </label>
      )}
      <div key={shakeKey || 0} className={`pill-field pill-field--sm ${error ? "pill-field--error animate-gentle-shake" : ""}`}>
        <input
          {...props}
          className={`w-full bg-transparent outline-none text-bimbingin-dark font-medium ${inputClassName}`}
        />
      </div>
      {error && (
        <p className="text-xs font-semibold text-[#E02424] pl-3 mt-1 animate-fade-in">
          {error}
        </p>
      )}
    </div>
  );
}

/** Varian dengan ikon kanan/kiri dan optional rightElement. */
export function IconField({ label, icon, rightElement, error, shakeKey, className = "", inputClassName = "", ...props }) {
  return (
    <div className={className}>
      {label && (
        <label className={`text-xs font-bold pl-3 block mb-1.5 ${error ? "text-[#E02424]" : "text-bimbingin-dark/80"}`}>
          {label}
        </label>
      )}
      <div key={shakeKey || 0} className={`pill-field ${error ? "pill-field--error animate-gentle-shake" : ""}`}>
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
      {error && (
        <p className="text-xs font-semibold text-[#E02424] pl-3 mt-1 animate-fade-in">
          {error}
        </p>
      )}
    </div>
  );
}

/** Varian select dengan pill-field. */
export function SelectField({ label, error, shakeKey, className = "", children, ...props }) {
  return (
    <div className={className}>
      {label && (
        <label className={`text-xs font-bold pl-3 block mb-1.5 ${error ? "text-[#E02424]" : "text-bimbingin-dark/80"}`}>
          {label}
        </label>
      )}
      <div key={shakeKey || 0} className={`pill-field pill-field--sm ${error ? "pill-field--error animate-gentle-shake" : ""}`}>
        <select
          {...props}
          className="w-full bg-transparent outline-none text-bimbingin-dark font-medium cursor-pointer"
        >
          {children}
        </select>
      </div>
      {error && (
        <p className="text-xs font-semibold text-[#E02424] pl-3 mt-1 animate-fade-in">
          {error}
        </p>
      )}
    </div>
  );
}
