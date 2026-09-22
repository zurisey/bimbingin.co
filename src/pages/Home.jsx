import { Link } from "react-router-dom";

export default function Home() {
  return (
    <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
      {/* Kolom Kiri: Ilustrasi */}
      <div className="w-full aspect-video border-2 border-dashed border-bimbingin-teal/40 rounded-3xl flex items-center justify-center bg-white/50 relative shadow-sm">
        <span className="text-bimbingin-teal font-bold text-sm lg:text-base tracking-wide uppercase">
          [ Area Mockup Aplikasi ]
        </span>
      </div>

      {/* Kolom Kanan: Teks & Tombol */}
      <div className="flex flex-col items-start text-left">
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
          <Link to="/register" className="flex-1 text-center px-6 py-3.5 bg-bimbingin-dark text-white font-bold text-base rounded-xl hover:bg-bimbingin-teal shadow-lg transition">
            Mulai Daftar User
          </Link>
          <Link to="/login" className="flex-1 text-center px-6 py-3.5 bg-white text-bimbingin-dark border-2 border-bimbingin-dark font-bold text-base rounded-xl hover:bg-bimbingin-beige transition">
            Masuk Akun
          </Link>
        </div>
      </div>
    </div>
  );
}