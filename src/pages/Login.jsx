import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { LogIn, Lock, Mail, ArrowLeft } from "lucide-react";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage("");

    try {
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) throw authError;

      if (authData?.session) {
        // Cek status is_admin di tabel profiles
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('is_admin')
          .eq('id', authData.user.id)
          .maybeSingle();

        if (profileError) {
          console.warn("Gagal mengecek status admin:", profileError.message);
        }

        // Arahkan berdasarkan peran
        if (profileData?.is_admin === true) {
          navigate('/admin', { replace: true });
        } else {
          navigate('/app/home', { replace: true });
        }
      }
    } catch (error) {
      console.error("Login error:", error.message);
      setErrorMessage(error.message === "Invalid login credentials" 
        ? "Email atau password salah. Silakan periksa kembali." 
        : error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12 bg-slate-50 font-sans">
      <div className="w-full max-w-md bg-white border border-slate-200 p-8 rounded-3xl shadow-lg relative">
        
        <Link to="/" className="inline-flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-slate-700 mb-6 transition">
          <ArrowLeft size={16} /> Beranda
        </Link>

        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-bimbingin-dark text-bimbingin-mustard rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-md">
            <LogIn size={28} />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Masuk Akun</h2>
          <p className="text-xs text-slate-500 mt-1 font-medium">Lanjutkan progres bimbingan akademik Anda.</p>
        </div>

        {errorMessage && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-600 text-xs font-bold rounded-xl text-center">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest block mb-2">Email Kampus / Pribadi</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"><Mail size={18} /></span>
              <input 
                type="email" 
                required 
                autoComplete="email"
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                placeholder="nama@email.com"
                className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-bimbingin-teal font-medium transition" 
              />
            </div>
          </div>

          <div>
            <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest block mb-2">Password</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"><Lock size={18} /></span>
              <input 
                type="password" 
                required 
                autoComplete="current-password"
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                placeholder="••••••••"
                className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-bimbingin-teal font-medium transition" 
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={isLoading}
            className="w-full py-4 mt-2 bg-bimbingin-dark text-white font-extrabold text-sm rounded-xl hover:bg-bimbingin-teal transition shadow-lg disabled:opacity-50"
          >
            {isLoading ? 'Memproses Masuk...' : 'Masuk Sekarang'}
          </button>
        </form>

        <p className="text-center text-xs font-medium text-slate-500 mt-8">
          Belum punya akun? <Link to="/register" className="text-bimbingin-teal font-extrabold hover:underline">Daftar di sini</Link>
        </p>
      </div>
    </div>
  );
}