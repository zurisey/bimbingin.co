import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../../lib/supabase";
import { 
  User, BookOpen, MessageCircle, Clock, ShieldCheck, CheckCircle, 
  X, Camera, ArrowLeft, Play, Square, Share2, Send, LogOut 
} from "lucide-react";

// ==========================================
// 1. DASHBOARD HOME
// ==========================================
export const DashHome = () => (
  <div className="p-6 md:p-8 w-full max-w-5xl mx-auto font-sans">
    <h1 className="text-2xl md:text-4xl font-extrabold text-slate-900 mb-8 tracking-tight">Dasbor Akademik</h1>
    <div className="bg-bimbingin-dark rounded-3xl p-8 md:p-12 text-white mb-8 shadow-xl relative overflow-hidden">
      <div className="relative z-10">
        <span className="inline-block px-3 py-1 bg-bimbingin-mustard text-bimbingin-dark text-xs font-extrabold uppercase tracking-wider rounded-full mb-4">Promo Eksklusif</span>
        <h3 className="font-bold text-2xl md:text-3xl mb-2">Potongan Bimbingan 20%</h3>
        <p className="text-sm md:text-base text-slate-300 mb-8 max-w-md">Gunakan kode PROMO20 pada saat pembayaran tagihan mentor Anda.</p>
        <button onClick={() => alert("Kode PROMO20 tersalin!")} className="bg-white text-bimbingin-dark px-8 py-3 rounded-xl text-sm font-bold transition hover:bg-slate-100 shadow-md">
          Salin Kode
        </button>
      </div>
    </div>
  </div>
);

// ==========================================
// 2. DASHBOARD SEARCH (Pencarian & Penjadwalan)
// ==========================================
export const DashSearch = () => {
  const navigate = useNavigate();
  const [allMentors, setAllMentors] = useState([]); 
  const [displayedMentors, setDisplayedMentors] = useState([]); 
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  // State Modal Penjadwalan Sesi
  const [selectedMentor, setSelectedMentor] = useState(null);
  const [scheduleForm, setScheduleForm] = useState({ date: "", time: "10:00", duration: 60 });

  useEffect(() => {
    const fetchAllMentors = async () => {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('merchants')
        .select(`id, specialization, bio, hourly_rate, is_open, schedule_days, schedule_hours, profiles(full_name, university, major)`)
        .eq('is_verified', true);
        
      if (!error) {
        setAllMentors(data || []);
        setDisplayedMentors(data || []);
      }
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
      m.profiles?.full_name?.toLowerCase().includes(lower) ||
      m.specialization?.toLowerCase().includes(lower) ||
      m.profiles?.university?.toLowerCase().includes(lower) ||
      m.profiles?.major?.toLowerCase().includes(lower)
    );
    setDisplayedMentors(filtered);
  }, [searchTerm, allMentors]);

  const handleOpenScheduleModal = (mentor) => {
    if (!mentor.is_open) return alert("Maaf, mentor ini sedang menutup lapaknya.");
    setSelectedMentor(mentor);
  };

  const handleConfirmOrder = async (e) => {
    e.preventDefault();
    if (!scheduleForm.date || !scheduleForm.time) return alert("Mohon lengkapi tanggal dan jam bimbingan.");

    const rawRate = parseInt(selectedMentor.hourly_rate);
    const totalAmount = (rawRate * scheduleForm.duration) / 60;

    if (window.confirm(`Konfirmasi Bimbingan:\nTanggal: ${scheduleForm.date}\nJam: ${scheduleForm.time}\nDurasi: ${scheduleForm.duration} Menit\nTotal: Rp ${totalAmount.toLocaleString('id-ID')}\n\nLanjutkan Pembayaran?`)) {
      const { data: { user } } = await supabase.auth.getUser();
      
      const { data: trx, error } = await supabase.from('transactions').insert([{
        student_id: user.id,
        merchant_id: selectedMentor.id,
        amount: totalAmount,
        status: 'settlement',
        session_status: 'WAITING',
        schedule_date: scheduleForm.date,
        schedule_time: scheduleForm.time,
        duration_minutes: parseInt(scheduleForm.duration)
      }]).select().single();

      if (error) {
        alert("Gagal membuat transaksi: " + error.message);
      } else {
        await supabase.from('chats').insert([{
          transaction_id: trx.id,
          sender_id: user.id,
          message: "Halo, apakah bimbingan dapat kita mulai?"
        }]);

        alert("Pembayaran Berhasil! Sesi bimbingan aktif di menu Chat.");
        setSelectedMentor(null);
        navigate('/app/chat');
      }
    }
  };

  const handleShare = (mentorName) => {
    const url = `${window.location.origin}/app/search?q=${encodeURIComponent(mentorName)}`;
    navigator.clipboard.writeText(`Cek mentor ${mentorName} di Bimbingin.id!\n${url}`);
    alert("Tautan profil mentor berhasil disalin!");
  };

  return (
    <div className="p-6 md:p-8 w-full max-w-5xl mx-auto font-sans relative">
      <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 mb-6 tracking-tight">Cari Mentor</h2>
      
      <div className="relative mb-6">
        <input 
          type="text" 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Cari nama mentor, spesialisasi, atau kampus..." 
          className="w-full px-5 py-4 bg-white border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-bimbingin-teal text-sm md:text-base font-medium shadow-sm" 
        />
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-sm font-bold text-bimbingin-teal animate-pulse">Memuat daftar mentor...</div>
      ) : displayedMentors.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-dashed border-slate-200 shadow-sm">
          <p className="text-sm font-bold text-slate-500">Mentor tidak ditemukan.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {displayedMentors.map((mentor) => (
            <div key={mentor.id} className="p-6 border-2 border-transparent hover:border-bimbingin-teal rounded-3xl bg-white shadow-md transition flex flex-col">
              <div className="flex justify-between items-start mb-4">
                <div className="flex gap-4 items-center">
                  <div className="w-14 h-14 bg-bimbingin-dark text-bimbingin-mustard rounded-2xl flex items-center justify-center font-extrabold text-2xl uppercase shadow-md">
                    {mentor.profiles?.full_name?.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-extrabold text-lg text-slate-900 flex items-center gap-1">
                      {mentor.profiles?.full_name} <ShieldCheck size={18} className="text-blue-500" />
                    </h4>
                    <p className="text-[10px] font-extrabold text-bimbingin-teal uppercase">{mentor.profiles?.university}</p>
                  </div>
                </div>
                <button onClick={() => handleShare(mentor.profiles?.full_name)} className="p-2 bg-slate-50 text-slate-500 hover:text-bimbingin-teal rounded-full border border-slate-100 shadow-sm" title="Bagikan Profil">
                  <Share2 size={16} />
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5 mb-4">
                {mentor.specialization?.split(',').map((tag, idx) => (
                  <span key={idx} className="text-[10px] font-extrabold bg-slate-100 text-slate-700 px-3 py-1 rounded-lg uppercase">{tag.trim()}</span>
                ))}
              </div>

              <p className="text-sm text-slate-600 line-clamp-2 mb-6 font-medium">{mentor.bio}</p>

              <div className="border-t border-slate-100 pt-4 mt-auto flex justify-between items-center">
                <div>
                  <p className="text-[10px] text-slate-400 font-extrabold uppercase">Tarif</p>
                  <p className="text-base font-extrabold text-slate-900">Rp {parseInt(mentor.hourly_rate || 0).toLocaleString('id-ID')}<span className="text-xs font-normal">/jam</span></p>
                </div>
                <button onClick={() => handleOpenScheduleModal(mentor)} className="px-6 py-2.5 bg-bimbingin-dark text-white font-extrabold rounded-xl hover:bg-bimbingin-teal transition text-sm shadow-md">
                  Pesan
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedMentor && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl relative">
            <button onClick={() => setSelectedMentor(null)} className="absolute right-5 top-5 text-slate-400 hover:text-red-500"><X size={20}/></button>
            <h3 className="text-xl font-extrabold text-slate-900 mb-1">Atur Jadwal Bimbingan</h3>
            <p className="text-xs text-slate-500 mb-6">Pilih waktu temu bersama {selectedMentor.profiles?.full_name}</p>
            <form onSubmit={handleConfirmOrder} className="space-y-4">
              <div>
                <label className="text-[10px] font-extrabold text-slate-500 uppercase block mb-1">Tanggal Bimbingan</label>
                <input type="date" required value={scheduleForm.date} onChange={e => setScheduleForm({...scheduleForm, date: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-bimbingin-teal" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-extrabold text-slate-500 uppercase block mb-1">Jam Mulai</label>
                  <input type="time" required value={scheduleForm.time} onChange={e => setScheduleForm({...scheduleForm, time: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-bimbingin-teal" />
                </div>
                <div>
                  <label className="text-[10px] font-extrabold text-slate-500 uppercase block mb-1">Durasi</label>
                  <select value={scheduleForm.duration} onChange={e => setScheduleForm({...scheduleForm, duration: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-bimbingin-teal">
                    <option value={30}>30 Menit</option>
                    <option value={60}>60 Menit (1 Jam)</option>
                    <option value={120}>120 Menit (2 Jam)</option>
                  </select>
                </div>
              </div>
              <button type="submit" className="w-full py-4 mt-4 bg-bimbingin-dark text-white font-extrabold rounded-xl hover:bg-bimbingin-teal transition shadow-lg">
                Bayar & Mulai Sesi
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// ==========================================
// 3. DASHBOARD CHAT (Sesi & Interaksi Live)
// ==========================================
export const DashChat = () => {
  const [activeSessions, setActiveSessions] = useState([]);
  const [currentSession, setCurrentSession] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState("");
  const [timeLeft, setTimeLeft] = useState(0);
  const chatBottomRef = useRef(null);

  useEffect(() => {
    const fetchActiveSessions = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('transactions')
        .select(`*, merchants (id, profiles (full_name, university))`)
        .eq('student_id', user.id)
        .order('created_at', { ascending: false });

      if (!error && data && data.length > 0) {
        setActiveSessions(data);
        setCurrentSession(data[0]);
      }
    };
    fetchActiveSessions();
  }, []);

  useEffect(() => {
    if (!currentSession) return;

    const fetchMessages = async () => {
      const { data } = await supabase
        .from('chats')
        .select('*')
        .eq('transaction_id', currentSession.id)
        .order('created_at', { ascending: true });
      setMessages(data || []);
    };
    fetchMessages();

    const channel = supabase
      .channel(`chat_${currentSession.id}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'chats', filter: `transaction_id=eq.${currentSession.id}` }, (payload) => {
        setMessages(prev => [...prev, payload.new]);
      })
      .subscribe();

    if (currentSession.session_status === 'ACTIVE' || currentSession.session_status === 'EXTENDED') {
      setTimeLeft(currentSession.duration_minutes * 60);
    }

    return () => { supabase.removeChannel(channel); };
  }, [currentSession]);

  useEffect(() => {
    if (currentSession?.session_status !== 'ACTIVE' && currentSession?.session_status !== 'EXTENDED') return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          updateSessionStatus('FINISHED', true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [currentSession?.session_status]);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const updateSessionStatus = async (status, isAuto = false) => {
    await supabase.from('transactions').update({ session_status: status }).eq('id', currentSession.id);
    setCurrentSession(prev => ({ ...prev, session_status: status }));
    if (isAuto) alert("Waktu bimbingan telah habis. Sesi otomatis berakhir.");
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputText.trim() || !currentSession) return;

    const { data: { user } } = await supabase.auth.getUser();
    const text = inputText;
    setInputText("");

    await supabase.from('chats').insert([{
      transaction_id: currentSession.id,
      sender_id: user.id,
      message: text
    }]);
  };

  const handleMentorSimulatedReply = async () => {
    await supabase.from('chats').insert([{
      transaction_id: currentSession.id,
      sender_id: currentSession.merchants.id,
      message: "Baik, saya bersedia membantu!"
    }]);
  };

  const handleStartSession = () => updateSessionStatus('ACTIVE');

  const handleExtendSession = async () => {
    const newDuration = (currentSession.duration_minutes || 60) + 30;
    await supabase.from('transactions').update({ session_status: 'EXTENDED', duration_minutes: newDuration }).eq('id', currentSession.id);
    setTimeLeft(prev => prev + (30 * 60));
    setCurrentSession(prev => ({ ...prev, session_status: 'EXTENDED', duration_minutes: newDuration }));
    alert("Waktu bimbingan berhasil diperpanjang 30 menit!");
  };

  const handleFinishSession = () => {
    if (window.confirm("Apakah Anda yakin ingin mengakhiri sesi bimbingan ini?")) {
      updateSessionStatus('FINISHED');
    }
  };

  const formatTimer = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  if (activeSessions.length === 0) {
    return (
      <div className="p-12 text-center bg-white rounded-3xl border border-dashed border-slate-200 max-w-xl mx-auto my-12 shadow-sm font-sans">
        <MessageCircle size={48} className="mx-auto text-slate-300 mb-4" />
        <h3 className="text-lg font-bold text-slate-800 mb-1">Belum Ada Sesi Aktif</h3>
        <p className="text-xs text-slate-500">Lakukan pemesanan mentor terlebih dahulu melalui menu Cari Mentor.</p>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 h-[calc(100vh-100px)] flex flex-col md:flex-row gap-6 max-w-6xl mx-auto font-sans">
      <div className="w-full md:w-80 bg-white border border-slate-200 rounded-3xl p-4 flex flex-col shadow-sm shrink-0">
        <h3 className="font-extrabold text-sm text-slate-800 uppercase tracking-wider mb-4 px-2">Daftar Sesi Aktif</h3>
        <div className="space-y-2 overflow-y-auto flex-1">
          {activeSessions.map(sess => (
            <button 
              key={sess.id}
              onClick={() => setCurrentSession(sess)}
              className={`w-full text-left p-4 rounded-2xl transition flex items-center gap-3 ${currentSession?.id === sess.id ? 'bg-bimbingin-dark text-white shadow-md' : 'bg-slate-50 hover:bg-slate-100 text-slate-800'}`}
            >
              <div className={`w-10 h-10 rounded-xl font-extrabold flex items-center justify-center uppercase shrink-0 ${currentSession?.id === sess.id ? 'bg-bimbingin-mustard text-bimbingin-dark' : 'bg-bimbingin-teal text-white'}`}>
                {sess.merchants?.profiles?.full_name?.charAt(0) || 'M'}
              </div>
              <div className="overflow-hidden">
                <h4 className="font-extrabold text-sm truncate">{sess.merchants?.profiles?.full_name}</h4>
                <p className={`text-[10px] font-semibold truncate ${currentSession?.id === sess.id ? 'text-slate-300' : 'text-slate-500'}`}>
                  📅 {sess.schedule_date || 'Terjadwal'} ({sess.schedule_time || '00:00'})
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {currentSession && (
        <div className="flex-1 bg-white border border-slate-200 rounded-3xl shadow-sm flex flex-col overflow-hidden relative">
          <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-bimbingin-dark text-bimbingin-mustard rounded-xl flex items-center justify-center font-extrabold uppercase">
                {currentSession.merchants?.profiles?.full_name?.charAt(0)}
              </div>
              <div>
                <h4 className="font-extrabold text-sm text-slate-900">{currentSession.merchants?.profiles?.full_name}</h4>
                <span className="text-[10px] font-bold text-bimbingin-teal uppercase tracking-widest">
                  Status: {currentSession.session_status}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {(currentSession.session_status === 'ACTIVE' || currentSession.session_status === 'EXTENDED') && (
                <div className="px-4 py-2 bg-red-50 text-red-600 rounded-xl font-extrabold text-xs flex items-center gap-2 border border-red-100 shadow-inner">
                  <Clock size={14} className="animate-spin" /> Sisa Waktu: {formatTimer(timeLeft)}
                </div>
              )}

              {currentSession.session_status === 'WAITING' && (
                <div className="flex gap-2">
                  <button onClick={handleMentorSimulatedReply} className="px-3 py-1.5 bg-blue-100 text-blue-700 text-xs font-bold rounded-lg hover:bg-blue-200">
                    [Simulasi] Mentor Membalas
                  </button>
                  <button onClick={handleStartSession} className="px-4 py-1.5 bg-green-500 text-white text-xs font-extrabold rounded-lg hover:bg-green-600 shadow-sm flex items-center gap-1">
                    <Play size={12} /> Mulai Sesi
                  </button>
                </div>
              )}

              {(currentSession.session_status === 'ACTIVE' || currentSession.session_status === 'EXTENDED') && (
                <div className="flex gap-2">
                  <button onClick={handleExtendSession} className="px-3 py-1.5 bg-bimbingin-mustard text-bimbingin-dark text-xs font-extrabold rounded-lg hover:bg-yellow-500 shadow-sm">
                    Perpanjang (+30m)
                  </button>
                  <button onClick={handleFinishSession} className="px-3 py-1.5 bg-red-500 text-white text-xs font-extrabold rounded-lg hover:bg-red-600 shadow-sm flex items-center gap-1">
                    <Square size={12} /> Akhiri Sesi
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="flex-1 p-6 overflow-y-auto space-y-4 bg-slate-50/50">
            {messages.map((msg, index) => {
              const isMe = msg.sender_id !== currentSession.merchants.id;
              return (
                <div key={index} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                  <div className={`max-w-[75%] px-5 py-3.5 rounded-2xl text-sm font-medium shadow-sm ${isMe ? 'bg-bimbingin-dark text-white rounded-br-none' : 'bg-white text-slate-800 border border-slate-200 rounded-bl-none'}`}>
                    {msg.message}
                  </div>
                  <span className="text-[10px] text-slate-400 mt-1 font-semibold px-1">
                    {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              );
            })}
            <div ref={chatBottomRef} />
          </div>

          <form onSubmit={handleSendMessage} className="p-4 bg-white border-t border-slate-200 flex gap-3 items-center">
            <input 
              type="text" 
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              disabled={currentSession.session_status === 'FINISHED'}
              placeholder={currentSession.session_status === 'FINISHED' ? "Sesi bimbingan telah berakhir." : "Ketik pesan bimbingan..."}
              className="flex-1 px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:ring-2 focus:ring-bimbingin-teal disabled:opacity-50"
            />
            <button type="submit" disabled={currentSession.session_status === 'FINISHED'} className="p-3.5 bg-bimbingin-dark text-white rounded-2xl hover:bg-bimbingin-teal transition shadow-md disabled:opacity-50">
              <Send size={18} />
            </button>
          </form>
        </div>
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
      const { data } = await supabase.from('transactions').select('*, merchants(profiles(full_name))').eq('student_id', user.id).order('created_at', { ascending: false });
      setHistory(data || []);
      setIsLoading(false);
    };
    fetchHistory();
  }, []);

  return (
    <div className="p-6 md:p-8 w-full max-w-5xl mx-auto font-sans">
      <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 mb-8 tracking-tight">Riwayat Pemesanan</h2>
      {isLoading ? (
        <div className="text-center py-10 text-sm font-bold text-bimbingin-teal animate-pulse">Menyinkronkan data transaksi...</div>
      ) : history.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 bg-white border border-slate-200 rounded-3xl shadow-sm">
          <Clock size={40} className="mb-4 text-slate-300" />
          <p className="text-sm md:text-base font-bold text-slate-500">Belum ada riwayat transaksi</p>
        </div>
      ) : (
        <div className="space-y-4 max-w-3xl">
          {history.map(item => (
            <div key={item.id} className="p-6 bg-white border border-slate-200 rounded-3xl shadow-sm flex flex-col gap-3">
              <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">{new Date(item.created_at).toLocaleDateString('id-ID')}</span>
                <span className={`text-[10px] font-extrabold px-3 py-1.5 rounded-full uppercase ${item.session_status === 'FINISHED' ? 'bg-slate-100 text-slate-600' : 'bg-blue-50 text-blue-600'}`}>
                  {item.session_status || 'AKTIF'}
                </span>
              </div>
              <h4 className="font-extrabold text-lg text-slate-900">Sesi Bimbingan Akademik</h4>
              <p className="text-sm font-bold text-bimbingin-teal">Mentor: {item.merchants?.profiles?.full_name}</p>
              <p className="text-base font-extrabold text-slate-900">Rp {parseInt(item.amount).toLocaleString('id-ID')}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ==========================================
// 5. DASHBOARD PROFILE
// ==========================================
export const DashProfile = () => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [merchantData, setMerchantData] = useState(null); 
  const [view, setView] = useState('menu');
  const [editForm, setEditForm] = useState({});
  const [mentorForm, setMentorForm] = useState({ specialization: '', bio: '', hourly_rate: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);
  const [files, setFiles] = useState({ ktp: null, cert: null });
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const fetchData = async () => {
      try {
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (authError || !user) {
           if(isMounted) setIsLoading(false);
           return;
        }

        const { data: pData, error: pError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .maybeSingle();

        if (pError) throw pError;
        
        if (isMounted) {
          setProfile(pData);
          setEditForm(pData);
        }

        const { data: mData } = await supabase.from('merchants').select('*').eq('id', user.id).maybeSingle();
        if (isMounted) setMerchantData(mData);

      } catch (err) {
        if (isMounted) setFetchError("Gagal mengambil profil.");
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };
    fetchData();
    return () => { isMounted = false; };
  }, []);

  const handleUploadPhoto = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsUploadingPhoto(true);
    const fileExt = file.name.split('.').pop();
    const fileName = `${profile.id}_${Math.random()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage.from('avatars').upload(fileName, file);
    if (uploadError) {
      alert("Gagal unggah foto: " + uploadError.message);
    } else {
      const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(fileName);
      await supabase.from('profiles').update({ avatar_url: publicUrl }).eq('id', profile.id);
      setProfile({ ...profile, avatar_url: publicUrl });
      alert("Foto profil diperbarui!");
    }
    setIsUploadingPhoto(false);
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    const { error } = await supabase.from('profiles').update({
      full_name: editForm.full_name,
      university: editForm.university,
      fakultas: editForm.fakultas,
      prodi: editForm.prodi
    }).eq('id', profile.id);

    if (error) alert("Gagal update: " + error.message);
    else {
      setProfile(editForm);
      setView('menu');
      alert("Profil berhasil diperbarui!");
    }
    setIsSubmitting(false);
  };

  const handleRegisterMentor = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      const { error } = await supabase.from('merchants').insert([{
        id: user.id,
        specialization: mentorForm.specialization,
        bio: mentorForm.bio,
        hourly_rate: parseInt(mentorForm.hourly_rate),
        is_verified: false,
        is_open: false
      }]);

      if (error) throw error;
      alert("Pengajuan mentor berhasil dikirim! Mohon tunggu verifikasi admin.");
      setView('menu');
      window.location.reload();
    } catch (err) {
      alert("Gagal daftar: " + err.message);
    }
    setIsSubmitting(false);
  };

  const handleToggleLapak = async () => {
    const newState = !merchantData.is_open;
    const { error } = await supabase.from('merchants').update({ is_open: newState }).eq('id', merchantData.id);
    if (!error) setMerchantData({ ...merchantData, is_open: newState });
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  if (isLoading) return <div className="p-10 text-center font-bold text-bimbingin-teal animate-pulse">Memuat Profil...</div>;
  if (fetchError) return <div className="p-10 text-center font-bold text-red-500">{fetchError}</div>;

  if (view === 'edit_profile') return (
    <div className="p-6 md:p-8 w-full max-w-3xl mx-auto font-sans">
      <button onClick={() => setView('menu')} className="flex items-center gap-2 text-sm font-extrabold text-slate-500 mb-6"><ArrowLeft size={18} /> Kembali</button>
      <h2 className="text-2xl font-extrabold text-slate-900 mb-6">Ubah Data Pribadi</h2>
      
      <div className="flex items-center gap-5 mb-8 p-6 bg-white border border-slate-200 rounded-2xl shadow-sm">
        <div className="w-20 h-20 bg-bimbingin-dark text-bimbingin-mustard rounded-full flex items-center justify-center text-2xl uppercase font-extrabold relative overflow-hidden shrink-0">
          {profile?.avatar_url ? <img src={profile.avatar_url} className="w-full h-full object-cover" /> : profile?.full_name?.charAt(0)}
          <label className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 hover:opacity-100 transition cursor-pointer">
            <Camera size={20} className="text-white" />
            <input type="file" accept="image/*" className="hidden" onChange={handleUploadPhoto} disabled={isUploadingPhoto} />
          </label>
        </div>
        <div>
          <h4 className="font-extrabold text-slate-900">{profile?.full_name}</h4>
          <p className="text-xs text-slate-500 mb-3">Ukuran maksimal 2MB (JPG, PNG)</p>
          <label className="px-4 py-2 bg-bimbingin-teal text-white rounded-lg text-xs font-bold cursor-pointer hover:bg-bimbingin-dark transition">
            Ganti Foto
            <input type="file" accept="image/*" className="hidden" onChange={handleUploadPhoto} disabled={isUploadingPhoto} />
          </label>
        </div>
      </div>

      <form onSubmit={handleUpdateProfile} className="space-y-4">
        <div><label className="text-[10px] font-extrabold uppercase text-slate-400 block mb-1">Nama Lengkap</label><input type="text" required value={editForm?.full_name || ''} onChange={e => setEditForm({...editForm, full_name: e.target.value})} className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-bimbingin-teal" /></div>
        <div><label className="text-[10px] font-extrabold uppercase text-slate-400 block mb-1">Universitas</label><input type="text" required value={editForm?.university || ''} onChange={e => setEditForm({...editForm, university: e.target.value})} className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-bimbingin-teal" /></div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="text-[10px] font-extrabold uppercase text-slate-400 block mb-1">Fakultas</label><input type="text" required value={editForm?.fakultas || ''} onChange={e => setEditForm({...editForm, fakultas: e.target.value})} className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-bimbingin-teal" /></div>
          <div><label className="text-[10px] font-extrabold uppercase text-slate-400 block mb-1">Prodi</label><input type="text" required value={editForm?.prodi || ''} onChange={e => setEditForm({...editForm, prodi: e.target.value})} className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-bimbingin-teal" /></div>
        </div>
        <button type="submit" disabled={isSubmitting} className="w-full py-4 mt-4 bg-bimbingin-dark text-white font-extrabold rounded-xl hover:bg-bimbingin-teal transition shadow-lg">Simpan Perubahan</button>
      </form>
    </div>
  );

  if (view === 'register_mentor') return (
    <div className="p-6 md:p-8 w-full max-w-3xl mx-auto font-sans">
      <button onClick={() => setView('menu')} className="flex items-center gap-2 text-sm font-extrabold text-slate-500 mb-6"><ArrowLeft size={16} /> Kembali</button>
      <h2 className="text-2xl font-extrabold text-slate-900 mb-2">Registrasi Mentor</h2>
      <p className="text-sm text-slate-500 mb-8">Lengkapi data berikut untuk bergabung sebagai mentor.</p>
      <form onSubmit={handleRegisterMentor} className="space-y-4">
        <div><label className="text-[10px] font-extrabold uppercase text-slate-400 block mb-1">Spesialisasi</label><input type="text" required value={mentorForm.specialization} onChange={e => setMentorForm({...mentorForm, specialization: e.target.value})} className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-bimbingin-teal" /></div>
        <div><label className="text-[10px] font-extrabold uppercase text-slate-400 block mb-1">Bio</label><textarea required rows="3" value={mentorForm.bio} onChange={e => setMentorForm({...mentorForm, bio: e.target.value})} className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-bimbingin-teal" /></div>
        <div><label className="text-[10px] font-extrabold uppercase text-slate-400 block mb-1">Tarif / Jam (Rp)</label><input type="number" required value={mentorForm.hourly_rate} onChange={e => setMentorForm({...mentorForm, hourly_rate: e.target.value})} className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-bimbingin-teal" /></div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
            <label className="text-[10px] font-extrabold uppercase text-slate-400 block mb-1">Upload KTP</label>
            <input type="file" required accept=".pdf,.jpg,.png" onChange={e => setFiles({...files, ktp: e.target.files[0]})} className="w-full text-xs" />
          </div>
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
            <label className="text-[10px] font-extrabold uppercase text-slate-400 block mb-1">Upload Transkrip</label>
            <input type="file" required accept=".pdf,.jpg,.png" onChange={e => setFiles({...files, cert: e.target.files[0]})} className="w-full text-xs" />
          </div>
        </div>
        <button type="submit" disabled={isSubmitting} className="w-full py-4 mt-4 bg-bimbingin-dark text-white font-extrabold rounded-xl hover:bg-bimbingin-teal transition shadow-lg">Kirim Pengajuan</button>
      </form>
    </div>
  );

  return (
    <div className="p-6 md:p-12 w-full max-w-5xl mx-auto flex flex-col lg:flex-row gap-8 font-sans">
      <div className="flex flex-col items-center lg:w-1/3">
        <div className="w-32 h-32 bg-bimbingin-dark text-bimbingin-mustard font-extrabold text-5xl flex items-center justify-center rounded-full mb-4 shadow-xl border-4 border-white uppercase overflow-hidden">
          {profile?.avatar_url ? <img src={profile.avatar_url} className="w-full h-full object-cover" /> : profile?.full_name?.charAt(0)}
        </div>
        <h2 className="text-2xl font-extrabold text-slate-900 text-center">{profile?.full_name}</h2>
        <p className="text-xs font-bold text-bimbingin-teal mt-1 uppercase">{profile?.university}</p>
      </div>

      <div className="flex-1 space-y-4">
        <button onClick={() => setView('edit_profile')} className="flex items-center gap-4 w-full p-6 bg-white rounded-2xl font-extrabold text-slate-700 hover:shadow-md transition border border-slate-100">
          <User size={20} className="text-bimbingin-dark" /> Data Akademik & Pribadi
        </button>

        {merchantData ? (
          <div className="p-6 bg-bimbingin-dark rounded-2xl text-white shadow-xl flex justify-between items-center">
            <div>
              <h4 className="font-extrabold text-lg flex items-center gap-2"><CheckCircle size={20} className="text-bimbingin-mustard"/> Mode Lapak Mentor</h4>
              <p className="text-xs text-slate-300 mt-1">{merchantData.is_open ? "Lapak Anda sedang terbuka." : "Lapak Anda ditutup."}</p>
            </div>
            <button onClick={handleToggleLapak} className={`px-5 py-2.5 rounded-full text-xs font-extrabold uppercase ${merchantData.is_open ? 'bg-red-500' : 'bg-green-500'}`}>
              {merchantData.is_open ? "Tutup Lapak" : "Buka Lapak"}
            </button>
          </div>
        ) : profile?.is_admin ? (
          <div className="p-6 bg-yellow-50 rounded-2xl text-yellow-800 font-extrabold text-sm border border-yellow-200">
            Anda adalah Admin. Silakan akses Dashboard Admin untuk manajemen sistem.
          </div>
        ) : (
          <button onClick={() => setView('register_mentor')} className="flex items-center gap-4 w-full p-6 bg-bimbingin-teal/10 rounded-2xl font-extrabold text-bimbingin-teal hover:bg-bimbingin-teal/20 transition border border-bimbingin-teal/20">
            <BookOpen size={20} /> Daftar Menjadi Mentor
          </button>
        )}

        <button onClick={handleLogout} className="flex items-center gap-4 w-full p-6 bg-red-50 text-red-600 rounded-2xl font-extrabold hover:bg-red-100 transition border border-red-100">
          <LogOut size={20} /> Keluar Aplikasi
        </button>
      </div>
    </div>
  );
};