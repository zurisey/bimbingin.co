import { useState } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { User, Mail, Phone, Eye, EyeOff, Upload, Clock } from "lucide-react";
import FormField, { IconField, SelectField } from "../components/ui/FormField";
import { useToast } from "../lib/toastContext";
import { MENTOR_CHANNELS, buildScheduleDaysWithChannel } from "../lib/format";

export default function Register() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();

  const role = searchParams.get("role") === "mentor" ? "mentor" : "mahasiswa";
  const [mentorStep, setMentorStep] = useState(1);
  const [waitVerify, setWaitVerify] = useState(false);

  const [showPwMhs, setShowPwMhs] = useState(false);
  const [showPwMtr, setShowPwMtr] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // State Mahasiswa (Supabase profiles + auth)
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    university: "",
    fakultas: "",
    prodi: "",
    semester: "1",
    gender: "Laki-laki",
    phone: "",
    password: "",
  });

  // State Mentor 3-tahap (Supabase auth + profiles + merchants + storage)
  const [mentorData, setMentorData] = useState({
    full_name: "",
    email: "",
    password: "",
    phone: "",
    university: "",
    fakultas: "",
    prodi: "",
    specialization: "",
    channel: "All media",
    bio: "",
    hourly_rate: "50000",
  });
  const [mentorFiles, setMentorFiles] = useState({ ktp: null, cert: null });

  const handleChangeMhs = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleChangeMtr = (e) => {
    setMentorData({ ...mentorData, [e.target.name]: e.target.value });
  };

  const handleRegisterMahasiswa = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage("");

    try {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: formData.email.trim(),
        password: formData.password,
        options: {
          data: {
            full_name: formData.full_name,
            university: formData.university,
            fakultas: formData.fakultas,
            prodi: formData.prodi,
            semester: parseInt(formData.semester, 10) || 1,
            gender: formData.gender,
            phone: formData.phone,
          },
        },
      });

      if (signUpError) throw signUpError;

      if (data?.user) {
        const { error: profileError } = await supabase.from("profiles").upsert([
          {
            id: data.user.id,
            full_name: formData.full_name,
            email: formData.email.trim(),
            university: formData.university,
            fakultas: formData.fakultas,
            major: formData.prodi,
            semester: parseInt(formData.semester, 10) || 1,
            gender: formData.gender,
            phone: formData.phone,
          },
        ]);

        if (profileError) {
          console.warn("Manual profile sync warning:", profileError.message);
        }
      }

      showToast(`Akun Mahasiswa ${formData.full_name} berhasil dibuat!`);
      navigate("/app/home", { replace: true });
    } catch (error) {
      console.error("Register error:", error.message);
      setErrorMessage(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const uploadMentorAsset = async (userId, file, folder) => {
    if (!file || !userId) return null;
    const fileExt = file.name.split(".").pop();
    const filePath = `${folder}/${userId}_${Math.random().toString(36).slice(2)}.${fileExt}`;
    const { error } = await supabase.storage.from("bimbingin_assets").upload(filePath, file);
    if (error) {
      console.warn("Storage upload warning:", error.message);
      return null;
    }
    const { data: { publicUrl } } = supabase.storage.from("bimbingin_assets").getPublicUrl(filePath);
    return publicUrl;
  };

  const handleRegisterMentor = async (e) => {
    e.preventDefault();
    if (!mentorData.specialization.trim() || !mentorData.bio.trim() || !mentorData.hourly_rate) {
      setErrorMessage("Lengkapi topik keahlian, bio, dan tarif per jam.");
      return;
    }
    setIsLoading(true);
    setErrorMessage("");

    try {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: mentorData.email.trim(),
        password: mentorData.password,
        options: {
          data: {
            full_name: mentorData.full_name,
            university: mentorData.university,
            fakultas: mentorData.fakultas,
            prodi: mentorData.prodi,
            phone: mentorData.phone,
          },
        },
      });

      if (signUpError) throw signUpError;

      if (data?.user) {
        await supabase.from("profiles").upsert([
          {
            id: data.user.id,
            full_name: mentorData.full_name,
            email: mentorData.email.trim(),
            university: mentorData.university,
            fakultas: mentorData.fakultas,
            major: mentorData.prodi,
            phone: mentorData.phone,
          },
        ]);

        const ktpUrl = await uploadMentorAsset(data.user.id, mentorFiles.ktp, "ktp");
        const certUrl = await uploadMentorAsset(data.user.id, mentorFiles.cert, "certificates");

        const merchantPayload = {
          id: data.user.id,
          full_name_with_title: mentorData.full_name,
          specialization: mentorData.specialization,
          bio: mentorData.bio,
          hourly_rate: parseInt(String(mentorData.hourly_rate).replace(/[^0-9]/g, ""), 10) || 50000,
          is_verified: false,
          is_open: true,
          session_media: mentorData.channel,
          schedule_days: buildScheduleDaysWithChannel(mentorData.channel),
          schedule_hours: "09:00-17:00",
        };
        if (ktpUrl) merchantPayload.ktp_url = ktpUrl;
        if (certUrl) merchantPayload.certificate_url = certUrl;

        let { error: mErr } = await supabase.from("merchants").upsert(merchantPayload);
        if (mErr && mErr.message?.includes("session_media")) {
          const fallbackPayload = { ...merchantPayload };
          delete fallbackPayload.session_media;
          ({ error: mErr } = await supabase.from("merchants").upsert(fallbackPayload));
        }
        if (mErr) console.warn("Merchant upsert warning:", mErr.message);
      }

      showToast("Pendaftaran Mentor berhasil dikirim!");
      setWaitVerify(true);
    } catch (error) {
      console.error("Mentor register error:", error.message);
      setErrorMessage(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  if (waitVerify) {
    return (
      <div className="wait-verify-wrap animate-fade-in-up">
        <div className="avatar-xl">
          <User size={76} />
        </div>

        <div className="verify-status-box">
          <span>Menunggu verifikasi...</span>
          <Clock size={32} className="spin-slow text-bimbingin-dark" />
        </div>

        <p className="text-base text-bimbingin-muted max-w-xl leading-relaxed">
          Halo <strong className="text-bimbingin-dark">{mentorData.full_name || "Mentor"}</strong>, terima kasih telah mendaftar sebagai Mentor. Tim bimbingin.co sedang memeriksa berkas akademismu. Setelah diverifikasi oleh Admin, lapak mentormu akan langsung aktif.
        </p>

        <div className="flex flex-wrap justify-center gap-4">
          <button
            type="button"
            onClick={() => navigate("/app/home", { replace: true })}
            className="btn-pill-primary"
          >
            Masuk ke Beranda
          </button>
          <Link to="/login" className="btn-pill-secondary">
            Ke Halaman Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="view--auth">
      <div className="auth-card max-w-2xl animate-scale-in">
        {/* Header Emerald + Role Toggle + Step Dots */}
        <div className="auth-card__header">
          <h2>
            {role === "mahasiswa"
              ? "Lengkapi data diri"
              : mentorStep === 1
                ? "Lengkapi data diri"
                : "Isi Berkas Mentor"}
          </h2>

          {/* Switch Role Mahasiswa / Mentor */}
          <div className="flex justify-center gap-2 mt-3">
            <button
              type="button"
              onClick={() => {
                setErrorMessage("");
                setSearchParams({ role: "mahasiswa" });
              }}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all border ${
                role === "mahasiswa"
                  ? "bg-bimbingin-mustard text-bimbingin-dark border-bimbingin-mustard"
                  : "text-bimbingin-beige border-bimbingin-mustard/50 hover:bg-white/10"
              }`}
            >
              Mahasiswa
            </button>
            <button
              type="button"
              onClick={() => {
                setErrorMessage("");
                setMentorStep(1);
                setSearchParams({ role: "mentor" });
              }}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all border ${
                role === "mentor"
                  ? "bg-bimbingin-mustard text-bimbingin-dark border-bimbingin-mustard"
                  : "text-bimbingin-beige border-bimbingin-mustard/50 hover:bg-white/10"
              }`}
            >
              Mentor Akademik
            </button>
          </div>

          {role === "mentor" && (
            <div className="step-dots" aria-label="Tahapan Pendaftaran">
              {[1, 2, 3].map((step) => (
                <span key={step} className={`step-dot ${mentorStep >= step ? "active" : ""}`}>
                  {step}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* FORM MAHASISWA */}
        {role === "mahasiswa" ? (
          <form onSubmit={handleRegisterMahasiswa} className="auth-card__body">
            {errorMessage && (
              <div className="p-3.5 bg-red-50 border-2 border-red-200 text-[#E02424] text-xs font-bold rounded-2xl text-center">
                {errorMessage}
              </div>
            )}

            <IconField
              label="Nama Lengkap *"
              type="text"
              name="full_name"
              required
              value={formData.full_name}
              onChange={handleChangeMhs}
              placeholder="Nama Lengkap"
              icon={<User size={20} />}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <IconField
                label="Email Kampus / Pribadi *"
                type="email"
                name="email"
                required
                autoComplete="email"
                value={formData.email}
                onChange={handleChangeMhs}
                placeholder="contoh@email.com"
                icon={<Mail size={20} />}
              />
              <IconField
                label="Password *"
                type={showPwMhs ? "text" : "password"}
                name="password"
                required
                autoComplete="new-password"
                value={formData.password}
                onChange={handleChangeMhs}
                placeholder="Minimal 6 karakter"
                rightElement={
                  <button type="button" onClick={() => setShowPwMhs((v) => !v)} aria-label="Toggle password">
                    {showPwMhs ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                }
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <FormField
                label="Asal Kampus *"
                type="text"
                name="university"
                required
                value={formData.university}
                onChange={handleChangeMhs}
                placeholder="Cth: Universitas Negeri Semarang"
              />
              <FormField
                label="Fakultas *"
                type="text"
                name="fakultas"
                required
                value={formData.fakultas}
                onChange={handleChangeMhs}
                placeholder="Cth: Ilmu Komputer"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <FormField
                label="Program Studi *"
                type="text"
                name="prodi"
                required
                value={formData.prodi}
                onChange={handleChangeMhs}
                placeholder="Teknik Informatika"
              />
              <FormField
                label="Semester *"
                type="number"
                name="semester"
                min="1"
                max="14"
                required
                value={formData.semester}
                onChange={handleChangeMhs}
              />
              <SelectField label="Gender *" name="gender" value={formData.gender} onChange={handleChangeMhs}>
                <option value="Laki-laki">Laki-laki</option>
                <option value="Perempuan">Perempuan</option>
              </SelectField>
            </div>

            <IconField
              label="No HP / WhatsApp *"
              type="tel"
              name="phone"
              required
              value={formData.phone}
              onChange={handleChangeMhs}
              placeholder="08123456789"
              icon={<Phone size={20} />}
            />

            <button type="submit" disabled={isLoading} className="btn-pill-primary self-center mt-2">
              {isLoading ? "Mendaftarkan..." : "Kirim"}
            </button>

            <p className="text-center text-sm text-bimbingin-dark mt-2">
              Sudah punya akun?{" "}
              <Link to="/login" className="link-indigo">
                Login disini
              </Link>
            </p>
          </form>
        ) : (
          /* FORM MENTOR 3 TAHAP */
          <form onSubmit={handleRegisterMentor} className="auth-card__body">
            {errorMessage && (
              <div className="p-3.5 bg-red-50 border-2 border-red-200 text-[#E02424] text-xs font-bold rounded-2xl text-center">
                {errorMessage}
              </div>
            )}

            {mentorStep === 1 && (
              <div className="flex flex-col gap-3 animate-fade-in">
                <IconField
                  label="Nama Lengkap (beserta gelar) *"
                  type="text"
                  name="full_name"
                  required
                  value={mentorData.full_name}
                  onChange={handleChangeMtr}
                  placeholder="Nama Lengkap, S.Pd"
                  icon={<User size={20} />}
                />
                <IconField
                  label="Email *"
                  type="email"
                  name="email"
                  required
                  value={mentorData.email}
                  onChange={handleChangeMtr}
                  placeholder="contoh@email.com"
                  icon={<Mail size={20} />}
                />
                <IconField
                  label="Password *"
                  type={showPwMtr ? "text" : "password"}
                  name="password"
                  required
                  value={mentorData.password}
                  onChange={handleChangeMtr}
                  placeholder="Minimal 6 karakter"
                  rightElement={
                    <button type="button" onClick={() => setShowPwMtr((v) => !v)} aria-label="Toggle password">
                      {showPwMtr ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  }
                />
                <IconField
                  label="No HP *"
                  type="tel"
                  name="phone"
                  required
                  value={mentorData.phone}
                  onChange={handleChangeMtr}
                  placeholder="08123456789"
                  icon={<Phone size={20} />}
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!mentorData.full_name.trim() || !mentorData.email.trim() || !mentorData.password) {
                      setErrorMessage("Isi Nama Lengkap, Email, dan Password terlebih dahulu.");
                      return;
                    }
                    setErrorMessage("");
                    setMentorStep(2);
                  }}
                  className="btn-pill-primary self-center mt-2"
                >
                  Lanjut
                </button>
              </div>
            )}

            {mentorStep === 2 && (
              <div className="flex flex-col gap-3 animate-fade-in">
                <FormField
                  label="Asal Kampus *"
                  type="text"
                  name="university"
                  required
                  value={mentorData.university}
                  onChange={handleChangeMtr}
                  placeholder="Ketikkan Asal Kampus"
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <FormField
                    label="Fakultas"
                    type="text"
                    name="fakultas"
                    value={mentorData.fakultas}
                    onChange={handleChangeMtr}
                    placeholder="Fakultas"
                  />
                  <FormField
                    label="Program Studi *"
                    type="text"
                    name="prodi"
                    required
                    value={mentorData.prodi}
                    onChange={handleChangeMtr}
                    placeholder="Program Studi"
                  />
                </div>

                <label className="pill-field pill-field--file">
                  <span className={`file-label-text ${mentorFiles.ktp ? "uploaded" : ""}`}>
                    {mentorFiles.ktp ? `KTP: ${mentorFiles.ktp.name}` : "Upload KTP (JPG/PDF)"}
                  </span>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    className="hidden"
                    onChange={(e) => setMentorFiles((f) => ({ ...f, ktp: e.target.files[0] || null }))}
                  />
                  <span className="pill-field__icon"><Upload size={20} /></span>
                </label>

                <label className="pill-field pill-field--file">
                  <span className={`file-label-text ${mentorFiles.cert ? "uploaded" : ""}`}>
                    {mentorFiles.cert ? `Berkas: ${mentorFiles.cert.name}` : "Upload Ijazah / Transkrip Nilai"}
                  </span>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    className="hidden"
                    onChange={(e) => setMentorFiles((f) => ({ ...f, cert: e.target.files[0] || null }))}
                  />
                  <span className="pill-field__icon"><Upload size={20} /></span>
                </label>

                <div className="flex items-center justify-center gap-3 mt-2">
                  <button type="button" onClick={() => setMentorStep(1)} className="btn-pill-secondary">
                    Kembali
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!mentorData.university.trim()) {
                        setErrorMessage("Ketikkan Asal Kampus terlebih dahulu.");
                        return;
                      }
                      setErrorMessage("");
                      setMentorStep(3);
                    }}
                    className="btn-pill-primary"
                  >
                    Lanjut
                  </button>
                </div>
              </div>
            )}

            {mentorStep === 3 && (
              <div className="flex flex-col gap-3 animate-fade-in">
                <FormField
                  label="Topik / Spesialisasi Keahlian *"
                  type="text"
                  name="specialization"
                  required
                  value={mentorData.specialization}
                  onChange={handleChangeMtr}
                  placeholder="Contoh: Teknik Informatika, SPSS, Metodologi Skripsi"
                />
                <SelectField
                  label="Kanal Bimbingan Pilihan *"
                  name="channel"
                  value={mentorData.channel}
                  onChange={handleChangeMtr}
                >
                  {MENTOR_CHANNELS.map((c) => (
                    <option key={c.value} value={c.value}>{c.label}</option>
                  ))}
                </SelectField>
                <FormField
                  label="Bio Singkat & Pengalaman Akademik *"
                  type="text"
                  name="bio"
                  required
                  value={mentorData.bio}
                  onChange={handleChangeMtr}
                  placeholder="Ceritakan pengalaman membimbing atau riset Anda"
                />
                <FormField
                  label="Tarif Per Jam / Sesi (Rp) *"
                  type="number"
                  name="hourly_rate"
                  required
                  value={mentorData.hourly_rate}
                  onChange={handleChangeMtr}
                  placeholder="50000"
                />

                <div className="flex items-center justify-center gap-3 mt-2">
                  <button type="button" onClick={() => setMentorStep(2)} className="btn-pill-secondary">
                    Kembali
                  </button>
                  <button type="submit" disabled={isLoading} className="btn-pill-primary">
                    {isLoading ? "Mengirim..." : "Kirim"}
                  </button>
                </div>
              </div>
            )}

            <p className="text-center text-sm text-bimbingin-dark mt-2">
              Sudah punya akun?{" "}
              <Link to="/login" className="link-indigo">
                Login disini
              </Link>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
