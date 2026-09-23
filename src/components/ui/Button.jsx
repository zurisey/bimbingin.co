const VARIANTS = {
  primary: "bg-bimbingin-dark text-white hover:bg-bimbingin-teal shadow-md hover:shadow-lg",
  secondary: "bg-white text-bimbingin-dark border-2 border-bimbingin-dark hover:bg-bimbingin-beige",
  outline: "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50 shadow-sm",
  teal: "bg-bimbingin-teal/10 text-bimbingin-teal hover:bg-bimbingin-teal/20",
  mustard: "bg-bimbingin-mustard text-bimbingin-dark hover:brightness-95 shadow-sm",
  success: "bg-green-500 text-white hover:bg-green-600 shadow-sm",
  danger: "bg-red-50 text-red-600 hover:bg-red-100 border border-red-100",
  dangerSolid: "bg-red-500 text-white hover:bg-red-600 shadow-sm",
  ghost: "bg-slate-100 text-slate-600 hover:bg-slate-200",
};

const SIZES = {
  xs: "px-3 py-1.5 text-[10px] rounded-lg",
  sm: "px-4 py-2 text-xs rounded-lg",
  md: "px-5 py-3 text-sm rounded-xl",
  lg: "py-4 text-sm md:text-base rounded-xl",
};

/**
 * Tombol standar bimbingin.co. Semua varian memakai palet warna brand
 * (bimbingin-dark/teal/mustard) supaya nuansa antar-halaman seragam,
 * kecuali untuk aksi semantik (success/danger) yang tetap butuh warna
 * universal agar tetap mudah dikenali (hijau = aman, merah = bahaya).
 */
export default function Button({ variant = "primary", size = "md", fullWidth = false, className = "", children, ...props }) {
  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center gap-2 font-extrabold transition-all active:scale-95 disabled:opacity-50 disabled:pointer-events-none disabled:active:scale-100 ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${fullWidth ? "w-full" : ""} ${className}`}
    >
      {children}
    </button>
  );
}