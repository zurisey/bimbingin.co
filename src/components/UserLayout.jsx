import { useState, useEffect, useRef } from "react";
import { Outlet, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  Home, Search, MessageCircle, Clock, User, Menu, Bell, X,
  ChevronLeft, Video, Info, ShieldCheck, FlaskConical, LogOut, BookOpen
} from "lucide-react";
import { supabase } from "../lib/supabase";
import Avatar from "./ui/Avatar";
import Modal from "./ui/Modal";
import { useToast } from "../lib/toastContext";

export default function UserLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [drawerOpenPath, setDrawerOpenPath] = useState(null);
  const [notifOpenPath, setNotifOpenPath] = useState(null);
  const drawerOpen = drawerOpenPath === location.pathname;
  const notifOpen = notifOpenPath === location.pathname;
  const setDrawerOpen = (open) => setDrawerOpenPath(open ? location.pathname : null);
  const setNotifOpen = (updater) => {
    setNotifOpenPath((prev) => {
      const curr = prev === location.pathname;
      const next = typeof updater === "function" ? updater(curr) : updater;
      return next ? location.pathname : null;
    });
  };
  const [userProfile, setUserProfile] = useState(null);
  const [isMerchant, setIsMerchant] = useState(false);
  const [notifications, setNotifications] = useState([
    { id: "promo", text: "Promo Spesial! Gunakan kode PROMO20 untuk diskon 20% saat checkout mentor.", read: false },
  ]);

  // State header khusus Ruang Chat (diisi oleh DashChat lewat Outlet context)
  const [chatHeaderInfo, setChatHeaderInfo] = useState(null);
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [vcSeconds, setVcSeconds] = useState(0);
  const vcTimerRef = useRef(null);
  const notifRef = useRef(null);

  const isChatRoute = location.pathname.startsWith("/app/chat");

  useEffect(() => {
    const loadUserAndNotifs = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const [{ data: pData }, { data: mData }, { data: trxData }] = await Promise.all([
        supabase.from("profiles").select("id, full_name, major, university, avatar_url, is_admin").eq("id", user.id).maybeSingle(),
        supabase.from("merchants").select("id, is_verified").eq("id", user.id).maybeSingle(),
        supabase.from("transactions").select("id, session_status, schedule_date, schedule_time").or(`student_id.eq.${user.id},merchant_id.eq.${user.id}`).order("created_at", { ascending: false }).limit(5),
      ]);

      if (pData) setUserProfile(pData);
      if (mData?.is_verified) setIsMerchant(true);

      const readIds = JSON.parse(localStorage.getItem("bimbingin_read_notifs") || "[]");
      const dynamicNotifs = [
        { id: "promo", text: "Promo Spesial! Gunakan kode PROMO20 untuk diskon 20% saat checkout mentor.", read: readIds.includes("promo") },
      ];

      (trxData || []).forEach((t) => {
        const label =
          t.session_status === "ACTIVE" || t.session_status === "EXTENDED"
            ? `Sesi ${t.schedule_date} (${t.schedule_time}) sedang berlangsung.`
            : t.session_status === "WAITING"
              ? `Sesi ${t.schedule_date} (${t.schedule_time}) menunggu konfirmasi mulai.`
              : `Sesi ${t.schedule_date} (${t.schedule_time}) berstatus ${t.session_status}.`;
        dynamicNotifs.push({ id: t.id, text: label, read: readIds.includes(t.id) });
      });

      setNotifications(dynamicNotifs);
    };

    loadUserAndNotifs();
  }, [location.pathname]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (notifOpen && notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpenPath(null);
      }
    };
    document.addEventListener("click", handleOutside);
    return () => document.removeEventListener("click", handleOutside);
  }, [notifOpen]);

  useEffect(() => {
    if (showVideoModal) {
      vcTimerRef.current = setInterval(() => {
        setVcSeconds((s) => s + 1);
      }, 1000);
    } else {
      clearInterval(vcTimerRef.current);
    }
    return () => clearInterval(vcTimerRef.current);
  }, [showVideoModal]);

  const markAllRead = () => {
    const allIds = notifications.map((n) => n.id);
    localStorage.setItem("bimbingin_read_notifs", JSON.stringify(allIds));
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handleLogout = async () => {
    setDrawerOpen(false);
    await supabase.auth.signOut();
    showToast("Anda telah keluar dari akun.");
    navigate("/login", { replace: true });
  };

  const unreadCount = notifications.filter((n) => !n.read).length;
  const roleLabel = userProfile?.is_admin
    ? "Admin | bimbingin.co"
    : `${userProfile?.major || "Mahasiswa"} | ${isMerchant ? "Mentor" : "Mahasiswa"}`;

  const formatVcTime = (secs) => {
    const m = String(Math.floor(secs / 60)).padStart(2, "0");
    const s = String(secs % 60).padStart(2, "0");
    return `${m}:${s}`;
  };

  const navItems = [
    { path: "/app/home", icon: Home, label: "Beranda" },
    { path: "/app/search", icon: Search, label: "Cari" },
    { path: "/app/chat", icon: MessageCircle, label: "Chat", isCenter: true },
    { path: "/app/history", icon: Clock, label: "Histori" },
    { path: "/app/profile", icon: User, label: "Profil" },
  ];

  return (
    <div className="app-shell">
      {/* ==================== TOP HEADER (STANDARD vs CHAT) ==================== */}
      {isChatRoute && chatHeaderInfo ? (
        <header className="top-header top-header--chat">
          <div className="top-header__inner">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <button
                type="button"
                onClick={() => navigate("/app/home")}
                className="icon-btn shrink-0"
                aria-label="Kembali"
                title="Kembali ke Beranda"
              >
                <ChevronLeft size={26} />
              </button>
              <Avatar
                url={chatHeaderInfo.avatarUrl}
                name={chatHeaderInfo.name}
                size="sm"
                className="!bg-bimbingin-espresso !text-bimbingin-mustard shrink-0"
              />
              <div className="flex flex-col leading-tight min-w-0">
                <span className="font-display text-base text-bimbingin-espresso truncate">
                  {chatHeaderInfo.name}
                </span>
                <span className="text-xs font-semibold text-bimbingin-espresso/80 truncate">
                  {chatHeaderInfo.sub}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setVcSeconds(0);
                  setShowVideoModal(true);
                }}
                className="icon-btn"
                title="Simulasi Video Call Sesi"
                aria-label="Video Call Sesi"
              >
                <Video size={24} />
              </button>
              <button
                type="button"
                onClick={() => showToast(`Sesi aktif bersama ${chatHeaderInfo.name} (${chatHeaderInfo.sub})`)}
                className="icon-btn"
                title="Detail Sesi"
                aria-label="Detail Sesi"
              >
                <Info size={22} />
              </button>
            </div>
          </div>
        </header>
      ) : (
        <header className="top-header" role="banner">
          <div className="top-header__inner">
            <div className="top-header__left" ref={notifRef}>
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="icon-btn"
                aria-label="Buka menu navigasi"
                title="Menu"
              >
                <Menu size={26} />
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setNotifOpen((v) => !v);
                }}
                className="icon-btn notif-btn"
                aria-label="Notifikasi"
                title="Notifikasi"
              >
                <Bell size={24} />
                {unreadCount > 0 && <span className="notif-dot">{unreadCount}</span>}
              </button>

              {notifOpen && (
                <div className="notif-popover animate-fade-in-down" role="dialog" aria-label="Daftar Notifikasi">
                  <div className="notif-popover__head">
                    <span>Notifikasi</span>
                    <button type="button" onClick={markAllRead} className="link-mini">
                      Tandai dibaca
                    </button>
                  </div>
                  <ul className="notif-list">
                    {notifications.map((n) => (
                      <li key={n.id} className={`notif-item ${n.read ? "read" : ""}`}>
                        {n.text}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => navigate("/app/profile")}
              className="top-header__user"
              title="Lihat Profil"
            >
              <div className="user-meta hidden sm:flex">
                <span className="user-meta__name">{userProfile?.full_name || "Pengguna"}</span>
                <span className="user-meta__sub">{roleLabel}</span>
              </div>
              <Avatar
                url={userProfile?.avatar_url}
                name={userProfile?.full_name || "U"}
                size="sm"
                className="!bg-bimbingin-espresso !text-bimbingin-mustard"
              />
            </button>
          </div>
        </header>
      )}

      {/* ==================== SLIDE-OUT SIDEBAR DRAWER ==================== */}
      {drawerOpen && (
        <div className="drawer-backdrop animate-fade-in" onClick={() => setDrawerOpen(false)} />
      )}
      <aside className={`side-drawer ${drawerOpen ? "open" : ""}`} aria-hidden={!drawerOpen}>
        <div className="side-drawer__head">
          <div className="brand-lockup">
            <span className="brand-mark">b.</span>
            <div>
              <strong className="brand-title">bimbingin.co</strong>
              <small className="brand-tagline">Mentoring Akademik Terpercaya</small>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            className="icon-btn icon-btn--light"
            aria-label="Tutup menu"
          >
            <X size={22} />
          </button>
        </div>

        <div className="side-drawer__body">
          <div className="drawer-section">
            <p className="drawer-label">Navigasi Utama</p>
            <button type="button" onClick={() => navigate("/app/home")} className={`drawer-link ${location.pathname === "/app/home" ? "active" : ""}`}>
              <Home size={18} /> Beranda
            </button>
            <button type="button" onClick={() => navigate("/app/search")} className={`drawer-link ${location.pathname === "/app/search" ? "active" : ""}`}>
              <Search size={18} /> Cari Mentor
            </button>
            <button type="button" onClick={() => navigate("/app/chat")} className={`drawer-link ${location.pathname === "/app/chat" ? "active" : ""}`}>
              <MessageCircle size={18} /> Ruang Chat Sesi
            </button>
            <button type="button" onClick={() => navigate("/app/history")} className={`drawer-link ${location.pathname === "/app/history" ? "active" : ""}`}>
              <Clock size={18} /> Histori Sesi
            </button>
            <button type="button" onClick={() => navigate("/app/profile")} className={`drawer-link ${location.pathname === "/app/profile" ? "active" : ""}`}>
              <User size={18} /> Profil Saya
            </button>
          </div>

          <div className="drawer-section">
            <p className="drawer-label">Akses Cepat</p>
            {userProfile?.is_admin && (
              <button type="button" onClick={() => navigate("/admin")} className="drawer-link drawer-link--accent">
                <ShieldCheck size={18} /> Panel Admin bimbingin.co
              </button>
            )}
            <button type="button" onClick={() => navigate("/tentang-kami")} className="drawer-link drawer-link--accent">
              <BookOpen size={18} /> Tentang Kami
            </button>
            <button type="button" onClick={() => navigate("/preview")} className="drawer-link drawer-link--accent">
              <FlaskConical size={18} /> Demo UI Statis
            </button>
          </div>
        </div>

        <div className="side-drawer__foot">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full py-2.5 px-4 rounded-xl bg-[#E02424] text-white text-sm font-bold flex items-center justify-center gap-2 hover:brightness-95 transition-all"
          >
            <LogOut size={16} /> Keluar Akun
          </button>
        </div>
      </aside>

      {/* ==================== MAIN CONTENT ==================== */}
      <main className="flex-1 w-full">
        <div key={location.pathname} className="animate-fade-in">
          <Outlet context={{ setChatHeaderInfo, userProfile }} />
        </div>
      </main>

      {/* ==================== BOTTOM FLOATING DOCK ==================== */}
      <nav className="bottom-nav" aria-label="Navigasi Bawah" style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}>
        <div className="bottom-nav__track">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `nav-item ${item.isCenter ? "nav-item--center" : ""} ${isActive ? "active" : ""}`
                }
                aria-label={item.label}
                title={item.label}
              >
                {item.isCenter ? (
                  <span className="center-fab">
                    <Icon size={28} />
                  </span>
                ) : (
                  <>
                    <Icon size={24} />
                    <span>{item.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </div>
      </nav>

      {/* ==================== VIDEO CALL SIMULATION MODAL ==================== */}
      {showVideoModal && chatHeaderInfo && (
        <Modal onClose={() => setShowVideoModal(false)} maxWidth="max-w-md">
          <h3 className="font-display text-2xl text-center text-bimbingin-dark mb-1">
            Sesi Video Call
          </h3>
          <p className="text-center text-sm text-bimbingin-muted mb-5">
            Terhubung dengan {chatHeaderInfo.name}
          </p>
          <div className="h-52 bg-bimbingin-charcoal rounded-[20px] flex flex-col items-center justify-center gap-3 mb-4">
            <Avatar url={chatHeaderInfo.avatarUrl} name={chatHeaderInfo.name} size="lg" />
            <span className="px-4 py-1 rounded-full bg-bimbingin-beige/20 text-bimbingin-beige font-bold text-sm">
              {formatVcTime(vcSeconds)}
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              setShowVideoModal(false);
              showToast("Panggilan video berakhir.");
            }}
            className="w-full h-12 rounded-full bg-[#E02424] text-white font-display text-lg hover:brightness-95 transition-all"
          >
            Akhiri Panggilan
          </button>
        </Modal>
      )}
    </div>
  );
}
