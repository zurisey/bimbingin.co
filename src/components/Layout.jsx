import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import Logo from "./ui/Logo";

export default function Layout({ children }) {
  const location = useLocation();
  const [menuOpenPath, setMenuOpenPath] = useState(null);
  const menuOpen = menuOpenPath === location.pathname;

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [menuOpen]);

  const toggleMenu = () => {
    setMenuOpenPath((prev) => (prev === location.pathname ? null : location.pathname));
  };

  return (
    <div className="min-h-screen flex flex-col font-sans selection:bg-bimbingin-dark selection:text-bimbingin-mustard">
      {/* Header gaya top-header emas dari demo */}
      <header className="sticky top-0 z-50 bg-bimbingin-mustard rounded-b-[28px] md:rounded-b-[40px] shadow-sm">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 h-16 md:h-20 flex items-center justify-between">
          <Link to="/" className="hover:opacity-90 transition-opacity">
            <Logo iconSize="w-9 h-9" textSize="text-2xl md:text-[26px]" />
          </Link>

          {/* Nav desktop */}
          <nav className="hidden md:flex gap-6 items-center">
            <Link to="/tentang-kami" className="text-sm font-bold text-bimbingin-espresso hover:text-bimbingin-dark transition-colors">
              Tentang Kami
            </Link>
            <Link to="/preview" className="text-sm font-bold text-bimbingin-espresso/80 hover:text-bimbingin-dark transition-colors">
              Demo UI
            </Link>
            <div className="flex items-center gap-3 pl-5 border-l border-bimbingin-espresso/20">
              <Link
                to="/login"
                className="px-5 py-2 text-sm font-bold text-bimbingin-dark bg-bimbingin-input border-2 border-bimbingin-dark rounded-full hover:bg-bimbingin-beige transition-all"
              >
                Masuk
              </Link>
              <Link
                to="/register"
                className="px-6 py-2 text-sm font-display tracking-wide bg-bimbingin-dark text-bimbingin-mustard rounded-full hover:bg-bimbingin-teal transition-all shadow-sm"
              >
                Daftar Yuk
              </Link>
            </div>
          </nav>

          {/* Tombol menu mobile */}
          <button
            type="button"
            onClick={toggleMenu}
            className="md:hidden p-2 -mr-2 text-bimbingin-espresso rounded-full hover:bg-black/10 active:scale-90 transition-all"
            aria-label="Buka menu"
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Dropdown menu mobile */}
        <div
          className={`md:hidden overflow-hidden transition-all duration-300 ease-in-out border-t border-bimbingin-espresso/15 bg-bimbingin-panel rounded-b-[28px] ${
            menuOpen ? "max-h-72 opacity-100" : "max-h-0 opacity-0"
          }`}
        >
          <div className="px-5 py-4 flex flex-col gap-1.5">
            <Link to="/tentang-kami" className="px-4 py-2.5 rounded-xl text-sm font-bold text-bimbingin-espresso hover:bg-bimbingin-dark hover:text-bimbingin-mustard transition-colors">
              Tentang Kami
            </Link>
            <Link to="/preview" className="px-4 py-2.5 rounded-xl text-sm font-bold text-bimbingin-espresso hover:bg-bimbingin-dark hover:text-bimbingin-mustard transition-colors">
              Demo UI
            </Link>
            <Link to="/login" className="px-4 py-2.5 rounded-xl text-sm font-bold text-bimbingin-dark bg-bimbingin-input border border-bimbingin-dark/25 text-center">
              Masuk
            </Link>
            <Link to="/register" className="mt-1 px-4 py-2.5 rounded-full text-base font-display text-center bg-bimbingin-dark text-bimbingin-mustard">
              Daftar Akun
            </Link>
          </div>
        </div>
      </header>

      <main
        key={location.pathname}
        className="flex-1 w-full max-w-7xl mx-auto flex items-center justify-center px-4 sm:px-6 lg:px-10 py-8 md:py-12 animate-fade-in-up"
      >
        {children}
      </main>

      <footer className="flex-none border-t border-bimbingin-dark/15 bg-bimbingin-panel/80">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <p className="text-xs font-semibold text-bimbingin-muted">
            © {new Date().getFullYear()} bimbingin.co — Platform Mentoring Akademik Terpercaya.
          </p>
          <div className="flex items-center gap-5">
            <Link to="/tentang-kami" className="text-xs font-bold text-bimbingin-dark hover:underline">Tentang Kami</Link>
            <Link to="/preview" className="text-xs font-bold text-bimbingin-dark hover:underline">Demo</Link>
            <Link to="/register" className="text-xs font-bold text-bimbingin-dark hover:underline">Daftar</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
