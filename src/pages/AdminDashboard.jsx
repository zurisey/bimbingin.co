import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import { ShieldCheck, XCircle, CheckCircle, Search, Eye } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [pendingMentors, setPendingMentors] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const checkAdminAndFetchData = async () => {
      // 1. Cek Autentikasi dan Status Admin
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate('/login');
        return;
      }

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

      // 2. Fetch Data Merchant/Mentor yang Menunggu Verifikasi
      const { data: merchantsData, error: fetchError } = await supabase
        .from('merchants')
        .select(`
          *,
          profiles (full_name, university, major, phone, email)
        `)
        .eq('is_verified', false);

      if (fetchError) {
        console.error("Error fetching pending mentors:", fetchError);
      } else if (isMounted) {
        setPendingMentors(merchantsData || []);
      }
      
      if (isMounted) setIsLoading(false);
    };

    checkAdminAndFetchData();

    return () => { isMounted = false; };
  }, [navigate]);

  const handleApprove = async (merchantId) => {
    if (!window.confirm("Setujui mentor ini?")) return;
    
    // Update status is_verified menjadi true
    const { error } = await supabase
      .from('merchants')
      .update({ is_verified: true, is_open: true })
      .eq('id', merchantId);

    if (error) {
      alert("Gagal menyetujui mentor: " + error.message);
    } else {
      alert("Mentor berhasil disetujui!");
      // Hapus dari daftar antrean UI
      setPendingMentors(prev => prev.filter(m => m.id !== merchantId));
    }
  };

  const handleReject = async (merchantId) => {
    if (!window.confirm("Tolak pengajuan mentor ini? Data merchant akan dihapus.")) return;

    // Hapus data dari tabel merchants jika ditolak
    const { error } = await supabase
      .from('merchants')
      .delete()
      .eq('id', merchantId);

    if (error) {
      alert("Gagal menolak mentor: " + error.message);
    } else {
      alert("Pengajuan mentor ditolak.");
      setPendingMentors(prev => prev.filter(m => m.id !== merchantId));
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  if (isLoading) return <div className="p-10 text-center font-bold">Memuat Dasbor Admin...</div>;
  if (!isAdmin) return null;

  return (
    <div className="p-8 max-w-6xl mx-auto bg-slate-50 min-h-screen font-sans">
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 border-b border-slate-200 pb-4 gap-4">
        <h1 className="text-2xl md:text-3xl font-extrabold text-slate-800 tracking-tight">Panel Admin Bimbingin</h1>
        <button onClick={handleLogout} className="px-5 py-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl font-bold text-sm transition">
          Keluar Dasbor
        </button>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 md:p-8">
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
            {pendingMentors.map((mentor) => (
              <div key={mentor.id} className="border border-slate-200 hover:border-bimbingin-teal rounded-2xl p-6 flex flex-col md:flex-row justify-between gap-6 transition shadow-sm">
                <div className="flex-1">
                  <h3 className="font-extrabold text-xl text-slate-900 mb-1">{mentor.profiles?.full_name}</h3>
                  <p className="text-sm font-bold text-bimbingin-teal mb-4 uppercase tracking-wider">{mentor.profiles?.university} • {mentor.profiles?.major}</p>
                  
                  <div className="grid grid-cols-2 gap-x-6 gap-y-4 text-sm mb-5 bg-slate-50 p-5 rounded-xl border border-slate-100">
                    <div>
                      <span className="text-slate-400 block text-[10px] font-extrabold uppercase tracking-widest mb-1">Spesialisasi Utama</span> 
                      <span className="font-bold text-slate-800">{mentor.specialization}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px] font-extrabold uppercase tracking-widest mb-1">Tarif Bimbingan</span> 
                      <span className="font-bold text-green-600">Rp {parseInt(mentor.hourly_rate).toLocaleString('id-ID')}/Jam</span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-slate-400 block text-[10px] font-extrabold uppercase tracking-widest mb-1">Kontak Mahasiswa</span> 
                      <span className="font-bold text-slate-800">{mentor.profiles?.email} | {mentor.profiles?.phone}</span>
                    </div>
                  </div>
                  
                  <div className="flex gap-3 mt-2">
                    {mentor.ktp_url && (
                      <a href={mentor.ktp_url} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 text-xs font-bold bg-blue-50 text-blue-600 px-4 py-2.5 rounded-xl hover:bg-blue-100 transition">
                        <Eye size={16}/> Lihat Dokumen KTP
                      </a>
                    )}
                    {mentor.certificate_url && (
                      <a href={mentor.certificate_url} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 text-xs font-bold bg-purple-50 text-purple-600 px-4 py-2.5 rounded-xl hover:bg-purple-100 transition">
                        <Eye size={16}/> Lihat Transkrip / Sertifikat
                      </a>
                    )}
                  </div>
                </div>

                <div className="flex flex-row md:flex-col gap-3 justify-center border-t md:border-t-0 md:border-l border-slate-100 pt-5 md:pt-0 md:pl-6 min-w-[160px]">
                  <button onClick={() => handleApprove(mentor.id)} className="flex-1 flex items-center justify-center gap-2 bg-green-500 text-white font-bold text-sm py-3 px-4 rounded-xl shadow-md hover:bg-green-600 transition">
                    <CheckCircle size={18} /> Setujui Mentor
                  </button>
                  <button onClick={() => handleReject(mentor.id)} className="flex-1 flex items-center justify-center gap-2 bg-red-50 text-red-500 font-bold text-sm py-3 px-4 rounded-xl border border-red-100 hover:bg-red-100 transition">
                    <XCircle size={18} /> Tolak Pengajuan
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}