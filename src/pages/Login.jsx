import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { LogIn, Lock, Mail, ArrowLeft } from "lucide-react";
import { IconField } from "../components/ui/FormField";
import Button from "../components/ui/Button";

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
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12 font-sans">
      <div className="w-full max-w-md bg-white border border-slate-200 p-8 rounded-3xl shadow-lg relative animate-scale-in">

        <Link to="/" className="inline-flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-slate-700 mb-6 transition-colors">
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
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-600 text-xs font-bold rounded-xl text-center animate-fade-in-down">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <IconField
            label="Email Kampus / Pribadi"
            icon={<Mail size={18} />}
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nama@email.com"
          />

          <IconField
            label="Password"
            icon={<Lock size={18} />}
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />

          <Button type="submit" size="lg" fullWidth disabled={isLoading} className="mt-2">
            {isLoading ? 'Memproses Masuk...' : 'Masuk Sekarang'}
          </Button>
        </form>

        <p className="text-center text-xs font-medium text-slate-500 mt-8">
          Belum punya akun? <Link to="/register" className="text-bimbingin-teal font-extrabold hover:underline">Daftar di sini</Link>
        </p>
      </div>
    </div>
  );
}