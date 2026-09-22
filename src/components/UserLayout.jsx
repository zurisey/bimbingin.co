import { Outlet, NavLink, useLocation } from "react-router-dom";
import { Home, Search, MessageCircle, Clock, User, BookOpen } from "lucide-react";

export default function UserLayout() {
  const location = useLocation();

  const navItems = [
    { path: "/app/home", icon: <Home size={22} />, label: "Beranda" },
    { path: "/app/search", icon: <Search size={22} />, label: "Cari" },
    { path: "/app/chat", icon: <MessageCircle size={22} />, label: "Chat" },
    { path: "/app/history", icon: <Clock size={22} />, label: "Riwayat" },
    { path: "/app/profile", icon: <User size={22} />, label: "Profil" },
  ];

  return (
    <div className="h-[100dvh] w-full flex flex-col bg-slate-50 font-sans overflow-hidden">

      {/* HEADER DESKTOP KECIL (Hanya di layar besar) */}
      <header className="hidden md:flex items-center px-8 h-16 bg-white border-b border-slate-200 shrink-0 shadow-sm z-10">
        <div className="flex items-center gap-2 text-xl font-extrabold text-bimbingin-dark tracking-tight">
          <BookOpen className="w-6 h-6 text-bimbingin-teal" />
          bimbingin<span className="text-bimbingin-mustard">.id</span>
        </div>
      </header>

      {/* AREA KONTEN UTAMA — satu-satunya area yang boleh scroll vertikal */}
      <main className="flex-1 w-full min-h-0 overflow-y-auto scroll-area pb-24 md:pb-28 relative">
        <div key={location.pathname} className="w-full max-w-7xl mx-auto md:px-8 lg:px-12 py-6 animate-fade-in">
          <Outlet />
        </div>
      </main>

      {/* BOTTOM NAVIGATION (Berlaku untuk Mobile & Desktop) */}
      <nav
        className="absolute bottom-0 left-0 w-full bg-white border-t border-slate-200 z-50 shadow-[0_-4px_25px_rgba(0,0,0,0.05)]"
        style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
      >
        <div className="w-full max-w-4xl mx-auto flex justify-around items-center px-2 py-3 md:py-4">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              children={({ isActive }) => (
                <div className={`flex flex-col items-center justify-center w-16 sm:w-20 md:w-28 transition-all duration-300 ${
                  item.label === 'Chat' && isActive
                    ? "text-bimbingin-dark"
                    : item.label === 'Chat'
                      ? "text-bimbingin-teal"
                      : isActive
                        ? "text-bimbingin-dark"
                        : "text-slate-400"
                }`}>
                  {item.label === 'Chat' ? (
                    <div className={`p-3 md:p-4 rounded-full mb-1 transition-all duration-300 shadow-md ${isActive ? 'bg-bimbingin-mustard -translate-y-2 scale-105' : 'bg-bimbingin-teal text-white'}`}>
                      <MessageCircle size={24} className="md:w-7 md:h-7" />
                    </div>
                  ) : (
                    <>
                      <div className={`transition-transform duration-300 ${isActive ? '-translate-y-1 scale-110' : ''}`}>
                        {item.icon}
                      </div>
                      <span className={`text-[10px] md:text-xs mt-1 md:mt-1.5 font-bold transition-all duration-300 ${isActive ? 'opacity-100 text-bimbingin-dark' : 'opacity-0 h-0 overflow-hidden'}`}>
                        {item.label}
                      </span>
                    </>
                  )}
                </div>
              )}
            />
          ))}
        </div>
      </nav>

    </div>
  );
}