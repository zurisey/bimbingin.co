import { useState } from "react";
import { Link } from "react-router-dom";

export default function Home() {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
      {/* Kolom Kiri: Foto/Mockup Aplikasi */}
      <div className="w-full aspect-video rounded-3xl overflow-hidden relative shadow-sm border border-slate-200 bg-white/50 animate-fade-in-up">
        {!imgError ? (
          <img
            src="/images/hero-mockup.png"
            alt="Tampilan aplikasi bimbingin.co"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full border-2 border-dashed border-bimbingin-teal/40 rounded-3xl flex items-center justify-center">
            <span className="text-bimbingin-teal font-bold text-sm lg:text-base tracking-wide uppercase text-center px-6">
              [ Taruh foto di public/images/hero-mockup.png ]
            </span>
          </div>
        )}
      </div>

      {/* Kolom Kanan: Teks & Tombol */}
      <div className="flex flex-col items-start text-left animate-fade-in-up stagger-1">
        <div className="bg-bimbingin-mustard/20 text-bimbingin-dark font-extrabold px-4 py-1.5 rounded-full mb-6 text-xs uppercase tracking-wider border border-bimbingin-mustard/40">
          Akses Awal Terbatas
        </div>
        <h1 className="text-4xl lg:text-6xl font-extrabold text-slate-900 mb-6 tracking-tight leading-[1.1]">
          Lulus Lebih Cepat, <br /> <span className="text-bimbingin-teal">Tanpa Stres.</span>
        </h1>
        <p className="text-base lg:text-lg text-slate-700 mb-8 leading-relaxed max-w-lg font-medium">
          Platform micro-mentoring pertama yang menghubungkan mahasiswa tingkat akhir dengan pembimbing akademik tervalidasi.
        </p>
        <div className="flex flex-wrap gap-4 w-full">
          <Link to="/register" className="flex-1 text-center px-6 py-3.5 bg-bimbingin-dark text-white font-bold text-base rounded-xl hover:bg-bimbingin-teal shadow-lg transition-all hover:shadow-xl active:scale-95">
            Mulai Daftar User
          </Link>
          <Link to="/login" className="flex-1 text-center px-6 py-3.5 bg-white text-bimbingin-dark border-2 border-bimbingin-dark font-bold text-base rounded-xl hover:bg-bimbingin-beige transition-all active:scale-95">
            Masuk Akun
          </Link>
        </div>
      </div>
    </div>
  );
}