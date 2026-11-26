import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import { formatRupiah } from "../lib/format";
import {
  Users, Search, PowerOff, BarChart3, FileText, Check, X,
  Menu, Clock, MessageCircle, Home, LogOut, Eye, Wallet
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import Avatar from "../components/ui/Avatar";
import Modal from "../components/ui/Modal";
import { AdminSkeleton } from "../components/ui/Skeleton";
import { useToast } from "../lib/toastContext";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [tab, setTab] = useState("verified"); // 'verified' | 'pending' | 'payouts'
  const [pendingMentors, setPendingMentors] = useState([]);
  const [verifiedMentors, setVerifiedMentors] = useState([]);
  const [mentorTransactions, setMentorTransactions] = useState([]);
  const [payoutRequests, setPayoutRequests] = useState([]);
  const [verifiedSearch, setVerifiedSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminProfile, setAdminProfile] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Active modals
  const [activeModal, setActiveModal] = useState(null); // 'revenue' | 'activity' | 'biodata' | 'pendingDetail' | 'confirmVerify' | 'verifySuccess'
  const [targetMentor, setTargetMentor] = useState(null);

  const fetchMentors = async () => {
    const [
      { data: pendingData, error: pendingError },
      { data: verifiedData, error: verifiedError },
      { data: trxData },
      { data: payoutData },
    ] = await Promise.all([
      supabase
        .from("merchants")
        .select("*, profiles (full_name, university, major, phone, email, avatar_url)")
        .eq("is_verified", false),
      supabase
        .from("merchants")
        .select("*, profiles (full_name, university, major, phone, email, avatar_url)")
        .eq("is_verified", true)
        .order("created_at", { ascending: false }),
      supabase.from("transactions").select("id, merchant_id, amount, session_status, created_at"),
      supabase
        .from("mentor_payouts")
        .select("*, merchants(full_name_with_title, profiles(full_name, email))")
        .order("created_at", { ascending: false }),
    ]);

    if (pendingError) console.error("Error fetching pending mentors:", pendingError);
    else setPendingMentors(pendingData || []);

    if (verifiedError) console.error("Error fetching verified mentors:", verifiedError);
    else setVerifiedMentors(verifiedData || []);

    setMentorTransactions(trxData || []);
    setPayoutRequests(payoutData || []);
  };

  const handlePayoutDecision = async (payoutId, status) => {
    const label = status === "APPROVED" ? "menyetujui" : "menolak";
    if (!window.confirm(`Yakin ingin ${label} permintaan pencairan dana ini?`)) return;
    const { error } = await supabase
      .from("mentor_payouts")
      .update({ status, processed_at: new Date().toISOString() })
      .eq("id", payoutId);
    if (error) return showToast("Gagal memproses pencairan: " + error.message);
    showToast(status === "APPROVED" ? "Pencairan dana disetujui!" : "Permintaan pencairan ditolak.");
    fetchMentors();
  };

  useEffect(() => {
    let isMounted = true;

    const checkAdminAndFetchData = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate("/login");
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name, avatar_url, is_admin")
        .eq("id", session.user.id)
        .maybeSingle();

      if (!profile?.is_admin) {
        showToast("Akses ditolak. Anda bukan Admin.");
        navigate("/app/home");
        return;
      }

      if (isMounted) {
        setIsAdmin(true);
        setAdminProfile(profile);
      }
      await fetchMentors();
      if (isMounted) setIsLoading(false);
    };

    checkAdminAndFetchData();
    return () => {
      isMounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigate]);

  const executeApprove = async (merchantId) => {
    const { error } = await supabase.from("merchants").update({ is_verified: true, is_open: true }).eq("id", merchantId);
    if (error) return showToast("Gagal menyetujui mentor: " + error.message);
    await fetchMentors();
    setActiveModal("verifySuccess");
    setTimeout(() => {
      setActiveModal(null);
      setTargetMentor(null);
    }, 1600);
  };

  const handleReject = async (merchantId) => {
    if (!window.confirm("Tolak pengajuan mentor ini? Data merchant akan dihapus.")) return;
    const { error } = await supabase.from("merchants").delete().eq("id", merchantId);
    if (error) return showToast("Gagal menolak mentor: " + error.message);
    setPendingMentors((prev) => prev.filter((m) => m.id !== merchantId));
    setActiveModal(null);
    setTargetMentor(null);
    showToast("Pengajuan mentor ditolak.");
  };

  const handleRevoke = async (merchantId) => {
    if (!window.confirm("Cabut verifikasi mentor ini? Lapak mentor akan otomatis ditutup dan tidak tampil di pencarian.")) return;
    const { error } = await supabase.from("merchants").update({ is_verified: false, is_open: false }).eq("id", merchantId);
    if (error) return showToast("Gagal mencabut verifikasi: " + error.message);
    showToast("Verifikasi mentor dicabut.");
    fetchMentors();
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  const getMentorStats = (merchantId) => {
    const trxs = mentorTransactions.filter((t) => t.merchant_id === merchantId);
    const total = trxs.reduce((acc, t) => acc + (Number(t.amount) || 0), 0);
    const tax = Math.round(total * 0.1);
    const net = Math.max(0, total - tax);
    const countsByDay = [0, 0, 0, 0, 0, 0, 0]; // Sen..Min
    trxs.forEach((t) => {
      const d = new Date(t.created_at).getDay(); // 0=Sun..6=Sat
      const idx = d === 0 ? 6 : d - 1;
      countsByDay[idx] += 1;
    });
    const maxDay = Math.max(1, ...countsByDay);
    return { total, tax, net, sessionCount: trxs.length, countsByDay, maxDay, recentTrxs: trxs.slice(0, 3) };
  };

  const filteredVerified = verifiedMentors.filter((m) => {
    if (!verifiedSearch.trim()) return true;
    const q = verifiedSearch.toLowerCase();
    return (
      m.full_name_with_title?.toLowerCase().includes(q) ||
      m.profiles?.full_name?.toLowerCase().includes(q) ||
      m.specialization?.toLowerCase().includes(q) ||
      m.profiles?.university?.toLowerCase().includes(q)
    );
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-bimbingin-beige pt-20">
        <AdminSkeleton />
      </div>
    );
  }
  if (!isAdmin) return null;

  const targetName = targetMentor?.full_name_with_title || targetMentor?.profiles?.full_name || "Mentor";
  const targetStats = targetMentor ? getMentorStats(targetMentor.id) : null;

  return (
    <div className="app-shell">
      {/* ==================== TOP HEADER ADMIN ==================== */}
      <header className="top-header">
        <div className="top-header__inner">
          <div className="top-header__left">
            <button type="button" onClick={() => setDrawerOpen(true)} className="icon-btn" aria-label="Buka menu">
              <Menu size={26} />
            </button>
          </div>

          <div className="top-header__center">
            <h1 className="admin-brand-title">Panel Admin bimbingin.co</h1>
          </div>

          <div className="top-header__user">
            <div className="user-meta hidden sm:flex">
              <span className="user-meta__name">{adminProfile?.full_name || "ADMIN"}</span>
              <span className="user-meta__sub">Admin | bimbingin.co</span>
            </div>
            <Avatar
              url={adminProfile?.avatar_url}
              name={adminProfile?.full_name || "A"}
              size="sm"
              className="!bg-bimbingin-espresso !text-bimbingin-mustard"
            />
          </div>
        </div>
      </header>

      {/* ==================== SIDE DRAWER ==================== */}
      {drawerOpen && <div className="drawer-backdrop" onClick={() => setDrawerOpen(false)} />}
      <aside className={`side-drawer ${drawerOpen ? "open" : ""}`} aria-hidden={!drawerOpen}>
        <div className="side-drawer__head">
          <div className="brand-lockup">
            <img
              src="/images/logo.png"
              alt="bimbingin.co"
              className="w-10 h-10 object-contain rounded-xl bg-bimbingin-beige p-1 shrink-0"
            />
            <div>
              <strong className="brand-title">bimbingin.co</strong>
              <small className="brand-tagline">Panel Administrator</small>
            </div>
          </div>
          <button type="button" onClick={() => setDrawerOpen(false)} className="icon-btn icon-btn--light" aria-label="Tutup">
            <X size={22} />
          </button>
        </div>

        <div className="side-drawer__body">
          <div className="drawer-section">
            <p className="drawer-label">Navigasi Admin</p>
            <button type="button" onClick={() => { setDrawerOpen(false); navigate("/admin"); }} className="drawer-link active">
              <Users size={18} /> Kelola Mentor
            </button>
            <button type="button" onClick={() => navigate("/app/home")} className="drawer-link">
              <Home size={18} /> Beranda Pengguna
            </button>
            <button type="button" onClick={() => navigate("/app/chat")} className="drawer-link">
              <MessageCircle size={18} /> Ruang Chat Sesi
            </button>
            <button type="button" onClick={() => navigate("/app/history")} className="drawer-link">
              <Clock size={18} /> Aktivitas Sesi
            </button>
          </div>
        </div>

        <div className="side-drawer__foot">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full py-2.5 px-4 rounded-xl bg-[#E02424] text-white text-sm font-bold flex items-center justify-center gap-2"
          >
            <LogOut size={16} /> Keluar Akun
          </button>
        </div>
      </aside>

      {/* ==================== MAIN ADMIN CONTENT ==================== */}
      <main className="view--app">
        <div className="admin-tabs-row animate-fade-in-up">
          <button
            type="button"
            onClick={() => setTab("verified")}
            className={`admin-pill-tab ${tab === "verified" ? "active" : ""}`}
          >
            <span className="flex items-center gap-2">
              <Users size={18} /> Mentor Terverifikasi
            </span>
            <span className="admin-count-badge">{verifiedMentors.length}</span>
          </button>

          <button
            type="button"
            onClick={() => setTab("pending")}
            className={`admin-pill-tab ${tab === "pending" ? "active" : ""}`}
          >
            <span className="flex items-center gap-2">
              <Clock size={18} /> Menunggu Verifikasi
            </span>
            <span className="admin-count-badge">{pendingMentors.length}</span>
          </button>

          <button
            type="button"
            onClick={() => setTab("payouts")}
            className={`admin-pill-tab ${tab === "payouts" ? "active" : ""}`}
          >
            <span className="flex items-center gap-2">
              <Wallet size={18} /> Pencairan Dana
            </span>
            <span className="admin-count-badge">
              {payoutRequests.filter((p) => p.status === "PENDING").length}
            </span>
          </button>

          {tab === "verified" && (
            <div className="relative ml-auto w-full sm:w-72">
              <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-bimbingin-dark/60" />
              <input
                type="text"
                value={verifiedSearch}
                onChange={(e) => setVerifiedSearch(e.target.value)}
                placeholder="Cari nama, kampus, topik..."
                className="w-full h-10 pl-10 pr-4 bg-bimbingin-input border-[1.5px] border-bimbingin-dark/30 focus:border-bimbingin-dark rounded-full text-sm outline-none text-bimbingin-dark font-medium transition-colors"
              />
            </div>
          )}
        </div>

        {/* TAB: VERIFIED */}
        {tab === "verified" && (
          filteredVerified.length === 0 ? (
            <div className="bg-bimbingin-card border-[1.5px] border-bimbingin-dark/20 rounded-[18px] p-12 text-center shadow-sm">
              <p className="font-semibold text-bimbingin-muted">
                {verifiedMentors.length === 0 ? "Belum ada mentor yang terverifikasi." : "Tidak ada mentor yang cocok dengan pencarian."}
              </p>
            </div>
          ) : (
            <div className="mentor-grid animate-fade-in-up">
              {filteredVerified.map((m) => {
                const name = m.full_name_with_title || m.profiles?.full_name || "Mentor";
                return (
                  <article key={m.id} className="mentor-card">
                    <div className="mentor-card__main">
                      <Avatar url={m.profiles?.avatar_url} name={name} size="md" className="mentor-avatar-md" />
                      <div className="mentor-card__details">
                        <h3 className="mentor-card__name truncate">{name}</h3>
                        <p className="mentor-card__major truncate">{m.specialization}</p>
                        <span className="media-badge">{m.is_open ? "Lapak Buka" : "Lapak Tutup"}</span>
                      </div>
                    </div>

                    <div className="admin-card-actions">
                      <button
                        type="button"
                        onClick={() => { setTargetMentor(m); setActiveModal("revenue"); }}
                        className="admin-icon-pill"
                        title="Pendapatan Mentor"
                      >
                        Rp
                      </button>
                      <button
                        type="button"
                        onClick={() => { setTargetMentor(m); setActiveModal("activity"); }}
                        className="admin-icon-pill"
                        title="Aktivitas Mentor"
                      >
                        <BarChart3 size={17} />
                      </button>
                      <button
                        type="button"
                        onClick={() => { setTargetMentor(m); setActiveModal("biodata"); }}
                        className="admin-icon-pill"
                        title="Biodata Mentor"
                      >
                        <FileText size={17} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRevoke(m.id)}
                        className="admin-icon-pill !text-[#E02424] !border-[#E02424]/40 hover:!bg-[#E02424] hover:!text-white"
                        title="Cabut Verifikasi"
                      >
                        <PowerOff size={16} />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )
        )}

        {/* TAB: PENDING */}
        {tab === "pending" && (
          pendingMentors.length === 0 ? (
            <div className="bg-bimbingin-card border-[1.5px] border-bimbingin-dark/20 rounded-[18px] p-12 text-center shadow-sm">
              <p className="font-bold text-bimbingin-muted">Semua pendaftaran mentor telah diverifikasi!</p>
            </div>
          ) : (
            <div className="mentor-grid animate-fade-in-up">
              {pendingMentors.map((m) => {
                const name = m.full_name_with_title || m.profiles?.full_name || "Calon Mentor";
                return (
                  <article key={m.id} className="mentor-card">
                    <div className="mentor-card__main">
                      <Avatar url={m.profiles?.avatar_url} name={name} size="md" className="mentor-avatar-md" />
                      <div className="mentor-card__details">
                        <h3 className="mentor-card__name truncate">{name}</h3>
                        <p className="mentor-card__major truncate">{m.specialization}</p>
                        <p className="text-xs font-semibold text-bimbingin-dark">
                          {formatRupiah(m.hourly_rate)} / jam
                        </p>
                      </div>
                    </div>

                    <div className="admin-card-actions">
                      <button
                        type="button"
                        onClick={() => { setTargetMentor(m); setActiveModal("pendingDetail"); }}
                        className="admin-detail-pill"
                      >
                        Detail
                      </button>
                      <button
                        type="button"
                        onClick={() => { setTargetMentor(m); setActiveModal("confirmVerify"); }}
                        className="admin-icon-pill"
                        title="Verifikasi Mentor"
                      >
                        <Check size={18} />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )
        )}

        {/* TAB: PAYOUTS */}
        {tab === "payouts" && (
          payoutRequests.length === 0 ? (
            <div className="bg-bimbingin-card border-[1.5px] border-bimbingin-dark/20 rounded-[18px] p-12 text-center shadow-sm">
              <p className="font-semibold text-bimbingin-muted">Belum ada permintaan pencairan dana dari mentor.</p>
            </div>
          ) : (
            <div className="history-stack animate-fade-in-up">
              {payoutRequests.map((p) => {
                const mentorName = p.merchants?.full_name_with_title || p.merchants?.profiles?.full_name || "Mentor";
                return (
                  <article key={p.id} className="history-card">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-display text-xl text-bimbingin-dark">{mentorName}</h3>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                            p.status === "APPROVED"
                              ? "bg-bimbingin-dark text-bimbingin-beige"
                              : p.status === "REJECTED"
                                ? "bg-red-100 text-[#E02424]"
                                : "bg-bimbingin-mustard/25 text-bimbingin-espresso"
                          }`}
                        >
                          {p.status}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-bimbingin-dark">
                        {formatRupiah(p.amount)} • {p.bank_name} ({p.account_number} a.n. {p.account_name})
                      </p>
                      <p className="text-xs text-bimbingin-muted">
                        Diajukan: {new Date(p.created_at).toLocaleString("id-ID")}
                      </p>
                    </div>

                    {p.status === "PENDING" && (
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handlePayoutDecision(p.id, "REJECTED")}
                          className="admin-icon-pill !text-[#E02424] !border-[#E02424]/40 hover:!bg-[#E02424] hover:!text-white"
                          title="Tolak Pencairan"
                        >
                          <X size={17} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handlePayoutDecision(p.id, "APPROVED")}
                          className="admin-detail-pill !bg-bimbingin-dark !text-bimbingin-mustard hover:!bg-bimbingin-teal"
                        >
                          <Check size={16} className="mr-1" /> Setujui
                        </button>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )
        )}
      </main>

      {/* ==================== ADMIN BOTTOM NAV ==================== */}
      <nav className="bottom-nav" aria-label="Navigasi Admin">
        <div className="bottom-nav__track bottom-nav__track--admin">
          <button type="button" onClick={() => navigate("/app/history")} className="nav-item">
            <Clock size={24} />
            <span>Aktivitas</span>
          </button>

          <button type="button" onClick={() => navigate("/app/chat")} className="nav-item nav-item--center">
            <span className="center-fab">
              <MessageCircle size={28} />
            </span>
          </button>

          <button type="button" onClick={() => navigate("/admin")} className="nav-item active">
            <Users size={24} />
            <span>Mentor</span>
          </button>
        </div>
      </nav>

      {/* ==================== ADMIN MODALS (DARI DEMO) ==================== */}
      {activeModal === "revenue" && targetMentor && targetStats && (
        <Modal onClose={() => setActiveModal(null)} maxWidth="max-w-md">
          <h3 className="font-display text-2xl text-center text-bimbingin-dark mb-1">MENTOR REVENUE</h3>
          <p className="text-center text-sm text-bimbingin-muted mb-5">
            {targetName} — {targetMentor.specialization}
          </p>

          <div className="relative w-52 h-52 mx-auto mb-6 flex items-center justify-center">
            <svg viewBox="0 0 220 220" width="208" height="208">
              <circle cx="110" cy="110" r="80" fill="none" stroke="#FF7F00" strokeWidth="28" strokeDasharray="340 503" strokeDashoffset="0" transform="rotate(-90 110 110)" />
              <circle cx="110" cy="110" r="80" fill="none" stroke="#123F36" strokeWidth="28" strokeDasharray="113 503" strokeDashoffset="-340" transform="rotate(-90 110 110)" />
              <circle cx="110" cy="110" r="80" fill="none" stroke="#AE935C" strokeWidth="28" strokeDasharray="50 503" strokeDashoffset="-453" transform="rotate(-90 110 110)" />
            </svg>
            <div className="absolute text-center flex flex-col">
              <small className="text-xs text-bimbingin-muted">Total</small>
              <strong className="font-display text-lg text-bimbingin-dark">{formatRupiah(targetStats.total)}</strong>
            </div>
          </div>

          <ul className="flex flex-col gap-2">
            <li className="flex items-center gap-3 p-3 bg-bimbingin-input rounded-xl text-sm">
              <span className="w-4 h-4 rounded-full bg-[#FF7F00] shrink-0" />
              <span>Pendapatan Bersih Mentor</span>
              <strong className="ml-auto font-display text-base">{formatRupiah(targetStats.net)}</strong>
            </li>
            <li className="flex items-center gap-3 p-3 bg-bimbingin-input rounded-xl text-sm">
              <span className="w-4 h-4 rounded-full bg-[#AE935C] shrink-0" />
              <span>Biaya Layanan Platform (10%)</span>
              <strong className="ml-auto font-display text-base">{formatRupiah(targetStats.tax)}</strong>
            </li>
          </ul>
        </Modal>
      )}

      {activeModal === "activity" && targetMentor && targetStats && (
        <Modal onClose={() => setActiveModal(null)} maxWidth="max-w-md">
          <h3 className="font-display text-2xl text-center text-bimbingin-dark mb-1">MENTOR ACTIVITY</h3>
          <p className="text-center text-sm text-bimbingin-muted mb-5">
            {targetName} — {targetMentor.specialization}
          </p>

          <div className="grid grid-cols-3 gap-2 mb-5">
            <div className="bg-bimbingin-input rounded-xl p-3 text-center">
              <span className="block text-xs text-bimbingin-muted">Total Sesi</span>
              <strong className="font-display text-xl text-bimbingin-dark">{targetStats.sessionCount}</strong>
            </div>
            <div className="bg-bimbingin-input rounded-xl p-3 text-center">
              <span className="block text-xs text-bimbingin-muted">Rating</span>
              <strong className="font-display text-xl text-bimbingin-dark">{targetMentor.rating || "4.9"} ★</strong>
            </div>
            <div className="bg-bimbingin-input rounded-xl p-3 text-center">
              <span className="block text-xs text-bimbingin-muted">Status</span>
              <strong className="font-display text-xl text-bimbingin-dark">{targetMentor.is_open ? "Buka" : "Tutup"}</strong>
            </div>
          </div>

          <div className="h-36 p-3 bg-bimbingin-input rounded-xl grid grid-cols-7 gap-2 items-end mb-4">
            {["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"].map((d, idx) => {
              const pct = Math.max(12, Math.round((targetStats.countsByDay[idx] / targetStats.maxDay) * 100));
              return (
                <div key={d} className="h-full flex flex-col justify-end items-center gap-1">
                  <div className="w-full max-w-[24px] bg-bimbingin-dark rounded-t-md" style={{ height: `${pct}%` }} />
                  <span className="text-[11px] font-bold">{d}</span>
                </div>
              );
            })}
          </div>
        </Modal>
      )}

      {(activeModal === "biodata" || activeModal === "pendingDetail") && targetMentor && (
        <Modal onClose={() => setActiveModal(null)} maxWidth="max-w-md">
          <h3 className="font-display text-2xl text-center text-bimbingin-dark mb-4">BIODATA MENTOR</h3>

          <div className="flex items-center gap-4 mb-5">
            <Avatar url={targetMentor.profiles?.avatar_url} name={targetName} size="lg" />
            <div>
              <h4 className="font-display text-xl text-bimbingin-dark">{targetName}</h4>
              <p className="text-sm text-bimbingin-muted">{targetMentor.specialization}</p>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <div className="biodata-row">
              <span>Asal Kampus</span>
              <strong>{targetMentor.profiles?.university || "-"}</strong>
            </div>
            <div className="biodata-row">
              <span>Email / No HP</span>
              <strong>{targetMentor.profiles?.email || "-"} | {targetMentor.profiles?.phone || "-"}</strong>
            </div>
            <div className="biodata-row">
              <span>Tarif / Jam</span>
              <strong>{formatRupiah(targetMentor.hourly_rate)}</strong>
            </div>
            <div className="biodata-row">
              <span>Bio</span>
              <strong>{targetMentor.bio || "-"}</strong>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mt-4">
            {targetMentor.ktp_url && (
              <a
                href={targetMentor.ktp_url}
                target="_blank"
                rel="noreferrer"
                className="flex-1 flex items-center justify-center gap-2 text-xs font-bold bg-bimbingin-dark/10 text-bimbingin-dark px-4 py-2.5 rounded-xl hover:bg-bimbingin-dark/20"
              >
                <Eye size={15} /> Lihat KTP
              </a>
            )}
            {targetMentor.certificate_url && (
              <a
                href={targetMentor.certificate_url}
                target="_blank"
                rel="noreferrer"
                className="flex-1 flex items-center justify-center gap-2 text-xs font-bold bg-bimbingin-mustard/25 text-bimbingin-espresso px-4 py-2.5 rounded-xl hover:bg-bimbingin-mustard/40"
              >
                <Eye size={15} /> Lihat Sertifikat
              </a>
            )}
          </div>

          {activeModal === "pendingDetail" && (
            <div className="grid grid-cols-2 gap-3 mt-5">
              <button
                type="button"
                onClick={() => handleReject(targetMentor.id)}
                className="h-12 rounded-2xl bg-[#E02424] text-white flex items-center justify-center border-2 border-bimbingin-dark"
                aria-label="Tolak Mentor"
              >
                <X size={24} />
              </button>
              <button
                type="button"
                onClick={() => setActiveModal("confirmVerify")}
                className="h-12 rounded-2xl bg-bimbingin-beige text-bimbingin-dark flex items-center justify-center border-2 border-bimbingin-dark hover:bg-bimbingin-mustard"
                aria-label="Setujui Mentor"
              >
                <Check size={24} />
              </button>
            </div>
          )}
        </Modal>
      )}

      {activeModal === "confirmVerify" && targetMentor && (
        <Modal onClose={() => setActiveModal(null)} maxWidth="max-w-lg">
          <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
            <Avatar url={targetMentor.profiles?.avatar_url} name={targetName} size="xl" />
            <div>
              <h4 className="font-display text-2xl text-bimbingin-dark">{targetName}</h4>
              <p className="text-sm font-semibold text-bimbingin-dark mb-1">{targetMentor.specialization}</p>
              <p className="text-sm text-bimbingin-muted">
                Anda yakin ingin menyetujui <strong>{targetName}</strong> sebagai mentor?
              </p>
            </div>
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <button
              type="button"
              onClick={() => setActiveModal(null)}
              className="w-24 h-10 rounded-full bg-[#E02424] text-white font-bold border-2 border-bimbingin-dark flex items-center justify-center"
              aria-label="Batal"
            >
              <X size={20} />
            </button>
            <button
              type="button"
              onClick={() => executeApprove(targetMentor.id)}
              className="w-24 h-10 rounded-full bg-bimbingin-beige text-bimbingin-dark font-bold border-2 border-bimbingin-dark hover:bg-bimbingin-mustard flex items-center justify-center"
              aria-label="Setujui"
            >
              <Check size={20} />
            </button>
          </div>
        </Modal>
      )}

      {activeModal === "verifySuccess" && (
        <Modal onClose={() => setActiveModal(null)} maxWidth="max-w-md">
          <div className="py-6 flex flex-col items-center gap-4 text-center">
            <div className="w-24 h-24 rounded-full bg-bimbingin-dark text-bimbingin-beige flex items-center justify-center">
              <Check size={52} />
            </div>
            <p className="font-display text-2xl text-bimbingin-dark">Verifikasi Berhasil!</p>
          </div>
        </Modal>
      )}
    </div>
  );
}
