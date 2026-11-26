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
      {/* Header melengkung emas minimalis */}
      <header className="sticky top-0 z-50 bg-bimbingin-mustard rounded-b-[20px] md:rounded-b-[26px] border-b border-bimbingin-espresso/10 shadow-sm">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 h-16 md:h-[68px] flex items-center justify-between">
          <Link to="/" className="hover:opacity-90 transition-opacity">
            <Logo iconSize="w-8 h-8" textSize="text-xl md:text-2xl" />
          </Link>

          {/* Nav desktop */}
          <nav className="hidden md:flex gap-6 items-center">
            <Link
              to="/tentang-kami"
              className="text-sm font-semibold text-bimbingin-espresso hover:text-bimbingin-dark transition-colors"
            >
              Tentang Kami
            </Link>
            <div className="flex items-center gap-2.5 pl-5 border-l border-bimbingin-espresso/15">
              <Link
                to="/login"
                className="px-5 py-2 text-sm font-semibold text-bimbingin-dark bg-bimbingin-input border-[1.5px] border-bimbingin-dark/40 rounded-full hover:border-bimbingin-dark hover:bg-bimbingin-beige transition-all"
              >
                Masuk
              </Link>
              <Link
                to="/register"
                className="px-5 py-2 text-sm font-display tracking-wide bg-bimbingin-dark text-bimbingin-mustard rounded-full hover:bg-bimbingin-teal transition-all shadow-sm"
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
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {/* Dropdown menu mobile */}
        <div
          className={`md:hidden overflow-hidden transition-all duration-300 ease-in-out border-t border-bimbingin-espresso/10 bg-bimbingin-panel rounded-b-[20px] ${
            menuOpen ? "max-h-64 opacity-100" : "max-h-0 opacity-0"
          }`}
        >
          <div className="px-5 py-4 flex flex-col gap-2">
            <Link to="/tentang-kami" className="px-4 py-2.5 rounded-xl text-sm font-semibold text-bimbingin-espresso hover:bg-bimbingin-dark hover:text-bimbingin-mustard transition-colors">
              Tentang Kami
            </Link>
            <Link to="/login" className="px-4 py-2.5 rounded-full text-sm font-semibold text-bimbingin-dark bg-bimbingin-input border-[1.5px] border-bimbingin-dark/30 text-center">
              Masuk
            </Link>
            <Link to="/register" className="px-4 py-2.5 rounded-full text-base font-display text-center bg-bimbingin-dark text-bimbingin-mustard">
              Daftar Akun
            </Link>
          </div>
        </div>
      </header>

      <main
        key={location.pathname}
        className="flex-1 w-full max-w-7xl mx-auto flex items-center justify-center px-4 sm:px-6 lg:px-10 py-6 md:py-10 animate-fade-in-up"
      >
        {children}
      </main>

      <footer className="flex-none border-t border-bimbingin-dark/10 bg-bimbingin-panel/70">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
          <p className="text-xs font-medium text-bimbingin-muted">
            © {new Date().getFullYear()} bimbingin.co — Platform Mentoring Akademik Terpercaya.
          </p>
          <div className="flex items-center gap-5">
            <Link to="/tentang-kami" className="text-xs font-semibold text-bimbingin-dark hover:underline">Tentang Kami</Link>
            <Link to="/login" className="text-xs font-semibold text-bimbingin-dark hover:underline">Masuk</Link>
            <Link to="/register" className="text-xs font-semibold text-bimbingin-dark hover:underline">Daftar</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
