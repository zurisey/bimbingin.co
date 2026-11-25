import { useState } from "react";

/**
 * Logo bimbingin.co mengikuti brand lockup pada demo (mark `b.` + display title Orelega One).
 */
export default function Logo({ showText = true, iconSize = "w-9 h-9", textSize = "text-2xl", className = "" }) {
  const [imgError, setImgError] = useState(false);

  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      {!imgError ? (
        <img
          src="/images/logo.png"
          alt="bimbingin.co"
          onError={() => setImgError(true)}
          className={`${iconSize} object-contain rounded-xl`}
        />
      ) : (
        <span className={`${iconSize} rounded-xl bg-bimbingin-dark text-bimbingin-mustard font-display flex items-center justify-center text-xl leading-none shadow-sm`}>
          b.
        </span>
      )}
      {showText && (
        <span className={`${textSize} font-display text-bimbingin-dark tracking-wide`}>
          bimbingin<span className="text-bimbingin-espresso">.co</span>
        </span>
      )}
    </div>
  );
}
