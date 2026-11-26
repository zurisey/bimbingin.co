const VARIANTS = {
  primary: "bg-bimbingin-dark text-bimbingin-mustard hover:bg-bimbingin-teal shadow-sm hover:shadow-md font-display tracking-wide",
  emerald: "bg-bimbingin-dark text-bimbingin-beige hover:bg-bimbingin-teal shadow-sm hover:shadow-md font-display tracking-wide",
  secondary: "bg-bimbingin-input text-bimbingin-dark border-[1.5px] border-bimbingin-dark/60 hover:border-bimbingin-dark hover:bg-bimbingin-dark/10 font-display",
  outline: "bg-transparent text-bimbingin-dark border-[1.5px] border-bimbingin-dark/60 hover:bg-bimbingin-dark hover:text-bimbingin-beige",
  teal: "bg-bimbingin-dark/10 text-bimbingin-dark hover:bg-bimbingin-dark/20",
  mustard: "bg-bimbingin-mustard text-bimbingin-espresso hover:brightness-95 shadow-sm",
  success: "bg-bimbingin-dark text-bimbingin-beige hover:bg-bimbingin-teal shadow-sm",
  danger: "bg-red-50 text-red-600 hover:bg-red-100 border-[1.5px] border-red-200",
  dangerSolid: "bg-[#E02424] text-white hover:brightness-95 shadow-sm",
  ghost: "bg-bimbingin-input text-bimbingin-dark hover:bg-bimbingin-panel border border-bimbingin-dark/15",
};

const SIZES = {
  xs: "px-3 py-1.5 text-xs rounded-full",
  sm: "px-4 py-2 text-sm rounded-full",
  md: "px-5 py-2.5 text-sm md:text-base rounded-full",
  lg: "px-6 py-3 text-base md:text-lg rounded-full",
};

export default function Button({ variant = "primary", size = "md", fullWidth = false, className = "", children, ...props }) {
  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center gap-2 font-bold transition-all duration-500 ease-out active:scale-95 disabled:opacity-50 disabled:pointer-events-none disabled:active:scale-100 ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${fullWidth ? "w-full" : ""} ${className}`}
    >
      {children}
    </button>
  );
}
