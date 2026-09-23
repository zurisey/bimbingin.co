import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { ArrowLeft } from "lucide-react";
import FormField, { SelectField } from "../components/ui/FormField";
import Button from "../components/ui/Button";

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

      alert("Registrasi berhasil! Selamat datang di bimbingin.co");
      navigate('/app/home', { replace: true });

    } catch (error) {
      console.error("Register error:", error.message);
      setErrorMessage(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 font-sans">
      <div className="w-full max-w-xl bg-white border border-slate-200 p-8 md:p-10 rounded-3xl shadow-xl relative animate-scale-in">

        <Link to="/" className="inline-flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-slate-700 mb-6 transition-colors">
          <ArrowLeft size={16} /> Beranda
        </Link>

        <div className="text-center mb-8">
          <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">Pendaftaran Mahasiswa</h2>
          <p className="text-xs md:text-sm text-slate-500 mt-1 font-medium">Lengkapi biodata akademik Anda untuk memulai.</p>
        </div>

        {errorMessage && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-600 text-xs font-bold rounded-xl text-center animate-fade-in-down">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-4">
          <FormField label="Nama Lengkap *" type="text" name="full_name" required value={formData.full_name} onChange={handleChange} placeholder="Nama lengkap" />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField label="Email Kampus *" type="email" name="email" required autoComplete="email" value={formData.email} onChange={handleChange} placeholder="nama@students.unnes.ac.id" />
            <FormField label="Password Akun *" type="password" name="password" required autoComplete="new-password" value={formData.password} onChange={handleChange} placeholder="Minimal 6 karakter" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField label="Asal Kampus *" type="text" name="university" required value={formData.university} onChange={handleChange} placeholder="Cth: Universitas Negeri Semarang" />
            <FormField label="Fakultas *" type="text" name="fakultas" required value={formData.fakultas} onChange={handleChange} placeholder="Cth: Matematika dan Ilmu Pengetahuan Alam" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <FormField label="Program Studi *" type="text" name="prodi" required value={formData.prodi} onChange={handleChange} placeholder="Cth: Teknik Informatika" />
            <FormField label="Semester *" type="number" name="semester" min="1" max="14" required value={formData.semester} onChange={handleChange} />
            <SelectField label="Gender *" name="gender" value={formData.gender} onChange={handleChange}>
              <option value="Laki-laki">Laki-laki</option>
              <option value="Perempuan">Perempuan</option>
            </SelectField>
          </div>

          <FormField label="No. WhatsApp *" type="tel" name="phone" required value={formData.phone} onChange={handleChange} placeholder="08123456789" />

          <Button type="submit" size="lg" fullWidth disabled={isLoading} className="mt-6">
            {isLoading ? 'Mendaftarkan Akun...' : 'Daftar Sekarang'}
          </Button>
        </form>

        <p className="text-center text-xs font-medium text-slate-500 mt-6">
          Sudah punya akun? <Link to="/login" className="text-bimbingin-teal font-extrabold hover:underline">Masuk di sini</Link>
        </p>
      </div>
    </div>
  );
}