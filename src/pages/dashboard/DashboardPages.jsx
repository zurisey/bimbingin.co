import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../../lib/supabase";
import { processPayment } from "../../lib/midtrans";
import {
  User, BookOpen, MessageCircle, Clock, ShieldCheck, CheckCircle,
  X, ArrowLeft, Play, Square, Share2, Send, LogOut,
  AlertTriangle, TimerReset, HelpCircle, ThumbsUp, Trash2
} from "lucide-react";
import Avatar from "../../components/ui/Avatar";
import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import PageHeader from "../../components/ui/PageHeader";
import StatusBadge, { STATUS_STYLE } from "../../components/ui/StatusBadge";
import FormField, { SelectField } from "../../components/ui/FormField";

// ==========================================
// 1. DASHBOARD HOME
// ==========================================
export const DashHome = () => (
  <div className="p-4 md:p-8 w-full max-w-5xl mx-auto font-sans">
    <PageHeader title="Dasbor Akademik" />
    <div className="bg-bimbingin-dark rounded-3xl p-6 md:p-12 text-white mb-8 shadow-xl relative overflow-hidden animate-fade-in-up stagger-1 hover:shadow-2xl transition-shadow duration-300">
      <div className="relative z-10">
        <span className="inline-block px-3 py-1 bg-bimbingin-mustard text-bimbingin-dark text-[10px] md:text-xs font-extrabold uppercase tracking-wider rounded-full mb-4">Promo Eksklusif</span>
        <h3 className="font-bold text-xl md:text-3xl mb-2 leading-tight">Potongan Bimbingan 20%</h3>
        <p className="text-xs md:text-base text-slate-300 mb-6 md:mb-8 max-w-md">Gunakan kode PROMO20 pada saat pembayaran tagihan mentor Anda.</p>
        <Button variant="secondary" size="md" className="!bg-white !border-white !text-bimbingin-dark hover:!bg-slate-100" onClick={() => alert("Kode PROMO20 tersalin!")}>
          Salin Kode
        </Button>
      </div>
    </div>
  </div>
);

// ==========================================
// 2. DASHBOARD SEARCH (Pencarian, History, & Penjadwalan)
// ==========================================
export const DashSearch = () => {
  const navigate = useNavigate();
  const [allMentors, setAllMentors] = useState([]);
  const [displayedMentors, setDisplayedMentors] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchHistory, setSearchHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFocused, setIsFocused] = useState(false);

  const [selectedMentor, setSelectedMentor] = useState(null);
  const [scheduleForm, setScheduleForm] = useState({ date: "", time: "10:00", duration: 60 });
  const [isPaying, setIsPaying] = useState(false);

  useEffect(() => {
    const history = JSON.parse(localStorage.getItem('bimbingin_search_history')) || [];
    setSearchHistory(history);

    const fetchAllMentors = async () => {
      setIsLoading(true);
      const { data: merchantsData } = await supabase.from('merchants').select('*').eq('is_verified', true);
      const { data: profilesData } = await supabase.from('profiles').select('*');

      const formattedData = merchantsData?.map(merchant => {
        const matchedProfile = profilesData?.find(p => p.id === merchant.id) || {};
        return { ...merchant, profileData: matchedProfile };
      }) || [];

      setAllMentors(formattedData);
      setDisplayedMentors(formattedData);
      setIsLoading(false);
    };
    fetchAllMentors();
  }, []);

  useEffect(() => {
    if (!searchTerm.trim()) {
      setDisplayedMentors(allMentors);
      return;
    }
    const lower = searchTerm.toLowerCase();
    const filtered = allMentors.filter(m =>
      m.profileData?.full_name?.toLowerCase().includes(lower) ||
      m.specialization?.toLowerCase().includes(lower) ||
      m.profileData?.university?.toLowerCase().includes(lower)
    );
    setDisplayedMentors(filtered);
  }, [searchTerm, allMentors]);

  const saveToHistory = (term) => {
    if (!term.trim()) return;
    const newHistory = [term, ...searchHistory.filter(h => h !== term)].slice(0, 5);
    setSearchHistory(newHistory);
    localStorage.setItem('bimbingin_search_history', JSON.stringify(newHistory));
  };

  const clearHistory = () => {
    setSearchHistory([]);
    localStorage.removeItem('bimbingin_search_history');
  };

  const handleClearSearch = () => {
    setSearchTerm("");
    setIsFocused(false);
  };

  const handleSelectHistory = (term) => {
    setSearchTerm(term);
    setIsFocused(false);
  };

  const handleOpenScheduleModal = (mentor) => {
    if (!mentor.is_open) return alert("Maaf, mentor ini sedang menutup lapaknya.");
    setSelectedMentor(mentor);
  };

  const handleConfirmOrder = async (e) => {
    e.preventDefault();
    if (!scheduleForm.date || !scheduleForm.time) return alert("Mohon lengkapi tanggal dan jam bimbingan.");
    if (isPaying) return;

    const rawRate = parseInt(selectedMentor.hourly_rate) || 0;
    const totalAmount = (rawRate * scheduleForm.duration) / 60;
    const { data: { user } } = await supabase.auth.getUser();

    // id transaksi dibuat di client SEBELUM pembayaran, dipakai sebagai referensi
    // order_id di Midtrans. Baris transaksi baru benar-benar ditulis ke database
    // SETELAH pembayaran berhasil, jadi tidak ada baris "sampah" kalau user
    // membatalkan pembayaran di tengah jalan.
    const pendingId = crypto.randomUUID();

    setIsPaying(true);
    try {
      await processPayment({
        transactionId: pendingId,
        amount: totalAmount,
        description: `Bimbingan bersama ${selectedMentor.profileData?.full_name}\n${scheduleForm.date} pkl ${scheduleForm.time} (${scheduleForm.duration} menit)`,
        customer: { first_name: user.user_metadata?.full_name || user.email, email: user.email },
      });

      saveToHistory(searchTerm);

      const { data: trx, error: trxError } = await supabase.from('transactions').insert([{
        id: pendingId,
        student_id: user.id,
        merchant_id: selectedMentor.id,
        amount: totalAmount,
        session_status: 'WAITING',
        payment_status: 'paid',
        schedule_date: scheduleForm.date,
        schedule_time: scheduleForm.time,
        duration_minutes: parseInt(scheduleForm.duration)
      }]).select().single();

      if (trxError) throw trxError;

      await supabase.from('chats').insert([{
        transaction_id: trx.id,
        sender_id: user.id,
        message: "Halo! Pembayaran & jadwal bimbingan sudah saya konfirmasi. Sampai jumpa di sesi ini 🙌"
      }]);

      setSelectedMentor(null);
      navigate('/app/chat');
    } catch (err) {
      if (err.message !== "Pembayaran dibatalkan.") alert("Gagal memproses pesanan: " + err.message);
    } finally {
      setIsPaying(false);
    }
  };

  const handleShare = (mentorName) => {
    const url = `${window.location.origin}/app/search?q=${encodeURIComponent(mentorName)}`;
    navigator.clipboard.writeText(`Temukan mentor ${mentorName} di bimbingin.co!\n${url}`);
    alert("Tautan profil mentor berhasil disalin!");
  };

  return (
    <div className="p-4 md:p-8 w-full max-w-5xl mx-auto font-sans relative pb-24">
      <PageHeader title="Cari Mentor" />

      <div className="relative mb-2 animate-fade-in-up stagger-1">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setTimeout(() => setIsFocused(false), 200)}
          onKeyDown={(e) => e.key === 'Enter' && saveToHistory(searchTerm)}
          placeholder="Cari nama mentor, spesialisasi, atau kampus..."
          className="w-full px-4 py-3 md:py-4 bg-white border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-bimbingin-teal text-sm md:text-base font-medium shadow-sm pr-12 transition-shadow"
        />
        {searchTerm && (
          <button onClick={handleClearSearch} className="absolute right-4 top-1/2 -translate-y-1/2 p-1 bg-slate-100 text-slate-500 hover:text-slate-800 rounded-full transition-colors">
            <X size={16} />
          </button>
        )}
      </div>

      {isFocused && searchHistory.length > 0 && !searchTerm && (
        <div className="absolute z-20 w-full md:w-[calc(100%-4rem)] max-w-5xl bg-white border border-slate-200 rounded-2xl shadow-xl mt-1 overflow-hidden animate-fade-in-down">
          <div className="flex justify-between items-center px-4 py-3 border-b border-slate-100 bg-slate-50">
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">Pencarian Terakhir</span>
            <button onClick={clearHistory} className="text-[10px] font-bold text-red-500 hover:text-red-700">Hapus Semua</button>
          </div>
          <ul className="py-1">
            {searchHistory.map((term, idx) => (
              <li key={idx}>
                <button onClick={() => handleSelectHistory(term)} className="w-full text-left px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-3 transition-colors">
                  <Clock size={14} className="text-slate-400" /> {term}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mb-6"></div>

      {isLoading ? (
        <div className="text-center py-12 text-sm font-bold text-bimbingin-teal animate-pulse-soft">Memuat...</div>
      ) : displayedMentors.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-3xl border border-dashed border-slate-200 shadow-sm animate-fade-in">
          <p className="text-sm font-bold text-slate-500">Mentor tidak ditemukan.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-5 relative z-10">
          {displayedMentors.map((mentor, idx) => (
            <div
              key={mentor.id}
              style={{ animationDelay: `${Math.min(idx, 6) * 60}ms` }}
              className="p-5 md:p-6 border border-slate-200 hover:border-bimbingin-teal rounded-3xl bg-white shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 flex flex-col animate-fade-in-up"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex gap-3 items-center overflow-hidden">
                  <Avatar url={mentor.profileData?.avatar_url} name={mentor.profileData?.full_name} size="md" rounded="2xl" />
                  <div className="overflow-hidden pr-2">
                    <h4 className="font-extrabold text-base md:text-lg text-slate-900 flex items-center gap-1 line-clamp-1">
                      {mentor.profileData?.full_name || "Nama Tidak Diketahui"} <ShieldCheck size={16} className="text-blue-500 shrink-0" />
                    </h4>
                    <p className="text-[10px] font-extrabold text-bimbingin-teal uppercase line-clamp-1">{mentor.profileData?.university || "-"}</p>
                  </div>
                </div>
                <button onClick={() => handleShare(mentor.profileData?.full_name)} className="p-2 bg-slate-50 text-slate-500 hover:text-bimbingin-teal rounded-full border border-slate-100 shadow-sm shrink-0 transition-colors active:scale-90">
                  <Share2 size={14} />
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5 mb-3">
                {mentor.specialization?.split(',').slice(0, 3).map((tag, tIdx) => (
                  <span key={tIdx} className="text-[9px] md:text-[10px] font-extrabold bg-bimbingin-beige text-bimbingin-dark px-2.5 py-1 rounded-lg uppercase">{tag.trim()}</span>
                ))}
              </div>

              <p className="text-xs md:text-sm text-slate-600 line-clamp-2 mb-4 font-medium h-10">{mentor.bio}</p>

              <div className="border-t border-slate-100 pt-4 mt-auto flex justify-between items-center">
                <div>
                  <p className="text-[10px] text-slate-400 font-extrabold uppercase mb-0.5">Tarif / Jam</p>
                  <p className="text-sm md:text-base font-extrabold text-slate-900">Rp {parseInt(mentor.hourly_rate || 0).toLocaleString('id-ID')}</p>
                </div>
                <Button size="sm" onClick={() => handleOpenScheduleModal(mentor)}>Pesan</Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedMentor && (
        <Modal onClose={() => !isPaying && setSelectedMentor(null)}>
          <h3 className="text-lg md:text-xl font-extrabold text-slate-900 mb-1 pr-8">Atur Jadwal Bimbingan</h3>
          <p className="text-[10px] md:text-xs text-slate-500 mb-6">Pilih waktu temu bersama {selectedMentor.profileData?.full_name}</p>

          <form onSubmit={handleConfirmOrder} className="space-y-4">
            <FormField label="Tanggal" type="date" required value={scheduleForm.date} onChange={e => setScheduleForm({ ...scheduleForm, date: e.target.value })} />
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Jam Mulai" type="time" required value={scheduleForm.time} onChange={e => setScheduleForm({ ...scheduleForm, time: e.target.value })} />
              <SelectField label="Durasi" value={scheduleForm.duration} onChange={e => setScheduleForm({ ...scheduleForm, duration: e.target.value })}>
                <option value={30}>30 Menit</option>
                <option value={60}>60 Menit (1 Jam)</option>
              </SelectField>
            </div>
            <Button type="submit" size="lg" fullWidth disabled={isPaying} className="mt-6">
              {isPaying ? "Memproses Pembayaran..." : "Bayar & Buat Sesi"}
            </Button>
          </form>
        </Modal>
      )}
    </div>
  );
};

// ==========================================
// 3. DASHBOARD CHAT (Sesi & Interaksi Live, dua arah: siswa <-> mentor)
// ==========================================
const QUICK_STUDENT_MSG = "Apakah Anda sudah siap untuk bimbingan?";
const QUICK_MENTOR_MSG = "Baik, saya siap.";

export const DashChat = () => {
  const [activeSessions, setActiveSessions] = useState([]);
  const [currentSession, setCurrentSession] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState("");
  const [timeLeft, setTimeLeft] = useState(0);
  const [isMobileListOpen, setIsMobileListOpen] = useState(true);
  const [showExtendModal, setShowExtendModal] = useState(false);
  const [isExtending, setIsExtending] = useState(false);
  const [isLoadingSessions, setIsLoadingSessions] = useState(true);
  const chatBottomRef = useRef(null);
  const [currentUser, setCurrentUser] = useState(null);

  // ---- Ambil semua sesi milik user, baik sebagai SISWA maupun sebagai MENTOR ----
  const fetchActiveSessions = async (preserveCurrentId) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    setCurrentUser(user);

    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .or(`student_id.eq.${user.id},merchant_id.eq.${user.id}`)
      .order('created_at', { ascending: false });

    if (error || !data || data.length === 0) {
      setActiveSessions([]);
      setIsLoadingSessions(false);
      return;
    }

    const otherPartyIds = [...new Set(data.map(s => s.student_id === user.id ? s.merchant_id : s.student_id))];
    const merchantIdsNeedingRate = [...new Set(data.filter(s => s.student_id === user.id).map(s => s.merchant_id))];
    const safeIds = otherPartyIds.length ? otherPartyIds : ['00000000-0000-0000-0000-000000000000'];

    const [{ data: profilesData }, { data: merchantsData }] = await Promise.all([
      supabase.from('profiles').select('id, full_name, university, avatar_url').in('id', safeIds),
      merchantIdsNeedingRate.length
        ? supabase.from('merchants').select('id, hourly_rate').in('id', merchantIdsNeedingRate)
        : Promise.resolve({ data: [] }),
    ]);

    const formattedSessions = data.map(sess => {
      const isMentorSide = sess.merchant_id === user.id;
      const otherId = isMentorSide ? sess.student_id : sess.merchant_id;
      return {
        ...sess,
        isMentorSide,
        otherPartyProfile: profilesData?.find(p => p.id === otherId) || null,
        mentorHourlyRate: merchantsData?.find(m => m.id === sess.merchant_id)?.hourly_rate ?? null,
      };
    });

    setActiveSessions(formattedSessions);
    setCurrentSession(prev => {
      const keepId = preserveCurrentId || prev?.id;
      const found = keepId ? formattedSessions.find(s => s.id === keepId) : null;
      return found || formattedSessions[0];
    });
    setIsLoadingSessions(false);
    if (window.innerWidth < 768 && !preserveCurrentId) setIsMobileListOpen(false);
  };

  useEffect(() => { fetchActiveSessions(); }, []);

  const refetchMessages = async (sessionId) => {
    const { data } = await supabase.from('chats').select('*').eq('transaction_id', sessionId).order('created_at', { ascending: true });
    setMessages(data || []);
  };

  // ---- Pesan + status transaksi realtime untuk sesi yang sedang dibuka ----
  useEffect(() => {
    if (!currentSession?.id) return;
    const sessionId = currentSession.id;

    refetchMessages(sessionId);

    if (currentSession.session_status === 'ACTIVE' || currentSession.session_status === 'EXTENDED') {
      setTimeLeft(currentSession.duration_minutes * 60);
    }

    const chatChannel = supabase.channel(`chat_${sessionId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'chats', filter: `transaction_id=eq.${sessionId}` }, (payload) => {
        setMessages(prev => prev.some(m => m.id === payload.new.id) ? prev : [...prev, payload.new]);
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'chats', filter: `transaction_id=eq.${sessionId}` }, (payload) => {
        setMessages(prev => prev.filter(m => m.id !== payload.old.id));
      })
      .subscribe();

    const trxChannel = supabase.channel(`trx_${sessionId}`)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'transactions', filter: `id=eq.${sessionId}` }, (payload) => {
        setCurrentSession(prev => (prev && prev.id === payload.new.id) ? { ...prev, ...payload.new } : prev);
        setActiveSessions(prev => prev.map(s => s.id === payload.new.id ? { ...s, ...payload.new } : s));
      }).subscribe();

    return () => {
      supabase.removeChannel(chatChannel);
      supabase.removeChannel(trxChannel);
    };
  }, [currentSession?.id]);

  // ---- Timer sesi aktif ----
  useEffect(() => {
    if (currentSession?.session_status !== 'ACTIVE' && currentSession?.session_status !== 'EXTENDED') return;
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) { clearInterval(timer); handleAutoExpire(); return 0; }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentSession?.session_status, currentSession?.id]);

  useEffect(() => { chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const mentorIsReady = currentSession
    ? messages.some(m => m.sender_id === currentSession.merchant_id && m.message?.toLowerCase().includes('siap'))
    : false;

  // ---- Kirim pesan secara OPTIMISTIC: langsung tampil di layar pengirim,
  //      tidak menunggu refresh atau balasan realtime. ----
  const sendMessage = async (text) => {
    if (!text.trim() || !currentSession || !currentUser) return;
    const tempId = `temp-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const optimisticMsg = {
      id: tempId,
      transaction_id: currentSession.id,
      sender_id: currentUser.id,
      message: text.trim(),
      created_at: new Date().toISOString(),
    };
    setMessages(prev => [...prev, optimisticMsg]);

    const { data, error } = await supabase.from('chats').insert([{
      transaction_id: currentSession.id, sender_id: currentUser.id, message: text.trim(),
    }]).select().single();

    if (error) {
      setMessages(prev => prev.filter(m => m.id !== tempId));
      alert("Pesan gagal terkirim: " + error.message);
      return;
    }
    setMessages(prev => prev.map(m => (m.id === tempId ? data : m)));
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    const text = inputText;
    setInputText("");
    await sendMessage(text);
  };

  const handleDeleteMessage = async (msg) => {
    if (String(msg.id).startsWith('temp-')) return; // masih terkirim, tunggu dulu
    if (!window.confirm("Hapus pesan ini?")) return;

    const backup = messages;
    setMessages(prev => prev.filter(m => m.id !== msg.id));

    const { error } = await supabase.from('chats').delete().eq('id', msg.id);
    if (error) {
      alert("Gagal menghapus pesan: " + error.message);
      setMessages(backup); // kembalikan kalau gagal
    }
  };

  const handleStartSession = async () => {
    if (currentSession.isMentorSide) return; // hanya siswa yang memulai
    const { error } = await supabase.from('transactions').update({ session_status: 'ACTIVE' }).eq('id', currentSession.id);
    if (!error) {
      setCurrentSession(prev => ({ ...prev, session_status: 'ACTIVE' }));
      setTimeLeft(currentSession.duration_minutes * 60);
    }
  };

  const handleFinishSession = async () => {
    if (!window.confirm("Apakah Anda yakin ingin mengakhiri sesi bimbingan ini sekarang?")) return;
    await supabase.from('transactions').update({ session_status: 'FINISHED' }).eq('id', currentSession.id);
    setCurrentSession(prev => ({ ...prev, session_status: 'FINISHED' }));
  };

  const handleAutoExpire = async () => {
    await supabase.from('transactions').update({ session_status: 'EXPIRED' }).eq('id', currentSession.id);
    setCurrentSession(prev => ({ ...prev, session_status: 'EXPIRED' }));
  };

  const handleConfirmExtend = async (minutes) => {
    if (isExtending) return;
    const rate = currentSession.mentorHourlyRate || 0;
    const cost = (rate * minutes) / 60;

    setIsExtending(true);
    try {
      const result = await processPayment({
        transactionId: currentSession.id,
        amount: cost,
        description: `Perpanjang sesi bimbingan ${minutes} menit`,
        customer: { first_name: currentUser?.email, email: currentUser?.email },
      });

      const { error } = await supabase.from('transactions').update({
        session_status: 'EXTENDED',
        duration_minutes: minutes,
      }).eq('id', currentSession.id);
      if (error) throw error;

      await supabase.from('transaction_extensions').insert([{
        transaction_id: currentSession.id, minutes, amount: cost, simulated: result.simulated,
      }]);

      await sendMessage(`⏱️ Sesi diperpanjang ${minutes} menit (Rp ${cost.toLocaleString('id-ID')}).`);
      setCurrentSession(prev => ({ ...prev, session_status: 'EXTENDED', duration_minutes: minutes }));
      setTimeLeft(minutes * 60);
      setShowExtendModal(false);
    } catch (err) {
      if (err.message !== "Pembayaran dibatalkan.") alert("Gagal memperpanjang sesi: " + err.message);
    } finally {
      setIsExtending(false);
    }
  };

  const formatTimer = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  if (isLoadingSessions) {
    return (
      <div className="p-8 md:p-12 text-center w-full max-w-xl mx-auto my-12 font-sans">
        <div className="w-10 h-10 border-4 border-bimbingin-beige border-t-bimbingin-teal rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-xs font-bold text-bimbingin-teal">Menyinkronkan sesi obrolan...</p>
      </div>
    );
  }

  if (activeSessions.length === 0) {
    return (
      <div className="p-8 md:p-12 text-center bg-white rounded-3xl border border-dashed border-slate-200 w-full max-w-xl mx-auto my-12 shadow-sm font-sans mx-4 animate-fade-in-up">
        <MessageCircle size={40} className="mx-auto text-slate-300 mb-4" />
        <h3 className="text-base md:text-lg font-bold text-slate-800 mb-1">Belum Ada Sesi Aktif</h3>
        <p className="text-xs text-slate-500">Lakukan pemesanan terlebih dahulu melalui menu Cari Mentor.</p>
      </div>
    );
  }

  return (
    <div className="p-2 md:p-6 lg:p-8 h-[calc(100vh-80px)] md:h-[calc(100vh-100px)] flex flex-col md:flex-row gap-4 lg:gap-6 w-full max-w-7xl mx-auto font-sans pb-20 md:pb-6">

      {/* SIDEBAR DAFTAR SESI */}
      <div className={`w-full md:w-72 lg:w-80 bg-white border border-slate-200 rounded-3xl p-4 flex flex-col shadow-sm shrink-0 min-h-0 transition-all animate-fade-in-up ${!isMobileListOpen && 'hidden md:flex'}`}>
        <h3 className="font-extrabold text-sm text-slate-800 uppercase tracking-wider mb-4 px-2">Sesi Bimbingan</h3>
        <div className="space-y-2 overflow-y-auto scroll-area flex-1 pr-1">
          {activeSessions.map((sess, idx) => (
            <button
              key={sess.id}
              onClick={() => { setCurrentSession(sess); setIsMobileListOpen(false); }}
              style={{ animationDelay: `${Math.min(idx, 6) * 50}ms` }}
              className={`w-full text-left p-3 rounded-2xl transition-all flex items-center gap-3 border animate-fade-in-up ${currentSession?.id === sess.id ? 'bg-bimbingin-dark text-white shadow-md scale-[1.02]' : 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-transparent'}`}
            >
              <Avatar
                url={sess.otherPartyProfile?.avatar_url}
                name={sess.otherPartyProfile?.full_name || (sess.isMentorSide ? 'S' : 'M')}
                size="sm" rounded="xl"
                className={currentSession?.id === sess.id ? '!bg-bimbingin-mustard !text-bimbingin-dark' : '!bg-bimbingin-teal !text-white'}
              />
              <div className="overflow-hidden flex-1">
                <div className="flex items-center gap-1.5">
                  <h4 className="font-extrabold text-xs truncate">{sess.otherPartyProfile?.full_name || (sess.isMentorSide ? 'Siswa' : 'Mentor')}</h4>
                  {sess.isMentorSide && (
                    <span className={`text-[8px] font-extrabold px-1.5 py-0.5 rounded uppercase shrink-0 ${currentSession?.id === sess.id ? 'bg-white/20' : 'bg-bimbingin-teal/10 text-bimbingin-teal'}`}>Mentor</span>
                  )}
                </div>
                <p className={`text-[9px] font-semibold truncate mt-0.5 ${currentSession?.id === sess.id ? 'text-slate-300' : 'text-slate-500'}`}>
                  📅 {sess.schedule_date} • {sess.schedule_time}
                </p>
              </div>
              <span className={`text-[8px] font-extrabold px-2 py-1 rounded-full uppercase shrink-0 ${currentSession?.id === sess.id ? 'bg-white/15' : STATUS_STYLE[sess.session_status] || 'bg-slate-100 text-slate-500'}`}>
                {sess.session_status === 'ACTIVE' || sess.session_status === 'EXTENDED' ? '●' : sess.session_status}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* PANEL CHAT */}
      {currentSession && (
        <div className={`flex-1 bg-white border border-slate-200 rounded-3xl shadow-sm flex flex-col overflow-hidden relative min-h-0 animate-fade-in-up stagger-1 ${isMobileListOpen && 'hidden md:flex'}`}>

          {/* Header */}
          <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button onClick={() => setIsMobileListOpen(true)} className="md:hidden p-2 -ml-2 text-slate-500 active:scale-90 transition-transform"><ArrowLeft size={18}/></button>
              <Avatar url={currentSession.otherPartyProfile?.avatar_url} name={currentSession.otherPartyProfile?.full_name} size="sm" rounded="xl" />
              <div>
                <h4 className="font-extrabold text-sm text-slate-900 truncate">{currentSession.otherPartyProfile?.full_name || (currentSession.isMentorSide ? 'Siswa' : 'Mentor')}</h4>
                <StatusBadge status={currentSession.session_status} className="inline-block mt-0.5" />
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap justify-end">
              {(currentSession.session_status === 'ACTIVE' || currentSession.session_status === 'EXTENDED') && (
                <div className="px-3 py-1.5 bg-red-50 text-red-600 rounded-lg font-extrabold text-xs flex items-center gap-1.5 border border-red-100">
                  <Clock size={12} className="animate-pulse-soft" /> {formatTimer(timeLeft)}
                </div>
              )}

              {currentSession.session_status === 'WAITING' && (
                <>
                  {!currentSession.isMentorSide && (
                    <Button variant="ghost" size="xs" onClick={() => sendMessage(QUICK_STUDENT_MSG)}>
                      <HelpCircle size={12} /> Tanya Kesiapan
                    </Button>
                  )}
                  {currentSession.isMentorSide && (
                    <Button variant="teal" size="xs" onClick={() => sendMessage(QUICK_MENTOR_MSG)}>
                      <ThumbsUp size={12} /> Baik, Saya Siap
                    </Button>
                  )}
                  {!currentSession.isMentorSide && mentorIsReady && (
                    <Button variant="success" size="xs" onClick={handleStartSession} className="animate-pulse-soft">
                      <Play size={12} /> Mulai Bimbingan Sekarang
                    </Button>
                  )}
                </>
              )}

              {(currentSession.session_status === 'ACTIVE' || currentSession.session_status === 'EXTENDED') && (
                <Button variant="dangerSolid" size="xs" onClick={handleFinishSession}>
                  <Square size={12} /> Akhiri
                </Button>
              )}

              {currentSession.session_status === 'EXPIRED' && (
                <div className="flex gap-2">
                  {!currentSession.isMentorSide && (
                    <Button variant="mustard" size="xs" onClick={() => setShowExtendModal(true)}>
                      <TimerReset size={12} /> Perpanjang
                    </Button>
                  )}
                  <Button variant="ghost" size="xs" onClick={handleFinishSession}>Selesaikan</Button>
                </div>
              )}
            </div>
          </div>

          {/* Banner status EXPIRED / WAITING info */}
          {currentSession.session_status === 'EXPIRED' && (
            <div className="px-4 py-2.5 bg-amber-50 border-b border-amber-200 text-amber-700 text-[11px] font-bold flex items-center gap-2 animate-fade-in-down">
              <AlertTriangle size={14} className="shrink-0" />
              {currentSession.isMentorSide
                ? "Waktu bimbingan telah habis. Menunggu siswa memperpanjang atau menyelesaikan sesi."
                : "Waktu bimbingan telah habis. Perpanjang sesi untuk melanjutkan bimbingan."}
            </div>
          )}
          {currentSession.session_status === 'WAITING' && !currentSession.isMentorSide && !mentorIsReady && (
            <div className="px-4 py-2.5 bg-blue-50 border-b border-blue-100 text-blue-700 text-[11px] font-bold flex items-center gap-2 animate-fade-in-down">
              <HelpCircle size={14} className="shrink-0" />
              Tekan "Tanya Kesiapan" lalu tunggu mentor mengonfirmasi sebelum memulai sesi.
            </div>
          )}

          {/* Pesan */}
          <div className="flex-1 p-4 overflow-y-auto scroll-area space-y-4 bg-slate-50/50">
            {messages.map((msg, index) => {
              const isMe = currentUser && msg.sender_id === currentUser.id;
              const isQuickMsg = msg.message === QUICK_STUDENT_MSG || msg.message === QUICK_MENTOR_MSG;
              const isPending = String(msg.id).startsWith('temp-');
              return (
                <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} animate-fade-in-up group`} style={{ animationDelay: `${Math.min(index, 10) * 25}ms` }}>
                  <div className={`max-w-[85%] px-4 py-3 rounded-2xl text-xs font-medium shadow-sm ${
                    isMe ? 'bg-bimbingin-dark text-white rounded-br-none' : 'bg-white text-slate-800 border border-slate-200 rounded-bl-none'
                  } ${isQuickMsg ? 'ring-2 ring-bimbingin-mustard/40' : ''} ${isPending ? 'opacity-60' : ''}`}>
                    {msg.message}
                  </div>
                  <div className="flex items-center gap-2 mt-1 px-1">
                    <span className="text-[9px] text-slate-400 font-semibold">
                      {isPending ? 'Mengirim...' : new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    {isMe && !isPending && (
                      <button
                        onClick={() => handleDeleteMessage(msg)}
                        className="opacity-0 group-hover:opacity-100 text-slate-300 hover:text-red-500 transition-all"
                        title="Hapus pesan"
                      >
                        <Trash2 size={11} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
            <div ref={chatBottomRef} />
          </div>

          {/* Input */}
          <form onSubmit={handleSendMessage} className="p-3 bg-white border-t border-slate-200 flex gap-2 items-center">
            <input
              type="text" value={inputText} onChange={e => setInputText(e.target.value)} disabled={currentSession.session_status === 'FINISHED'}
              placeholder={currentSession.session_status === 'FINISHED' ? "Sesi berakhir." : "Ketik pesan..."}
              className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs outline-none focus:ring-2 focus:ring-bimbingin-teal disabled:opacity-50 transition-shadow"
            />
            <button type="submit" disabled={currentSession.session_status === 'FINISHED'} className="p-3 bg-bimbingin-dark text-white rounded-2xl hover:bg-bimbingin-teal active:scale-90 shadow-md disabled:opacity-50 shrink-0 transition-all"><Send size={16} /></button>
          </form>
        </div>
      )}

      {/* MODAL PERPANJANG SESI */}
      {showExtendModal && currentSession && (
        <Modal onClose={() => !isExtending && setShowExtendModal(false)}>
          <h3 className="text-lg font-extrabold text-slate-900 mb-1 pr-8">Perpanjang Waktu Bimbingan</h3>
          <p className="text-[11px] text-slate-500 mb-6">Lanjutkan sesi bersama {currentSession.otherPartyProfile?.full_name || 'mentor Anda'}</p>
          <div className="space-y-3">
            {[30, 60].map(min => {
              const cost = ((currentSession.mentorHourlyRate || 0) * min) / 60;
              return (
                <button key={min} disabled={isExtending} onClick={() => handleConfirmExtend(min)} className="w-full flex justify-between items-center p-4 border border-slate-200 rounded-2xl hover:border-bimbingin-teal hover:bg-bimbingin-teal/5 transition-all text-left active:scale-[0.99] disabled:opacity-50">
                  <span className="font-extrabold text-sm text-slate-800">{min} Menit</span>
                  <span className="font-extrabold text-sm text-bimbingin-teal">Rp {cost.toLocaleString('id-ID')}</span>
                </button>
              );
            })}
          </div>
        </Modal>
      )}
    </div>
  );
};

// ==========================================
// 4. DASHBOARD HISTORY
// ==========================================
export const DashHistory = () => {
  const [history, setHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('transactions')
        .select('*')
        .or(`student_id.eq.${user.id},merchant_id.eq.${user.id}`)
        .order('created_at', { ascending: false });

      if (error || !data) { setHistory([]); setIsLoading(false); return; }

      const otherPartyIds = [...new Set(data.map(h => h.student_id === user.id ? h.merchant_id : h.student_id))];
      const safeIds = otherPartyIds.length ? otherPartyIds : ['00000000-0000-0000-0000-000000000000'];
      const { data: profilesData } = await supabase.from('profiles').select('id, full_name, avatar_url').in('id', safeIds);

      const formattedHistory = data.map(h => {
        const isMentorSide = h.merchant_id === user.id;
        const otherId = isMentorSide ? h.student_id : h.merchant_id;
        const otherProfile = profilesData?.find(p => p.id === otherId);
        return { ...h, isMentorSide, otherPartyName: otherProfile?.full_name, otherPartyAvatar: otherProfile?.avatar_url };
      });

      setHistory(formattedHistory);
      setIsLoading(false);
    };
    fetchHistory();
  }, []);

  return (
    <div className="p-4 md:p-8 w-full max-w-5xl mx-auto font-sans pb-24">
      <PageHeader title="Riwayat Bimbingan" />
      {isLoading ? (
        <div className="text-center py-10 text-sm font-bold text-bimbingin-teal animate-pulse-soft">Menyinkronkan...</div>
      ) : history.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white border border-slate-200 rounded-3xl shadow-sm animate-fade-in">
          <Clock size={40} className="mb-4 text-slate-300" />
          <p className="text-xs font-bold text-slate-500">Belum ada riwayat transaksi</p>
        </div>
      ) : (
        <div className="space-y-4 max-w-3xl">
          {history.map((item, idx) => (
            <div
              key={item.id}
              style={{ animationDelay: `${Math.min(idx, 8) * 45}ms` }}
              className="p-5 bg-white border border-slate-200 rounded-3xl shadow-sm hover:shadow-md transition-shadow flex flex-col gap-3 animate-fade-in-up"
            >
              <div className="flex justify-between items-center border-b border-slate-100 pb-3 flex-wrap gap-2">
                <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-widest">{new Date(item.created_at).toLocaleDateString('id-ID')}</span>
                <StatusBadge status={item.session_status} />
              </div>
              <div className="flex items-center gap-3">
                <Avatar url={item.otherPartyAvatar} name={item.otherPartyName} size="xs" rounded="xl" />
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-extrabold text-sm text-slate-900 leading-tight">Sesi Bimbingan Akademik</h4>
                    {item.isMentorSide && <span className="text-[9px] font-extrabold px-2 py-0.5 rounded bg-bimbingin-teal/10 text-bimbingin-teal uppercase">Sebagai Mentor</span>}
                  </div>
                  <p className="text-xs font-bold text-bimbingin-teal">{item.isMentorSide ? 'Siswa' : 'Mentor'}: {item.otherPartyName || 'Tidak diketahui'}</p>
                </div>
              </div>
              <p className="text-sm font-extrabold text-slate-900">Rp {parseInt(item.amount).toLocaleString('id-ID')}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ==========================================
// 5. DASHBOARD PROFILE (Update Komprehensif)
// ==========================================
export const DashProfile = () => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [merchantData, setMerchantData] = useState(null);
  const [view, setView] = useState('menu');
  const [isLoading, setIsLoading] = useState(true);

  const [editForm, setEditForm] = useState({
    full_name: '', phone: '', birth_date: '', address: '',
    gender: 'Laki-laki', university: '', fakultas: '', major: '', semester: '1'
  });

  const [mentorForm, setMentorForm] = useState({
    full_name_with_title: '', specialization: '', bio: '', hourly_rate: ''
  });
  const [files, setFiles] = useState({ ktp: null, cert: null });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data: pData } = await supabase.from('profiles').select('*').eq('id', user.id).single();
      if (pData) {
        setProfile({ ...pData, email: user.email });
        setEditForm({
          full_name: pData.full_name || '', phone: pData.phone || '', birth_date: pData.birth_date || '',
          address: pData.address || '', gender: pData.gender || 'Laki-laki', university: pData.university || '',
          fakultas: pData.fakultas || '', major: pData.major || '', semester: pData.semester || '1'
        });
      }
      const { data: mData } = await supabase.from('merchants').select('*').eq('id', user.id).maybeSingle();
      if (mData) {
        setMerchantData(mData);
        setMentorForm({
          full_name_with_title: mData.full_name_with_title || '', specialization: mData.specialization || '',
          bio: mData.bio || '', hourly_rate: mData.hourly_rate || ''
        });
      }
      setIsLoading(false);
    };
    fetchData();
  }, []);

  // bucket 'avatars' PUBLIK (semua user bisa saling melihat foto profil),
  // bucket 'bimbingin_assets' tetap PRIVAT khusus dokumen verifikasi (KTP/sertifikat).
  const uploadFile = async (file, pathFolder, bucket = 'bimbingin_assets') => {
    if (!file || !profile?.id) return null;
    const fileExt = file.name.split('.').pop();
    const fileName = `${profile.id}_${Math.random()}.${fileExt}`;
    const filePath = `${pathFolder}/${fileName}`;

    const { error: uploadError } = await supabase.storage.from(bucket).upload(filePath, file);
    if (uploadError) {
      console.error("Gagal unggah:", uploadError);
      return null;
    }
    const { data: { publicUrl } } = supabase.storage.from(bucket).getPublicUrl(filePath);
    return publicUrl;
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!profile?.id) return;
    setIsSubmitting(true);
    const { error } = await supabase.from('profiles').update({
      full_name: editForm.full_name, phone: editForm.phone, birth_date: editForm.birth_date,
      address: editForm.address, gender: editForm.gender, university: editForm.university,
      fakultas: editForm.fakultas, major: editForm.major, semester: parseInt(editForm.semester)
    }).eq('id', profile.id);

    if (!error) {
      setProfile({ ...profile, ...editForm });
      setView('menu');
      alert("Data profil berhasil diperbarui.");
    } else {
      alert("Gagal update: " + error.message);
    }
    setIsSubmitting(false);
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file || !profile?.id) return;
    if (file.size > 2000000) return alert("Maksimal ukuran foto adalah 2MB!");
    setIsSubmitting(true);
    const photoUrl = await uploadFile(file, 'avatars', 'avatars');

    if (photoUrl) {
      const { error } = await supabase.from('profiles').update({ avatar_url: photoUrl }).eq('id', profile.id);
      if (!error) setProfile(prev => ({ ...prev, avatar_url: photoUrl }));
    } else {
      alert("Gagal mengunggah foto. Pastikan bucket 'avatars' sudah dibuat di Supabase Storage (lihat supabase/migration_lengkap.sql).");
    }
    setIsSubmitting(false);
  };

  const handleRemovePhoto = async () => {
    if (!profile?.id) return;
    if (window.confirm("Hapus foto profil?")) {
      const { error } = await supabase.from('profiles').update({ avatar_url: null }).eq('id', profile.id);
      if (!error) setProfile(prev => ({ ...prev, avatar_url: null }));
    }
  };

  const handleToggleLapak = async () => {
    if (!profile?.id || !merchantData) return;
    const newState = !merchantData.is_open;
    const { error } = await supabase.from('merchants').update({ is_open: newState }).eq('id', profile.id);
    if (!error) setMerchantData({ ...merchantData, is_open: newState });
  };

  const handleSubmitMentor = async (e) => {
    e.preventDefault();
    if (!merchantData && (!files.ktp || !files.cert)) {
      return alert("Mohon unggah file KTP dan Sertifikat/Transkrip untuk pengajuan pertama.");
    }

    setIsSubmitting(true);
    let ktpUrl = merchantData?.ktp_url;
    let certUrl = merchantData?.certificate_url;

    if (files.ktp) ktpUrl = await uploadFile(files.ktp, 'ktp', 'bimbingin_assets');
    if (files.cert) certUrl = await uploadFile(files.cert, 'certificates', 'bimbingin_assets');

    const payload = {
      id: profile.id,
      full_name_with_title: mentorForm.full_name_with_title,
      specialization: mentorForm.specialization,
      bio: mentorForm.bio,
      hourly_rate: parseInt(mentorForm.hourly_rate),
      is_open: true,
      schedule_days: 'Senin-Jumat',
      schedule_hours: '09:00-17:00'
    };

    if (ktpUrl) payload.ktp_url = ktpUrl;
    if (certUrl) payload.certificate_url = certUrl;

    if (merchantData?.is_verified !== true) {
      payload.is_verified = false;
    }

    const { error } = await supabase.from('merchants').upsert(payload);

    if (!error) {
      setMerchantData({ ...merchantData, ...payload });
      setView('menu');
      alert("Pengajuan mentor berhasil diperbarui!");
    } else {
      alert("Gagal mengirim pengajuan: " + error.message);
    }
    setIsSubmitting(false);
  };

  const handleLogout = async () => {
    if (window.confirm("Yakin ingin keluar?")) {
      await supabase.auth.signOut();
      navigate('/login');
    }
  };

  if (isLoading) return <div className="p-10 text-center font-bold text-bimbingin-teal animate-pulse-soft">Memuat...</div>;

  if (view === 'edit_profile') return (
    <div className="p-4 md:p-8 w-full max-w-3xl mx-auto font-sans pb-24 animate-fade-in-up">
      <button onClick={() => setView('menu')} className="flex items-center gap-2 text-xs md:text-sm font-extrabold text-slate-500 mb-6 hover:text-slate-800 transition-colors"><ArrowLeft size={16} /> Kembali</button>
      <h2 className="text-xl md:text-2xl font-extrabold text-slate-900 mb-6">Ubah Profil Lengkap</h2>

      <div className="flex flex-col sm:flex-row items-center gap-5 mb-8 p-6 bg-white border border-slate-200 rounded-2xl shadow-sm">
        <Avatar url={profile?.avatar_url} name={profile?.full_name} size="lg" rounded="full" />
        <div className="flex flex-col gap-2">
          <label className="px-4 py-2 bg-bimbingin-teal text-white text-center rounded-lg text-xs font-bold cursor-pointer hover:bg-bimbingin-dark transition-colors">
            {isSubmitting ? 'Mengunggah...' : 'Ganti Foto Profil (Max 2MB)'}
            <input type="file" accept="image/*" disabled={isSubmitting} onChange={handlePhotoUpload} className="hidden" />
          </label>
          {profile?.avatar_url && (
            <button type="button" onClick={handleRemovePhoto} className="px-4 py-2 bg-red-50 text-red-600 text-center rounded-lg text-xs font-bold hover:bg-red-100 transition-colors">Hapus Foto</button>
          )}
        </div>
      </div>

      <form onSubmit={handleUpdateProfile} className="space-y-4">
        <FormField label="Email (Hanya Baca)" type="email" disabled value={profile?.email || ''} inputClassName="!bg-slate-100 !text-slate-500" />
        <FormField label="Nama Lengkap" type="text" required value={editForm.full_name} onChange={e => setEditForm({ ...editForm, full_name: e.target.value })} />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField label="Nomor Telepon" type="tel" value={editForm.phone} onChange={e => setEditForm({ ...editForm, phone: e.target.value })} />
          <FormField label="Tanggal Lahir" type="date" value={editForm.birth_date} onChange={e => setEditForm({ ...editForm, birth_date: e.target.value })} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SelectField label="Jenis Kelamin" value={editForm.gender} onChange={e => setEditForm({ ...editForm, gender: e.target.value })}>
            <option value="Laki-laki">Laki-laki</option><option value="Perempuan">Perempuan</option>
          </SelectField>
          <FormField label="Alamat Domisili" type="text" value={editForm.address} onChange={e => setEditForm({ ...editForm, address: e.target.value })} />
        </div>

        <hr className="my-6 border-slate-200" />
        <h3 className="text-sm font-extrabold text-slate-800 mb-2">Informasi Akademik</h3>

        <FormField label="Universitas" type="text" required value={editForm.university} onChange={e => setEditForm({ ...editForm, university: e.target.value })} />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <FormField label="Fakultas" type="text" value={editForm.fakultas} onChange={e => setEditForm({ ...editForm, fakultas: e.target.value })} />
          <FormField label="Program Studi" type="text" value={editForm.major} onChange={e => setEditForm({ ...editForm, major: e.target.value })} />
          <FormField label="Semester" type="number" min="1" max="14" value={editForm.semester} onChange={e => setEditForm({ ...editForm, semester: e.target.value })} />
        </div>

        <Button type="submit" size="lg" fullWidth disabled={isSubmitting} className="mt-8">
          {isSubmitting ? 'Menyimpan...' : 'Simpan Perubahan Lengkap'}
        </Button>
      </form>
    </div>
  );

  if (view === 'register_mentor') return (
    <div className="p-4 md:p-8 w-full max-w-2xl mx-auto font-sans pb-24 animate-fade-in-up">
      <button onClick={() => setView('menu')} className="flex items-center gap-2 text-xs md:text-sm font-extrabold text-slate-500 mb-6 hover:text-slate-800 transition-colors"><ArrowLeft size={16} /> Kembali</button>
      <h2 className="text-xl md:text-2xl font-extrabold text-slate-900 mb-2">{merchantData ? 'Perbarui Data Mentor' : 'Daftar Menjadi Mentor'}</h2>
      <p className="text-xs text-slate-500 mb-6">Lengkapi data profesional Anda untuk ditinjau oleh Admin.</p>

      <form onSubmit={handleSubmitMentor} className="space-y-4">
        <FormField label="Nama Lengkap & Gelar (Publik)" type="text" required placeholder="Contoh: Budi Santoso, S.Kom., M.T." value={mentorForm.full_name_with_title} onChange={e => setMentorForm({ ...mentorForm, full_name_with_title: e.target.value })} />
        <FormField label="Spesialisasi (Pisahkan dg koma)" type="text" required placeholder="Data Science, Machine Learning, Python" value={mentorForm.specialization} onChange={e => setMentorForm({ ...mentorForm, specialization: e.target.value })} />
        <div>
          <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest block mb-1.5">Bio Pendek / Pengalaman</label>
          <textarea required rows="3" placeholder="Ceritakan pengalaman bimbingan/akademis Anda..." value={mentorForm.bio} onChange={e => setMentorForm({ ...mentorForm, bio: e.target.value })} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-bimbingin-teal font-medium transition-shadow" />
        </div>
        <FormField label="Tarif Bimbingan / Jam (Rp)" type="number" required placeholder="Contoh: 50000" value={mentorForm.hourly_rate} onChange={e => setMentorForm({ ...mentorForm, hourly_rate: e.target.value })} />

        <hr className="my-6 border-slate-200" />
        <h3 className="text-sm font-extrabold text-slate-800 mb-2">Berkas Verifikasi (PDF/JPG)</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 border border-slate-200 rounded-xl bg-slate-50">
            <label className="text-[10px] font-extrabold uppercase text-slate-500 block mb-2 flex justify-between">Scan KTP {merchantData?.ktp_url && <span className="text-green-600">✓ Sudah Ada</span>}</label>
            <input type="file" accept=".pdf,.jpg,.png" onChange={e => setFiles({ ...files, ktp: e.target.files[0] })} className="w-full text-xs" />
            {merchantData?.ktp_url && <p className="text-[10px] mt-2 text-slate-400 italic">*Unggah baru untuk mengganti</p>}
          </div>
          <div className="p-4 border border-slate-200 rounded-xl bg-slate-50">
            <label className="text-[10px] font-extrabold uppercase text-slate-500 block mb-2 flex justify-between">Sertifikat / Transkrip {merchantData?.certificate_url && <span className="text-green-600">✓ Sudah Ada</span>}</label>
            <input type="file" accept=".pdf,.jpg,.png" onChange={e => setFiles({ ...files, cert: e.target.files[0] })} className="w-full text-xs" />
            {merchantData?.certificate_url && <p className="text-[10px] mt-2 text-slate-400 italic">*Unggah baru untuk mengganti</p>}
          </div>
        </div>

        <Button type="submit" size="lg" fullWidth disabled={isSubmitting} className="mt-8">
          {isSubmitting ? 'Mengunggah Berkas...' : (merchantData ? 'Perbarui Data Mentor' : 'Kirim Pengajuan Mentor')}
        </Button>
      </form>
    </div>
  );

  return (
    <div className="p-4 md:p-10 w-full max-w-4xl mx-auto flex flex-col md:flex-row gap-6 md:gap-10 font-sans pb-24 animate-fade-in-up">
      <div className="flex flex-col items-center md:w-1/3">
        <Avatar url={profile?.avatar_url} name={profile?.full_name} size="xl" rounded="full" className="mb-4 shadow-xl border-4 border-white" />
        <h2 className="text-xl md:text-2xl font-extrabold text-slate-900 text-center">{profile?.full_name}</h2>
        <p className="text-[10px] md:text-xs font-bold text-bimbingin-teal mt-1 uppercase text-center">{profile?.university || 'Belum diisi'}</p>
      </div>

      <div className="flex-1 space-y-3 md:space-y-4">
        <button onClick={() => setView('edit_profile')} className="flex items-center gap-4 w-full p-4 md:p-5 bg-white rounded-2xl font-extrabold text-slate-700 hover:shadow-md hover:-translate-y-0.5 transition-all border border-slate-100 text-sm md:text-base">
          <User size={18} className="text-bimbingin-dark" /> Pengaturan Profil Lengkap
        </button>

        {merchantData?.is_verified === true ? (
          <div className="flex flex-col gap-3">
            <div className="p-4 md:p-5 bg-bimbingin-dark rounded-2xl text-white shadow-xl flex justify-between items-center">
              <div>
                <h4 className="font-extrabold text-sm md:text-base flex items-center gap-1.5"><CheckCircle size={16} className="text-bimbingin-mustard" /> Lapak Mentor Aktif</h4>
                <p className="text-[10px] md:text-xs text-slate-300 mt-0.5">{merchantData.is_open ? "Siswa dapat memesan sesi." : "Lapak sedang ditutup."}</p>
              </div>
              <button onClick={handleToggleLapak} className={`px-4 py-2 md:px-5 md:py-2.5 rounded-full text-[10px] md:text-xs font-extrabold uppercase transition-colors ${merchantData.is_open ? 'bg-red-500 hover:bg-red-600' : 'bg-green-500 hover:bg-green-600'}`}>
                {merchantData.is_open ? 'Tutup' : 'Buka'}
              </button>
            </div>
            <button onClick={() => setView('register_mentor')} className="flex items-center justify-center gap-2 w-full p-3 bg-slate-100 rounded-xl font-extrabold text-slate-500 hover:bg-slate-200 transition-colors text-xs">
              Ubah Tarif & Berkas Mentor
            </button>
          </div>
        ) : merchantData?.is_verified === false ? (
          <div className="flex flex-col gap-3">
            <div className="p-4 md:p-5 bg-yellow-50 rounded-2xl text-yellow-800 font-extrabold text-xs md:text-sm border border-yellow-200">
              ⏳ Pengajuan Mentor Anda sedang ditinjau.
            </div>
            <button onClick={() => setView('register_mentor')} className="flex items-center justify-center gap-2 w-full p-3 bg-white border border-slate-200 rounded-xl font-extrabold text-slate-600 hover:bg-slate-50 transition-colors text-xs shadow-sm">
              Perbarui Dokumen Pengajuan
            </button>
          </div>
        ) : (
          <button onClick={() => setView('register_mentor')} className="flex items-center gap-4 w-full p-4 md:p-5 bg-bimbingin-teal/10 rounded-2xl font-extrabold text-bimbingin-teal hover:bg-bimbingin-teal/20 transition-colors border border-bimbingin-teal/20 text-sm md:text-base">
            <BookOpen size={18} /> Daftar Menjadi Mentor
          </button>
        )}

        <button onClick={handleLogout} className="flex items-center gap-4 w-full p-4 md:p-5 bg-red-50 text-red-600 rounded-2xl font-extrabold hover:bg-red-100 transition-colors border border-red-100 text-sm md:text-base">
          <LogOut size={18} /> Keluar Akun
        </button>
      </div>
    </div>
  );
};