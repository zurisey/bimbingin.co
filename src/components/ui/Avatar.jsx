import { useState } from "react";

const SIZE_MAP = {
  xs: "w-8 h-8 text-[10px]",
  sm: "w-10 h-10 text-sm",
  md: "w-12 h-12 text-lg",
  lg: "w-20 h-20 text-2xl",
  xl: "w-24 h-24 md:w-32 md:h-32 text-4xl md:text-5xl",
};

const ROUNDED_MAP = {
  full: "rounded-full",
  "2xl": "rounded-2xl",
  xl: "rounded-xl",
};

/**
 * Avatar terpusat — dipakai di semua halaman (chat, riwayat, pencarian mentor,
 * profil, admin) supaya foto profil siswa & mentor tampil konsisten dan
 * SELALU dicoba dulu sebelum jatuh ke inisial nama.
 */
export default function Avatar({ url, name, size = "md", rounded = "2xl", className = "" }) {
  const [broken, setBroken] = useState(false);
  const initial = name?.trim()?.charAt(0)?.toUpperCase() || "?";

  return (
    <div
      className={`relative shrink-0 overflow-hidden bg-bimbingin-dark text-bimbingin-mustard flex items-center justify-center font-extrabold uppercase ${SIZE_MAP[size]} ${ROUNDED_MAP[rounded]} ${className}`}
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
        initial
      )}
    </div>
  );
}