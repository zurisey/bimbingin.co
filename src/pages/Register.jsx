import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { UserPlus, ArrowLeft, Mail, Lock, User, Building, BookOpen, Phone } from "lucide-react";

export default function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    university: "",
    fakultas: "",
    prodi: "",
    semester: "1",
    gender: "Laki-laki",
    phone: "",
    password: ""
  });
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage("");

    try {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            full_name: formData.full_name,
            university: formData.university,
            fakultas: formData.fakultas,
            prodi: formData.prodi,
            semester: parseInt(formData.semester),
            gender: formData.gender,
            phone: formData.phone
          }
        }
      });

      if (signUpError) throw signUpError;

      // Fallback Pengaman: Insert manual ke tabel profiles jika trigger SQL mati/gagal
      if (data?.user) {
        const { error: profileError } = await supabase.from('profiles').upsert([{
          id: data.user.id,
          full_name: formData.full_name,
          email: formData.email,
          university: formData.university,
          fakultas: formData.fakultas,
          major: formData.prodi,
          semester: parseInt(formData.semester),
          gender: formData.gender,
          phone: formData.phone
        }]);

        if (profileError) {
          console.warn("Manual profile sync warning:", profileError.message);
        }
      }

      alert("Registrasi berhasil! Selamat datang di Bimbingin.id");
      navigate('/app/home', { replace: true });

    } catch (error) {
      console.error("Register error:", error.message);
      setErrorMessage(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-slate-50 font-sans">
      <div className="w-full max-w-xl bg-white border border-slate-200 p-8 md:p-10 rounded-3xl shadow-xl relative">
        
        <Link to="/" className="inline-flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-slate-700 mb-6 transition">
          <ArrowLeft size={16} /> Beranda
        </Link>

        <div className="text-center mb-8">
          <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">Pendaftaran Mahasiswa</h2>
          <p className="text-xs md:text-sm text-slate-500 mt-1 font-medium">Lengkapi biodata akademik Anda untuk memulai.</p>
        </div>

        {errorMessage && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-600 text-xs font-bold rounded-xl text-center">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest block mb-1.5">Nama Lengkap *</label>
            <input 
              type="text" 
              name="full_name" 
              required 
              value={formData.full_name} 
              onChange={handleChange} 
              placeholder="Nama lengkap & gelar"
              className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-bimbingin-teal font-medium" 
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest block mb-1.5">Email Kampus *</label>
              <input 
                type="email" 
                name="email" 
                required 
                autoComplete="email"
                value={formData.email} 
                onChange={handleChange} 
                placeholder="nama@students.unnes.ac.id"
                className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-bimbingin-teal font-medium" 
              />
            </div>
            <div>
              <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest block mb-1.5">Password Akun *</label>
              <input 
                type="password" 
                name="password" 
                required 
                autoComplete="new-password"
                value={formData.password} 
                onChange={handleChange} 
                placeholder="Minimal 6 karakter"
                className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-bimbingin-teal font-medium" 
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest block mb-1.5">Asal Kampus *</label>
              <input 
                type="text" 
                name="university" 
                required 
                value={formData.university} 
                onChange={handleChange} 
                placeholder="Cth: Universitas Negeri Semarang"
                className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-bimbingin-teal font-medium" 
              />
            </div>
            <div>
              <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest block mb-1.5">Fakultas *</label>
              <input 
                type="text" 
                name="fakultas" 
                required 
                value={formData.fakultas} 
                onChange={handleChange} 
                placeholder="Cth: MIPA"
                className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-bimbingin-teal font-medium" 
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest block mb-1.5">Program Studi *</label>
              <input 
                type="text" 
                name="prodi" 
                required 
                value={formData.prodi} 
                onChange={handleChange} 
                placeholder="Teknik Informatika"
                className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-bimbingin-teal font-medium" 
              />
            </div>
            <div>
              <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest block mb-1.5">Semester *</label>
              <input 
                type="number" 
                name="semester" 
                min="1" 
                max="14" 
                required 
                value={formData.semester} 
                onChange={handleChange} 
                className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-bimbingin-teal font-medium" 
              />
            </div>
            <div>
              <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest block mb-1.5">Gender *</label>
              <select 
                name="gender" 
                value={formData.gender} 
                onChange={handleChange}
                className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-bimbingin-teal font-medium"
              >
                <option value="Laki-laki">Laki-laki</option>
                <option value="Perempuan">Perempuan</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest block mb-1.5">No. WhatsApp *</label>
            <input 
              type="tel" 
              name="phone" 
              required 
              value={formData.phone} 
              onChange={handleChange} 
              placeholder="08123456789"
              className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-bimbingin-teal font-medium" 
            />
          </div>

          <button 
            type="submit" 
            disabled={isLoading}
            className="w-full py-4 mt-6 bg-bimbingin-dark text-white font-extrabold text-sm rounded-xl hover:bg-bimbingin-teal transition shadow-lg disabled:opacity-50"
          >
            {isLoading ? 'Mendaftarkan Akun...' : 'Daftar Sekarang'}
          </button>
        </form>

        <p className="text-center text-xs font-medium text-slate-500 mt-6">
          Sudah punya akun? <Link to="/login" className="text-bimbingin-teal font-extrabold hover:underline">Masuk di sini</Link>
        </p>
      </div>
    </div>
  );
}