import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { Mail, Eye, EyeOff, ArrowLeft } from "lucide-react";
import { IconField } from "../components/ui/FormField";
import Modal from "../components/ui/Modal";
import { useToast } from "../lib/toastContext";

export default function Login() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [mode, setMode] = useState("login"); // 'login' | 'forgot'
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [showRoleChoice, setShowRoleChoice] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage("");

    try {
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (authError) throw authError;

      if (authData?.session) {
        const { data: profileData, error: profileError } = await supabase
          .from("profiles")
          .select("is_admin")
          .eq("id", authData.user.id)
          .maybeSingle();

        if (profileError) {
          console.warn("Gagal mengecek status admin:", profileError.message);
        }

        if (profileData?.is_admin === true) {
          showToast("Selamat datang di Panel Admin bimbingin.co");
          navigate("/admin", { replace: true });
        } else {
          showToast("Berhasil masuk ke bimbingin.co");
          navigate("/app/home", { replace: true });
        }
      }
    } catch (error) {
      console.error("Login error:", error.message);
      setErrorMessage(
        error.message === "Invalid login credentials"
          ? "Email atau password salah. Silakan periksa kembali."
          : error.message
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    if (!forgotEmail.trim()) {
      setErrorMessage("Masukkan alamat email terlebih dahulu.");
      return;
    }
    setIsLoading(true);
    setErrorMessage("");
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(forgotEmail.trim(), {
        redirectTo: `${window.location.origin}/login`,
      });
      if (error) throw error;
      showToast(`Tautan reset password telah dikirim ke ${forgotEmail.trim()}`);
      setForgotEmail("");
      setMode("login");
    } catch (error) {
      setErrorMessage(error.message || "Gagal mengirim tautan reset password.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="view--auth">
      {mode === "login" ? (
        <div className="auth-card animate-scale-in">
          <div className="auth-card__header">
            <h2>Masukkan email dan password</h2>
          </div>

          <form onSubmit={handleLogin} className="auth-card__body">
            {errorMessage && (
              <div className="p-3.5 bg-red-50 border-2 border-red-200 text-[#E02424] text-xs font-bold rounded-2xl text-center animate-fade-in-down">
                {errorMessage}
              </div>
            )}

            <IconField
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="contoh@email.com"
              icon={<Mail size={22} />}
            />

            <IconField
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="password"
              rightElement={
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label="Tampilkan atau sembunyikan password"
                  className="text-bimbingin-dark hover:opacity-75"
                >
                  {showPassword ? <EyeOff size={22} /> : <Eye size={22} />}
                </button>
              }
            />

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setErrorMessage("");
                  setMode("forgot");
                }}
                className="link-espresso"
              >
                Lupa password?
              </button>
            </div>

            <button type="submit" disabled={isLoading} className="btn-pill-primary self-center mt-1">
              {isLoading ? "Memproses..." : "Login"}
            </button>

            <p className="text-center text-sm text-bimbingin-dark mt-3">
              <span>Baru disini? </span>
              <button type="button" onClick={() => setShowRoleChoice(true)} className="link-indigo">
                daftar yuk!!
              </button>
            </p>
          </form>
        </div>
      ) : (
        <div className="auth-card animate-scale-in">
          <div className="auth-card__header">
            <h2>Reset password</h2>
          </div>

          <form onSubmit={handleForgotSubmit} className="auth-card__body">
            <p className="text-center text-sm text-bimbingin-muted leading-relaxed">
              Masukkan email yang terdaftar, dan kami akan mengirimkan tautan untuk mengatur ulang kata sandi kamu.
            </p>

            {errorMessage && (
              <div className="p-3.5 bg-red-50 border-2 border-red-200 text-[#E02424] text-xs font-bold rounded-2xl text-center">
                {errorMessage}
              </div>
            )}

            <IconField
              type="email"
              required
              value={forgotEmail}
              onChange={(e) => setForgotEmail(e.target.value)}
              placeholder="contoh@email.com"
              icon={<Mail size={22} />}
            />

            <button type="submit" disabled={isLoading} className="btn-pill-primary self-center mt-2">
              {isLoading ? "Mengirim..." : "Kirim"}
            </button>

            <p className="text-center mt-2">
              <button
                type="button"
                onClick={() => {
                  setErrorMessage("");
                  setMode("login");
                }}
                className="link-espresso inline-flex items-center gap-1.5"
              >
                <ArrowLeft size={15} /> Kembali ke Login
              </button>
            </p>
          </form>
        </div>
      )}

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
              className="text-left p-4 md:p-5 rounded-xl border-2 border-bimbingin-dark bg-bimbingin-input hover:bg-bimbingin-dark group transition-all"
            >
              <strong className="block font-display text-xl text-bimbingin-dark group-hover:text-bimbingin-mustard">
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
              className="text-left p-4 md:p-5 rounded-xl border-2 border-bimbingin-dark bg-bimbingin-input hover:bg-bimbingin-dark group transition-all"
            >
              <strong className="block font-display text-xl text-bimbingin-dark group-hover:text-bimbingin-mustard">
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
