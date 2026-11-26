import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Modal from "../components/ui/Modal";

export default function Home() {
  const navigate = useNavigate();
  const [showRoleChoice, setShowRoleChoice] = useState(false);
  const [imgError, setImgError] = useState(false);

  return (
    <div className="w-full flex justify-center items-center py-4 animate-fade-in-up">
      <div className="welcome-card flex flex-col lg:flex-row items-center justify-between gap-8 lg:gap-12">
        {/* Visual Mockup / Emblem */}
        <div className="w-full max-w-xs sm:max-w-sm lg:max-w-md flex items-center justify-center">
          {!imgError ? (
            <img
              src="/images/hero-mockup.png"
              alt="Tampilan aplikasi bimbingin.co"
              onError={() => setImgError(true)}
              className="w-full max-h-[340px] lg:max-h-[400px] object-contain drop-shadow-xl"
            />
          ) : (
            <div className="w-44 h-44 rounded-full bg-bimbingin-dark text-bimbingin-mustard flex items-center justify-center font-display text-7xl shadow-md">
              b.
            </div>
          )}
        </div>

        {/* Kolom Teks & Aksi mengikuti screen Awalan demo */}
        <div className="flex-1 flex flex-col items-center lg:items-start text-center lg:text-left">
          <span className="inline-block px-4 py-1 rounded-full bg-bimbingin-mustard/25 text-bimbingin-espresso text-xs font-bold uppercase tracking-wider mb-3 border border-bimbingin-mustard/50">
            Mentoring Akademik Terpercaya
          </span>

          <h1 className="welcome-title mb-3">
            bimbingin.co
          </h1>

          <p className="welcome-subtitle max-w-lg mb-7">
            Temukan mentor akademik terbaik untuk skripsi, tugas akhir, olah data, dan pengembangan keahlianmu — lulus lebih terarah tanpa stres.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-3.5 w-full sm:w-auto">
            <Link
              to="/login"
              className="btn-pill-primary w-full sm:w-48 h-12 !min-w-0 !px-5 text-lg"
            >
              Login
            </Link>
            <button
              type="button"
              onClick={() => setShowRoleChoice(true)}
              className="btn-pill-secondary w-full sm:w-48 h-12 !px-5 text-lg"
            >
              Daftar Akun
            </button>
          </div>

          <p className="mt-5 text-base text-bimbingin-dark">
            <span>Baru disini? </span>
            <button
              type="button"
              onClick={() => setShowRoleChoice(true)}
              className="link-indigo"
            >
              daftar yuk!!
            </button>
          </p>
        </div>
      </div>

      {/* Modal Pilihan Peran ("daftar yuk!!" dari demo) */}
      {showRoleChoice && (
        <Modal onClose={() => setShowRoleChoice(false)} maxWidth="max-w-md">
          <h3 className="font-display text-2xl md:text-3xl text-center text-bimbingin-dark mb-1">
            Daftar Sebagai Apa?
          </h3>
          <p className="text-center text-sm text-bimbingin-muted mb-6">
            Pilih peranmu untuk mulai menggunakan bimbingin.co
          </p>
          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={() => {
                setShowRoleChoice(false);
                navigate("/register?role=mahasiswa");
              }}
              className="text-left p-4 md:p-5 rounded-2xl border-[1.5px] border-bimbingin-dark/25 bg-bimbingin-input hover:bg-bimbingin-dark hover:border-bimbingin-dark group transition-all shadow-sm"
            >
              <strong className="block font-display text-lg text-bimbingin-dark group-hover:text-bimbingin-mustard">
                Mahasiswa (Mentee)
              </strong>
              <span className="text-sm text-bimbingin-muted group-hover:text-bimbingin-beige">
                Cari mentor, atur jadwal sesi, dan konsultasi tugas akhir.
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setShowRoleChoice(false);
                navigate("/register?role=mentor");
              }}
              className="text-left p-4 md:p-5 rounded-2xl border-[1.5px] border-bimbingin-dark/25 bg-bimbingin-input hover:bg-bimbingin-dark hover:border-bimbingin-dark group transition-all shadow-sm"
            >
              <strong className="block font-display text-lg text-bimbingin-dark group-hover:text-bimbingin-mustard">
                Mentor Akademik
              </strong>
              <span className="text-sm text-bimbingin-muted group-hover:text-bimbingin-beige">
                Bagikan keahlianmu, kelola jadwal, dan dapatkan penghasilan.
              </span>
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
