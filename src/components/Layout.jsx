import { Link } from "react-router-dom";
import { BookOpen } from "lucide-react";

export default function Layout({ children }) {
  return (
    // h-screen dan overflow-hidden mengunci halaman agar tidak ada scroll yang bocor
    <div className="h-screen flex flex-col font-sans bg-bimbingin-beige overflow-hidden selection:bg-bimbingin-teal selection:text-white">
      <header className="bg-white/80 backdrop-blur-md border-b border-bimbingin-teal/20 flex-none z-50">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 h-20 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-2xl font-extrabold text-bimbingin-dark tracking-tight">
            <BookOpen className="w-7 h-7 text-bimbingin-teal" />
            bimbingin<span className="text-bimbingin-mustard">.id</span>
          </Link>
          
          <nav className="hidden md:flex gap-8 items-center">
            <Link to="/tentang-kami" className="text-sm font-bold text-slate-600 hover:text-bimbingin-teal transition">Tentang Kami</Link>
            
            <div className="flex items-center gap-4 pl-8 border-l border-slate-300">
              <Link to="/login" className="text-sm font-bold text-bimbingin-dark hover:text-bimbingin-teal transition">Masuk</Link>
              <Link to="/register" className="px-6 py-2.5 text-sm font-bold bg-bimbingin-dark text-white rounded-lg hover:bg-bimbingin-teal transition shadow-sm">
                Daftar Akun
              </Link>
            </div>
          </nav>
        </div>
      </header>
      
      {/* flex-1 agar konten mengambil sisa ruang yang ada */}
      <main className="flex-1 w-full max-w-7xl mx-auto flex items-center justify-center px-6 lg:px-12">
        {children}
      </main>
    </div>
  );
}