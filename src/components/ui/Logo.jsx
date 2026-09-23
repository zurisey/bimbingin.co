import { useState } from "react";
import { BookOpen } from "lucide-react";

/**
 * Logo bimbingin.co. Mencoba memuat /images/logo.png (taruh file kamu di
 * public/images/logo.png) — kalau belum ada / gagal dimuat, otomatis jatuh
 * ke ikon buku (lucide) supaya tampilan tidak pernah rusak/broken-image.
 */
export default function Logo({ showText = true, iconSize = "w-7 h-7", textSize = "text-2xl", className = "" }) {
  const [imgError, setImgError] = useState(false);

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {!imgError ? (
        <img
          src="/images/logo.png"
          alt="bimbingin.co"
          onError={() => setImgError(true)}
          className={`${iconSize} object-contain rounded-lg`}
        />
      ) : (
        <BookOpen className={`${iconSize} text-bimbingin-teal`} />
      )}
      {showText && (
        <span className={`${textSize} font-extrabold text-bimbingin-dark tracking-tight`}>
          bimbingin<span className="text-bimbingin-mustard">.co</span>
        </span>
      )}
    </div>
  );
}