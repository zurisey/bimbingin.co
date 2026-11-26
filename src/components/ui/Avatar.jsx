import { useState } from "react";

const SIZE_MAP = {
  xs: "w-8 h-8 text-[11px]",
  sm: "w-11 h-11 text-sm",
  md: "w-16 h-16 text-xl",
  lg: "w-24 h-24 text-3xl",
  xl: "w-32 h-32 md:w-36 md:h-36 text-5xl",
};

const ROUNDED_MAP = {
  full: "rounded-full",
  "2xl": "rounded-2xl",
  xl: "rounded-xl",
};

/**
 * Avatar terpusat mengikuti gaya lingkaran emerald (#123F36) & parchment (#E6DAC4) dari demo.
 */
export default function Avatar({ url, name, size = "md", rounded = "full", className = "" }) {
  const [broken, setBroken] = useState(false);
  const initial = name?.trim()?.charAt(0)?.toUpperCase() || "?";

  return (
    <div
      className={`relative shrink-0 overflow-hidden bg-bimbingin-dark text-bimbingin-beige flex items-center justify-center font-display uppercase border-[1.5px] border-bimbingin-dark/15 ${SIZE_MAP[size] || SIZE_MAP.md} ${ROUNDED_MAP[rounded] || ROUNDED_MAP.full} ${className}`}
    >
      {url && !broken ? (
        <img
          src={url}
          alt={name || "avatar"}
          loading="lazy"
          onError={() => setBroken(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <span>{initial}</span>
      )}
    </div>
  );
}
