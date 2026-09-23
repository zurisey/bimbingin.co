import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import { ShieldCheck, XCircle, CheckCircle, Eye, Users, Clock3, Search, PowerOff } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Avatar from "../components/ui/Avatar";
import Button from "../components/ui/Button";
import PageHeader from "../components/ui/PageHeader";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [tab, setTab] = useState("pending"); // 'pending' | 'verified'
  const [pendingMentors, setPendingMentors] = useState([]);
  const [verifiedMentors, setVerifiedMentors] = useState([]);
  const [verifiedSearch, setVerifiedSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  const fetchMentors = async () => {
    const { data: pendingData, error: pendingError } = await supabase
      .from('merchants')
      .select(`*, profiles (full_name, university, major, phone, email, avatar_url)`)
      .eq('is_verified', false);

    if (pendingError) console.error("Error fetching pending mentors:", pendingError);
    else setPendingMentors(pendingData || []);

    const { data: verifiedData, error: verifiedError } = await supabase
      .from('merchants')
      .select(`*, profiles (full_name, university, major, phone, email, avatar_url)`)
      .eq('is_verified', true)
      .order('created_at', { ascending: false });

    if (verifiedError) console.error("Error fetching verified mentors:", verifiedError);
    else setVerifiedMentors(verifiedData || []);
  };

  useEffect(() => {
    let isMounted = true;

    const checkAdminAndFetchData = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { navigate('/login'); return; }

      const { data: profile } = await supabase
        .from('profiles')
        .select('is_admin')
        .eq('id', session.user.id)
        .maybeSingle();

      if (!profile?.is_admin) {
        alert("Akses ditolak. Anda bukan Admin.");
        navigate('/app/home');
        return;
      }

      if (isMounted) setIsAdmin(true);
      await fetchMentors();
      if (isMounted) setIsLoading(false);
    };

    checkAdminAndFetchData();
    return () => { isMounted = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigate]);

  const handleApprove = async (merchantId) => {
    if (!window.confirm("Setujui mentor ini?")) return;
    const { error } = await supabase.from('merchants').update({ is_verified: true, is_open: true }).eq('id', merchantId);
    if (error) return alert("Gagal menyetujui mentor: " + error.message);
    alert("Mentor berhasil disetujui!");
    fetchMentors();
  };

  const handleReject = async (merchantId) => {
    if (!window.confirm("Tolak pengajuan mentor ini? Data merchant akan dihapus.")) return;
    const { error } = await supabase.from('merchants').delete().eq('id', merchantId);
    if (error) return alert("Gagal menolak mentor: " + error.message);
    alert("Pengajuan mentor ditolak.");
    setPendingMentors(prev => prev.filter(m => m.id !== merchantId));
  };

  const handleRevoke = async (merchantId) => {
    if (!window.confirm("Cabut verifikasi mentor ini? Lapak mentor akan otomatis ditutup dan tidak tampil di pencarian siswa.")) return;
    const { error } = await supabase.from('merchants').update({ is_verified: false, is_open: false }).eq('id', merchantId);
    if (error) return alert("Gagal mencabut verifikasi: " + error.message);
    fetchMentors();
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  const filteredVerified = verifiedMentors.filter(m => {
    if (!verifiedSearch.trim()) return true;
    const q = verifiedSearch.toLowerCase();
    return (
      m.profiles?.full_name?.toLowerCase().includes(q) ||
      m.specialization?.toLowerCase().includes(q) ||
      m.profiles?.university?.toLowerCase().includes(q)
    );
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bimbingin-beige">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-white border-t-bimbingin-teal rounded-full animate-spin mx-auto mb-4"></div>
          <p className="font-bold text-bimbingin-teal text-sm">Memuat Dasbor Admin...</p>
        </div>
      </div>
    );
  }
  if (!isAdmin) return null;

  return (
    <div className="min-h-screen bg-bimbingin-beige font-sans">
      <div className="p-4 md:p-8 max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4 animate-fade-in-up">
          <PageHeader title="Panel Admin bimbingin.co" subtitle="Kelola pengajuan & data mentor terverifikasi." className="mb-0" />
          <Button variant="danger" size="sm" onClick={handleLogout}>Keluar Dasbor</Button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 animate-fade-in-up stagger-1">
          <button
            onClick={() => setTab("pending")}
            className={`flex items-center gap-2 px-5 py-3 rounded-2xl font-extrabold text-sm transition-all ${tab === "pending" ? "bg-bimbingin-dark text-white shadow-md" : "bg-white text-slate-500 border border-slate-200 hover:bg-slate-50"}`}
          >
            <Clock3 size={16} /> Menunggu Verifikasi
            <span className={`text-[10px] px-2 py-0.5 rounded-full ${tab === "pending" ? "bg-white/20" : "bg-amber-50 text-amber-600"}`}>{pendingMentors.length}</span>
          </button>
          <button
            onClick={() => setTab("verified")}
            className={`flex items-center gap-2 px-5 py-3 rounded-2xl font-extrabold text-sm transition-all ${tab === "verified" ? "bg-bimbingin-dark text-white shadow-md" : "bg-white text-slate-500 border border-slate-200 hover:bg-slate-50"}`}
          >
            <Users size={16} /> Mentor Terverifikasi
            <span className={`text-[10px] px-2 py-0.5 rounded-full ${tab === "verified" ? "bg-white/20" : "bg-green-50 text-green-600"}`}>{verifiedMentors.length}</span>
          </button>
        </div>

        {/* TAB: PENDING */}
        {tab === "pending" && (
          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 md:p-8 animate-fade-in-up">
            <h2 className="text-xl font-extrabold mb-8 flex items-center gap-3 text-slate-900 tracking-tight">
              <ShieldCheck className="text-bimbingin-teal" size={28} />
              Validasi Calon Mentor ({pendingMentors.length})
            </h2>

            {pendingMentors.length === 0 ? (
              <div className="text-center py-16 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                <p className="text-sm font-bold text-slate-500">Tidak ada pengajuan mentor baru yang menunggu verifikasi.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6">
                {pendingMentors.map((mentor, idx) => (
                  <div
                    key={mentor.id}
                    style={{ animationDelay: `${Math.min(idx, 6) * 60}ms` }}
                    className="border border-slate-200 hover:border-bimbingin-teal rounded-2xl p-6 flex flex-col md:flex-row justify-between gap-6 transition-all shadow-sm hover:shadow-md animate-fade-in-up"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-1">
                        <Avatar url={mentor.profiles?.avatar_url} name={mentor.profiles?.full_name} size="sm" rounded="2xl" />
                        <div>
                          <h3 className="font-extrabold text-lg text-slate-900 leading-tight">{mentor.profiles?.full_name}</h3>
                          <p className="text-xs font-bold text-bimbingin-teal uppercase tracking-wider">{mentor.profiles?.university} • {mentor.profiles?.major}</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-x-6 gap-y-4 text-sm mb-5 mt-4 bg-slate-50 p-5 rounded-xl border border-slate-100">
                        <div>
                          <span className="text-slate-400 block text-[10px] font-extrabold uppercase tracking-widest mb-1">Spesialisasi Utama</span>
                          <span className="font-bold text-slate-800">{mentor.specialization}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px] font-extrabold uppercase tracking-widest mb-1">Tarif Bimbingan</span>
                          <span className="font-bold text-bimbingin-teal">Rp {parseInt(mentor.hourly_rate).toLocaleString('id-ID')}/Jam</span>
                        </div>
                        <div className="col-span-2">
                          <span className="text-slate-400 block text-[10px] font-extrabold uppercase tracking-widest mb-1">Kontak Mahasiswa</span>
                          <span className="font-bold text-slate-800">{mentor.profiles?.email} | {mentor.profiles?.phone}</span>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-3 mt-2">
                        {mentor.ktp_url && (
                          <a href={mentor.ktp_url} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 text-xs font-bold bg-bimbingin-teal/10 text-bimbingin-teal px-4 py-2.5 rounded-xl hover:bg-bimbingin-teal/20 transition-colors">
                            <Eye size={16}/> Lihat Dokumen KTP
                          </a>
                        )}
                        {mentor.certificate_url && (
                          <a href={mentor.certificate_url} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 text-xs font-bold bg-bimbingin-mustard/20 text-bimbingin-dark px-4 py-2.5 rounded-xl hover:bg-bimbingin-mustard/30 transition-colors">
                            <Eye size={16}/> Lihat Transkrip / Sertifikat
                          </a>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-row md:flex-col gap-3 justify-center border-t md:border-t-0 md:border-l border-slate-100 pt-5 md:pt-0 md:pl-6 md:min-w-[170px]">
                      <Button variant="success" onClick={() => handleApprove(mentor.id)} className="flex-1">
                        <CheckCircle size={18} /> Setujui Mentor
                      </Button>
                      <Button variant="danger" onClick={() => handleReject(mentor.id)} className="flex-1">
                        <XCircle size={18} /> Tolak Pengajuan
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB: VERIFIED */}
        {tab === "verified" && (
          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 md:p-8 animate-fade-in-up">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <h2 className="text-xl font-extrabold flex items-center gap-3 text-slate-900 tracking-tight">
                <Users className="text-bimbingin-teal" size={28} />
                Mentor Terverifikasi ({verifiedMentors.length})
              </h2>
              <div className="relative w-full sm:w-72">
                <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={verifiedSearch}
                  onChange={e => setVerifiedSearch(e.target.value)}
                  placeholder="Cari nama, kampus, spesialisasi..."
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-bimbingin-teal font-medium"
                />
              </div>
            </div>

            {filteredVerified.length === 0 ? (
              <div className="text-center py-16 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                <p className="text-sm font-bold text-slate-500">
                  {verifiedMentors.length === 0 ? "Belum ada mentor yang terverifikasi." : "Tidak ada mentor yang cocok dengan pencarian."}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredVerified.map((mentor, idx) => (
                  <div
                    key={mentor.id}
                    style={{ animationDelay: `${Math.min(idx, 9) * 45}ms` }}
                    className="p-5 border border-slate-200 rounded-2xl shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all flex flex-col gap-3 animate-fade-in-up"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3 overflow-hidden">
                        <Avatar url={mentor.profiles?.avatar_url} name={mentor.profiles?.full_name} size="sm" rounded="2xl" />
                        <div className="overflow-hidden">
                          <h4 className="font-extrabold text-sm text-slate-900 truncate">{mentor.profiles?.full_name}</h4>
                          <p className="text-[10px] font-extrabold text-bimbingin-teal uppercase truncate">{mentor.profiles?.university || '-'}</p>
                        </div>
                      </div>
                      <span className={`text-[9px] font-extrabold px-2 py-1 rounded-full uppercase shrink-0 ${mentor.is_open ? 'bg-green-50 text-green-600' : 'bg-slate-100 text-slate-500'}`}>
                        {mentor.is_open ? 'Buka' : 'Tutup'}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {mentor.specialization?.split(',').slice(0, 3).map((tag, tIdx) => (
                        <span key={tIdx} className="text-[9px] font-extrabold bg-bimbingin-beige text-bimbingin-dark px-2 py-1 rounded-lg uppercase">{tag.trim()}</span>
                      ))}
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-100 pt-3 mt-auto">
                      <div>
                        <p className="text-[9px] text-slate-400 font-extrabold uppercase">Tarif / Jam</p>
                        <p className="text-sm font-extrabold text-slate-900">Rp {parseInt(mentor.hourly_rate || 0).toLocaleString('id-ID')}</p>
                      </div>
                      <button
                        onClick={() => handleRevoke(mentor.id)}
                        title="Cabut verifikasi mentor ini"
                        className="p-2 bg-red-50 text-red-500 hover:bg-red-100 rounded-lg transition-colors"
                      >
                        <PowerOff size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}