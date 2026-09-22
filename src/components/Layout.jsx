import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { BookOpen, Menu, X } from "lucide-react";

export default function Layout({ children }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  // Tutup menu mobile otomatis setiap pindah halaman
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  // Kunci scroll body HANYA saat menu mobile terbuka (bukan sepanjang waktu)
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [menuOpen]);

  return (
    // PENTING: min-h-screen (bukan h-screen + overflow-hidden).
    // Versi lama mengunci tinggi halaman ke layar & memotong konten yang lebih
    // panjang dari viewport (Register, Tentang Kami, dst jadi tidak bisa discroll).
    <div className="min-h-screen flex flex-col font-sans bg-bimbingin-beige selection:bg-bimbingin-teal selection:text-white">
      <header className="sticky top-0 bg-white/80 backdrop-blur-md border-b border-bimbingin-teal/20 flex-none z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 h-16 md:h-20 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-xl md:text-2xl font-extrabold text-bimbingin-dark tracking-tight">
            <BookOpen className="w-6 h-6 md:w-7 md:h-7 text-bimbingin-teal" />
            bimbingin<span className="text-bimbingin-mustard">.id</span>
          </Link>

          {/* Nav desktop */}
          <nav className="hidden md:flex gap-8 items-center">
            <Link to="/tentang-kami" className="text-sm font-bold text-slate-600 hover:text-bimbingin-teal transition-colors">Tentang Kami</Link>
            <div className="flex items-center gap-4 pl-8 border-l border-slate-300">
              <Link to="/login" className="text-sm font-bold text-bimbingin-dark hover:text-bimbingin-teal transition-colors">Masuk</Link>
              <Link to="/register" className="px-6 py-2.5 text-sm font-bold bg-bimbingin-dark text-white rounded-lg hover:bg-bimbingin-teal transition-all hover:shadow-md active:scale-95 shadow-sm">
                Daftar Akun
              </Link>
            </div>
          </nav>

          {/* Tombol menu mobile */}
          <button
            onClick={() => setMenuOpen(v => !v)}
            className="md:hidden p-2 -mr-2 text-bimbingin-dark rounded-lg hover:bg-black/5 active:scale-90 transition-all"
            aria-label="Buka menu"
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Dropdown menu mobile */}
        <div
          className={`md:hidden overflow-hidden transition-all duration-300 ease-in-out border-t border-bimbingin-teal/10 bg-white/95 backdrop-blur-md ${
            menuOpen ? "max-h-64 opacity-100" : "max-h-0 opacity-0"
          }`}
        >
          <div className="px-4 py-4 flex flex-col gap-1">
            <Link to="/tentang-kami" className="px-3 py-3 rounded-lg text-sm font-bold text-slate-700 hover:bg-bimbingin-beige transition-colors">Tentang Kami</Link>
            <Link to="/login" className="px-3 py-3 rounded-lg text-sm font-bold text-bimbingin-dark hover:bg-bimbingin-beige transition-colors">Masuk</Link>
            <Link to="/register" className="mt-1 px-3 py-3 rounded-lg text-sm font-bold text-center bg-bimbingin-dark text-white hover:bg-bimbingin-teal transition-colors">
              Daftar Akun
            </Link>
          </div>
        </div>
      </header>

      {/* flex-1 + konten bisa tumbuh natural, tidak lagi dipaksa 1 layar penuh */}
      <main
        key={location.pathname}
        className="flex-1 w-full max-w-7xl mx-auto flex items-center justify-center px-4 sm:px-6 lg:px-12 py-10 md:py-14 animate-fade-in-up"
      >
        {children}
      </main>

      <footer className="flex-none border-t border-bimbingin-teal/15 bg-white/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 py-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
          <p className="text-[11px] md:text-xs font-semibold text-slate-500">
            © {new Date().getFullYear()} bimbingin.id — Lulus skripsi tanpa stres.
          </p>
          <div className="flex items-center gap-5">
            <Link to="/tentang-kami" className="text-[11px] md:text-xs font-bold text-slate-500 hover:text-bimbingin-teal transition-colors">Tentang Kami</Link>
            <Link to="/register" className="text-[11px] md:text-xs font-bold text-slate-500 hover:text-bimbingin-teal transition-colors">Daftar</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}