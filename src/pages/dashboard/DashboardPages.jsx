import { useState, useEffect, useRef, useMemo } from "react";
import { useNavigate, useSearchParams, useOutletContext } from "react-router-dom";
import { supabase } from "../../lib/supabase";
import { processPayment } from "../../lib/midtrans";
import { formatRupiah, MENTOR_CHANNELS, DAYS_OF_WEEK, DEFAULT_SLOT_TIMES, extractMentorChannel, buildScheduleDaysWithChannel } from "../../lib/format";
import {
  User, BookOpen, MessageCircle, Clock, ShieldCheck, CheckCircle,
  X, ArrowLeft, Play, Square, Share2, Send, LogOut,
  AlertTriangle, TimerReset, HelpCircle, ThumbsUp, Trash2,
  Search, SlidersHorizontal, Star, Ticket, Paperclip, Mic, Edit3, Upload, ChevronRight,
  FileText, Download, Calendar, Wallet
} from "lucide-react";
import Avatar from "../../components/ui/Avatar";
import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import StatusBadge from "../../components/ui/StatusBadge";
import FormField, { SelectField } from "../../components/ui/FormField";
import { MentorGridSkeleton, ChatSkeleton, HistorySkeleton, ProfileSkeleton } from "../../components/ui/Skeleton";
import { useToast } from "../../lib/toastContext";

// Helper untuk menghitung tanggal terdekat dari nama hari (Senin-Minggu)
const DAY_NAMES = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
function getNextDateForDayName(dayName) {
  const targetIdx = DAY_NAMES.indexOf(dayName);
  const now = new Date();
  if (targetIdx === -1) return now.toISOString().slice(0, 10);
  const diff = (targetIdx - now.getDay() + 7) % 7 || 7;
  const next = new Date(now);
  next.setDate(now.getDate() + diff);
  return next.toISOString().slice(0, 10);
}

const WEEKLY_SLOTS_TEMPLATE = [
  { day: "Senin", slots: [{ time: "08:00", status: "available" }, { time: "10:00", status: "booked" }, { time: "14:30", status: "available" }, { time: "18:30", status: "available" }] },
  { day: "Selasa", slots: [{ time: "07:00", status: "available" }, { time: "15:00", status: "booked" }, { time: "21:00", status: "available" }] },
  { day: "Rabu", slots: [{ time: "10:00", status: "available" }, { time: "16:00", status: "available" }] },
  { day: "Kamis", slots: [{ time: "09:00", status: "booked" }, { time: "17:00", status: "available" }] },
  { day: "Jumat", slots: [{ time: "16:00", status: "available" }, { time: "19:30", status: "available" }] },
  { day: "Sabtu", slots: [{ time: "10:00", status: "available" }] },
  { day: "Minggu", slots: [{ time: "07:30", status: "available" }, { time: "11:00", status: "available" }] },
];

// ==========================================
// 1. DASHBOARD HOME (BERANDA DARI DEMO + DATA SUPABASE)
// ==========================================
export const DashHome = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [sessionCount, setSessionCount] = useState(0);
  const [promoMentors, setPromoMentors] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadHomeData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const [{ count }, { data: merchantsData }, { data: profilesData }] = await Promise.all([
        supabase
          .from("transactions")
          .select("id", { count: "exact", head: true })
          .or(`student_id.eq.${user.id},merchant_id.eq.${user.id}`),
        supabase
          .from("merchants")
          .select("*")
          .eq("is_verified", true)
          .eq("is_open", true)
          .order("created_at", { ascending: false })
          .limit(6),
        supabase.from("profiles").select("id, full_name, university, major, avatar_url"),
      ]);

      setSessionCount(count || 0);
      const merged = (merchantsData || []).map((m) => ({
        ...m,
        profileData: profilesData?.find((p) => p.id === m.id) || {},
      }));
      setPromoMentors(merged);
      setIsLoading(false);
    };

    loadHomeData();
  }, []);

  const handleCopyPromo = () => {
    navigator.clipboard?.writeText("PROMO20");
    showToast("Kode kupon PROMO20 (diskon 20%) disalin!");
  };

  return (
    <div className="view--app">
      {/* Stat Cards */}
      <div className="stats-row animate-fade-in-up">
        <div
          className="stat-card"
          role="button"
          tabIndex={0}
          onClick={() => navigate("/app/history")}
          onKeyDown={(e) => e.key === "Enter" && navigate("/app/history")}
        >
          <span className="stat-card__label">Jumlah Histori Sesi</span>
          <div className="stat-card__bottom">
            <Clock size={30} className="text-bimbingin-dark/80" />
            <span className="stat-card__num">{sessionCount}</span>
          </div>
        </div>

        <div
          className="stat-card"
          role="button"
          tabIndex={0}
          onClick={handleCopyPromo}
          onKeyDown={(e) => e.key === "Enter" && handleCopyPromo()}
        >
          <span className="stat-card__label">Kode Kupon Aktif (20%)</span>
          <div className="stat-card__bottom">
            <Ticket size={30} className="text-bimbingin-dark/80" />
            <span className="font-display text-2xl text-bimbingin-dark">PROMO20</span>
          </div>
        </div>
      </div>

      {/* Promo Banner Charcoal Earth */}
      <div className="promo-banner animate-fade-in-up stagger-1">
        <Star size={20} className="text-bimbingin-mustard fill-bimbingin-mustard shrink-0" />
        <h2>PROMO SESI DENGAN MENTOR PILIHAN</h2>
        <Star size={20} className="text-bimbingin-mustard fill-bimbingin-mustard shrink-0" />
      </div>

      {/* Mentor Pilihan Grid */}
      {isLoading ? (
        <MentorGridSkeleton count={3} />
      ) : promoMentors.length === 0 ? (
        <div className="bg-bimbingin-card border-[1.5px] border-bimbingin-dark/20 rounded-[18px] p-10 text-center shadow-sm">
          <p className="font-semibold text-bimbingin-muted mb-4">Belum ada mentor aktif yang tersedia saat ini.</p>
          <Button onClick={() => navigate("/app/search")}>Buka Pencarian Mentor</Button>
        </div>
      ) : (
        <div className="mentor-grid animate-fade-in-up stagger-2">
          {promoMentors.map((mentor) => {
            const rate = parseInt(mentor.hourly_rate || 0, 10);
            const oldPrice = Math.round(rate * 1.25);
            return (
              <article
                key={mentor.id}
                onClick={() => navigate(`/app/search?mentorId=${mentor.id}`)}
                className="mentor-card cursor-pointer"
              >
                <div className="mentor-card__main">
                  <Avatar
                    url={mentor.profileData?.avatar_url}
                    name={mentor.full_name_with_title || mentor.profileData?.full_name}
                    size="md"
                    className="mentor-avatar-md"
                  />
                  <div className="mentor-card__details">
                    <h3 className="mentor-card__name truncate">
                      {mentor.full_name_with_title || mentor.profileData?.full_name || "Mentor Akademik"}
                    </h3>
                    <p className="mentor-card__major truncate">
                      {mentor.specialization?.split(",")[0] || mentor.profileData?.major || "Akademik"}
                    </p>
                    <span className="price-old">{formatRupiah(oldPrice)}</span>
                    <span className="media-badge mb-1">{extractMentorChannel(mentor.schedule_days)}</span>
                    <span className="price-current">{formatRupiah(rate)} / jam</span>
                    <div className="stars-row" aria-label="Rating mentor">★★★★★</div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

// ==========================================
// 2. DASHBOARD SEARCH (PENCARIAN -> DETAIL -> PILIH SESI -> KONFIRMASI -> CHECKOUT -> STATUS)
// ==========================================
export const DashSearch = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();

  const [allMentors, setAllMentors] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchHistory, setSearchHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("bimbingin_search_history") || "[]");
    } catch {
      return [];
    }
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isFocused, setIsFocused] = useState(false);
  const [showFilters, setShowFilters] = useState(true);
  const [activeFilter, setActiveFilter] = useState("ALL");

  // Booking flow stages: 'list' | 'detail' | 'schedule' | 'confirm' | 'checkout' | 'status'
  const [stage, setStage] = useState("list");
  const [selectedMentor, setSelectedMentor] = useState(null);
  const [mentorReviews, setMentorReviews] = useState([]);
  const [mentorSlots, setMentorSlots] = useState([]);
  const [bookedSlots, setBookedSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState({ day: "Minggu", time: "11:00" });
  const [scheduleForm, setScheduleForm] = useState({
    date: getNextDateForDayName("Minggu"),
    time: "11:00",
    duration: 60,
  });
  const [usePromoCoupon, setUsePromoCoupon] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("Dana");
  const [selectedBank, setSelectedBank] = useState("Bank Mandiri");
  const [showBankModal, setShowBankModal] = useState(false);
  const [paymentState, setPaymentState] = useState("processing"); // 'processing' | 'success' | 'failed'
  const [createdSessionId, setCreatedSessionId] = useState(null);
  const [paymentErrorMsg, setPaymentErrorMsg] = useState("");

  useEffect(() => {
    let active = true;
    const fetchAllMentors = async () => {
      const { data: merchantsData } = await supabase.from("merchants").select("*").eq("is_verified", true);
      const { data: profilesData } = await supabase.from("profiles").select("*");
      if (!active) return;

      const formattedData = (merchantsData || []).map((merchant) => {
        const matchedProfile = profilesData?.find((p) => p.id === merchant.id) || {};
        return { ...merchant, profileData: matchedProfile };
      });

      setAllMentors(formattedData);
      setIsLoading(false);

      const paramMentorId = searchParams.get("mentorId");
      if (paramMentorId) {
        const found = formattedData.find((m) => m.id === paramMentorId);
        if (found) {
          setSelectedMentor(found);
          setStage("detail");
        }
      }
    };
    fetchAllMentors();
    return () => { active = false; };
  }, [searchParams]);

  const displayedMentors = useMemo(() => {
    let filtered = allMentors;
    if (activeFilter !== "ALL") {
      filtered = filtered.filter((m) => {
        const ch = extractMentorChannel(m.schedule_days);
        return ch === activeFilter || ch === "All media";
      });
    }

    if (searchTerm.trim()) {
      const lower = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (m) =>
          m.full_name_with_title?.toLowerCase().includes(lower) ||
          m.profileData?.full_name?.toLowerCase().includes(lower) ||
          m.specialization?.toLowerCase().includes(lower) ||
          m.profileData?.university?.toLowerCase().includes(lower)
      );
    }
    return filtered;
  }, [searchTerm, activeFilter, allMentors]);

  const saveToHistory = (term) => {
    if (!term.trim()) return;
    const newHistory = [term, ...searchHistory.filter((h) => h !== term)].slice(0, 5);
    setSearchHistory(newHistory);
    localStorage.setItem("bimbingin_search_history", JSON.stringify(newHistory));
  };

  const clearHistory = () => {
    setSearchHistory([]);
    localStorage.removeItem("bimbingin_search_history");
  };

  const handleShare = (mentorName) => {
    const url = `${window.location.origin}/app/search?q=${encodeURIComponent(mentorName || "")}`;
    navigator.clipboard?.writeText(`Temukan mentor ${mentorName} di bimbingin.co!\n${url}`);
    showToast("Tautan profil mentor berhasil disalin!");
  };

  const loadMentorExtras = async (mentorId) => {
    const [{ data: revData }, { data: slotData }, { data: trxData }] = await Promise.all([
      supabase
        .from("reviews")
        .select("id, rating, comment, created_at, profiles(full_name)")
        .eq("merchant_id", mentorId)
        .order("created_at", { ascending: false })
        .limit(3),
      supabase
        .from("mentor_slots")
        .select("day_of_week, slot_time, is_available")
        .eq("merchant_id", mentorId),
      supabase
        .from("transactions")
        .select("schedule_date, schedule_time, session_status")
        .eq("merchant_id", mentorId)
        .in("session_status", ["WAITING", "ACTIVE", "EXTENDED"]),
    ]);
    setMentorReviews(revData || []);
    setMentorSlots(slotData || []);
    setBookedSlots(trxData || []);
  };

  const openMentorDetail = (mentor) => {
    setSelectedMentor(mentor);
    setUsePromoCoupon(false);
    setStage("detail");
    loadMentorExtras(mentor.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const computeTotalAmount = () => {
    if (!selectedMentor) return 0;
    const rawRate = parseInt(selectedMentor.hourly_rate || 0, 10);
    const base = (rawRate * Number(scheduleForm.duration)) / 60;
    return usePromoCoupon ? Math.round(base * 0.8) : Math.round(base);
  };

  const handlePayNow = async () => {
    if (!selectedMentor) return;
    if (!scheduleForm.date || !scheduleForm.time) {
      showToast("Mohon lengkapi tanggal dan jam bimbingan.");
      return;
    }

    const totalAmount = computeTotalAmount();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const pendingId = crypto.randomUUID();
    setStage("status");
    setPaymentState("processing");
    setPaymentErrorMsg("");

    try {
      await processPayment({
        transactionId: pendingId,
        amount: totalAmount,
        description: `Bimbingan (${paymentMethod}${paymentMethod === "Bank" ? ` - ${selectedBank}` : ""}) bersama ${
          selectedMentor.full_name_with_title || selectedMentor.profileData?.full_name
        }\n${scheduleForm.date} pkl ${scheduleForm.time} (${scheduleForm.duration} menit)`,
        customer: { first_name: user.user_metadata?.full_name || user.email, email: user.email },
      });

      saveToHistory(searchTerm);

      const { data: trx, error: trxError } = await supabase
        .from("transactions")
        .insert([
          {
            id: pendingId,
            student_id: user.id,
            merchant_id: selectedMentor.id,
            amount: totalAmount,
            session_status: "WAITING",
            payment_status: "paid",
            schedule_date: scheduleForm.date,
            schedule_time: scheduleForm.time,
            duration_minutes: parseInt(scheduleForm.duration, 10),
          },
        ])
        .select()
        .single();

      if (trxError) throw trxError;

      await supabase.from("chats").insert([
        {
          transaction_id: trx.id,
          sender_id: user.id,
          message: `Halo! Pembayaran (${paymentMethod}${
            paymentMethod === "Bank" ? ` - ${selectedBank}` : ""
          }) & jadwal bimbingan (${scheduleForm.date} pkl ${scheduleForm.time}) sudah terkonfirmasi. Sampai jumpa di sesi ini!`,
        },
      ]);

      setCreatedSessionId(trx.id);
      setPaymentState("success");
    } catch (err) {
      setPaymentErrorMsg(err.message || "Transaksi dibatalkan atau gagal diproses.");
      setPaymentState("failed");
    }
  };

  const mentorDisplayName = selectedMentor?.full_name_with_title || selectedMentor?.profileData?.full_name || "Mentor Akademik";

  // ---------------- STAGE: DETAIL MENTOR (view-select) ----------------
  if (stage === "detail" && selectedMentor) {
    return (
      <div className="view--app">
        <div className="detail-mentor-card animate-scale-in">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setSearchParams({});
                setStage("list");
              }}
              className="back-pill-btn"
            >
              <ArrowLeft size={16} /> Kembali
            </button>
            <button
              type="button"
              onClick={() => handleShare(mentorDisplayName)}
              className="back-pill-btn"
            >
              <Share2 size={15} /> Bagikan
            </button>
          </div>

          <div className="detail-mentor-card__content">
            <Avatar
              url={selectedMentor.profileData?.avatar_url}
              name={mentorDisplayName}
              size="xl"
              className="avatar-lg"
            />
            <div className="detail-mentor-card__info">
              <div className="flex items-center flex-wrap gap-2 justify-center md:justify-start">
                <h2>{mentorDisplayName}</h2>
                <span className="media-badge">
                  {extractMentorChannel(selectedMentor.schedule_days)}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-bimbingin-mustard/25 text-bimbingin-espresso">
                  {selectedMentor.is_open ? "Lapak Buka" : "Lapak Tutup"}
                </span>
              </div>
              <p className="text-lg font-semibold text-bimbingin-dark">
                {selectedMentor.profileData?.university || "Universitas Terdaftar"} • {selectedMentor.specialization}
              </p>
              <p className="text-base text-bimbingin-muted leading-relaxed max-w-xl">
                {selectedMentor.bio || "Mentor akademik berpengalaman siap membimbing tugas akhir dan penelitianmu."}
              </p>
              <div className="flex items-center gap-2 justify-center md:justify-start">
                <span className="stars-row">★★★★★</span>
                <span className="text-sm font-semibold text-bimbingin-muted">
                  {selectedMentor.rating || "5.0"} {selectedMentor.review_count ? `(${selectedMentor.review_count} ulasan)` : "• Terverifikasi"}
                </span>
              </div>
              <p className="font-display text-3xl text-bimbingin-dark mt-2">
                {formatRupiah(selectedMentor.hourly_rate)} <span className="text-base font-sans font-semibold text-bimbingin-muted">/ jam</span>
              </p>

              {mentorReviews.length > 0 && (
                <div className="mt-3 space-y-2 text-left max-w-xl">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-bimbingin-muted">Ulasan Terbaru</p>
                  {mentorReviews.map((rev) => (
                    <div key={rev.id} className="p-2.5 rounded-xl bg-bimbingin-input border border-bimbingin-dark/15 text-xs">
                      <div className="flex items-center justify-between font-bold text-bimbingin-dark">
                        <span>{rev.profiles?.full_name || "Mahasiswa"}</span>
                        <span className="text-bimbingin-mustard">{"★".repeat(rev.rating)}</span>
                      </div>
                      {rev.comment && <p className="text-bimbingin-muted mt-0.5">{rev.comment}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="detail-mentor-card__footer">
            <button
              type="button"
              disabled={!selectedMentor.is_open}
              onClick={() => setStage("schedule")}
              className="btn-action-emerald"
            >
              {selectedMentor.is_open ? "Pilih sesi" : "Lapak Sedang Tutup"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ---------------- STAGE: PILIH SESI (view-pilih-sesi) ----------------
  if (stage === "schedule" && selectedMentor) {
    const activeDayGrid = mentorSlots.length > 0
      ? DAYS_OF_WEEK.map((day) => ({
          day,
          slots: mentorSlots
            .filter((s) => s.day_of_week === day && s.is_available)
            .sort((a, b) => a.slot_time.localeCompare(b.slot_time))
            .map((s) => {
              const dateForDay = getNextDateForDayName(day);
              const isBooked = bookedSlots.some(
                (b) => b.schedule_date === dateForDay && b.schedule_time?.slice(0, 5) === s.slot_time.slice(0, 5)
              );
              return { time: s.slot_time, status: isBooked ? "booked" : "available" };
            }),
        }))
      : WEEKLY_SLOTS_TEMPLATE.map((dayObj) => ({
          day: dayObj.day,
          slots: dayObj.slots.map((s) => {
            const dateForDay = getNextDateForDayName(dayObj.day);
            const isBooked = bookedSlots.some(
              (b) => b.schedule_date === dateForDay && b.schedule_time?.slice(0, 5) === s.time.slice(0, 5)
            );
            return { ...s, status: isBooked ? "booked" : s.status };
          }),
        }));

    return (
      <div className="view--app">
        <div className="schedule-board animate-scale-in">
          <div className="schedule-board__header">
            <button type="button" onClick={() => setStage("detail")} className="back-pill-btn back-pill-btn--light">
              <ArrowLeft size={16} /> Kembali
            </button>
            <h2>Pilih Sesi</h2>
            <span className="slot-summary-pill">
              {selectedSlot.day}, {scheduleForm.time} ({scheduleForm.duration} mnt)
            </span>
          </div>

          {/* Weekly Slot Grid Dinamis */}
          <div className="schedule-grid">
            {activeDayGrid.map((dayObj) => (
              <div key={dayObj.day} className="day-col">
                <div className="day-header-box">{dayObj.day}</div>
                {dayObj.slots.length === 0 ? (
                  <span className="text-center text-xs font-semibold text-bimbingin-espresso/60 py-2">-</span>
                ) : (
                  dayObj.slots.map((slot) => {
                    const isSelected = selectedSlot.day === dayObj.day && selectedSlot.time === slot.time;
                    const cls =
                      slot.status === "booked"
                        ? "slot-pill--booked"
                        : isSelected
                          ? "slot-pill--selected"
                          : "slot-pill--available";
                    return (
                      <button
                        key={slot.time}
                        type="button"
                        disabled={slot.status === "booked"}
                        onClick={() => {
                          setSelectedSlot({ day: dayObj.day, time: slot.time });
                          setScheduleForm((prev) => ({
                            ...prev,
                            date: getNextDateForDayName(dayObj.day),
                            time: slot.time,
                          }));
                        }}
                        className={`slot-pill ${cls}`}
                      >
                        {slot.time}
                      </button>
                    );
                  })
                )}
              </div>
            ))}
          </div>

          {/* Penyesuaian Tanggal, Jam, & Durasi Eksak untuk Supabase transactions */}
          <div className="mx-4 md:mx-6 mb-4 p-4 rounded-2xl bg-bimbingin-beige border-2 border-bimbingin-dark grid grid-cols-1 md:grid-cols-3 gap-3">
            <FormField
              label="Tanggal Sesi"
              type="date"
              required
              value={scheduleForm.date}
              onChange={(e) => setScheduleForm({ ...scheduleForm, date: e.target.value })}
            />
            <FormField
              label="Jam Mulai"
              type="time"
              required
              value={scheduleForm.time}
              onChange={(e) => setScheduleForm({ ...scheduleForm, time: e.target.value })}
            />
            <SelectField
              label="Durasi Bimbingan"
              value={scheduleForm.duration}
              onChange={(e) => setScheduleForm({ ...scheduleForm, duration: Number(e.target.value) })}
            >
              <option value={30}>30 Menit</option>
              <option value={60}>60 Menit (1 Jam)</option>
              <option value={90}>90 Menit</option>
              <option value={120}>120 Menit (2 Jam)</option>
            </SelectField>
          </div>

          <div className="schedule-board__footer">
            <div className="flex flex-wrap gap-2">
              <span className="legend-pill legend-pill--selected">Pilih</span>
              <span className="legend-pill legend-pill--booked">Habis</span>
              <span className="legend-pill legend-pill--available">Tersedia</span>
            </div>

            <button
              type="button"
              onClick={() => {
                if (!scheduleForm.date || !scheduleForm.time) {
                  showToast("Pilih tanggal dan jam sesi terlebih dahulu.");
                  return;
                }
                setStage("confirm");
              }}
              className="btn-action-emerald btn-action-emerald--pill"
            >
              Lanjut
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ---------------- STAGE: KONFIRMASI (view-confirm) ----------------
  if (stage === "confirm" && selectedMentor) {
    return (
      <div className="view--app">
        <div className="detail-mentor-card animate-scale-in">
          <button type="button" onClick={() => setStage("schedule")} className="back-pill-btn">
            <ArrowLeft size={16} /> Ubah Jadwal
          </button>

          <div className="detail-mentor-card__content">
            <Avatar url={selectedMentor.profileData?.avatar_url} name={mentorDisplayName} size="xl" className="avatar-lg" />
            <div className="detail-mentor-card__info">
              <h2>{mentorDisplayName}</h2>
              <p className="text-base font-semibold text-bimbingin-dark">{selectedMentor.specialization}</p>
              <p className="confirm-session-tag">
                {scheduleForm.duration} Menit • {scheduleForm.date}, Pkl {scheduleForm.time}
              </p>

              <label className="coupon-toggle-box">
                <input
                  type="checkbox"
                  checked={usePromoCoupon}
                  onChange={(e) => setUsePromoCoupon(e.target.checked)}
                />
                <span>Gunakan Kupon Diskon PROMO20 (-20%)</span>
              </label>
            </div>
          </div>

          <div className="detail-mentor-card__footer">
            <span className="checkout-price">{formatRupiah(computeTotalAmount())}</span>
            <button type="button" onClick={() => setStage("checkout")} className="btn-action-emerald btn-action-emerald--pill">
              Lanjut
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ---------------- STAGE: CHECKOUT (view-checkout) ----------------
  if (stage === "checkout" && selectedMentor) {
    const methods = [
      { id: "Dana", badge: "DANA", cls: "pay-logo--dana" },
      { id: "Shopee pay", badge: "S", cls: "pay-logo--shopee" },
      { id: "QRIS", badge: "QRIS", cls: "pay-logo--qris" },
      { id: "Gopay", badge: "GP", cls: "pay-logo--gopay" },
      { id: "Bank", badge: "$", cls: "pay-logo--bank", sub: selectedBank },
    ];

    return (
      <div className="view--app">
        <div className="checkout-card animate-scale-in">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <button type="button" onClick={() => setStage("confirm")} className="back-pill-btn">
              <ArrowLeft size={16} /> Kembali
            </button>
            <h2 className="font-display text-2xl md:text-3xl text-bimbingin-dark">Pilih Metode Pembayaran</h2>
          </div>

          <div className="flex flex-col gap-2.5" role="radiogroup" aria-label="Metode Pembayaran">
            {methods.map((m) => (
              <div
                key={m.id}
                role="radio"
                aria-checked={paymentMethod === m.id}
                tabIndex={0}
                onClick={() => {
                  setPaymentMethod(m.id);
                  if (m.id === "Bank") setShowBankModal(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    setPaymentMethod(m.id);
                    if (m.id === "Bank") setShowBankModal(true);
                  }
                }}
                className={`payment-option ${paymentMethod === m.id ? "selected" : ""}`}
              >
                <div className="flex items-center gap-4">
                  <span className={`pay-logo ${m.cls}`}>{m.badge}</span>
                  <div>
                    <span className="font-display text-lg text-bimbingin-dark block">{m.id}</span>
                    {m.sub && <small className="text-xs text-bimbingin-muted">{m.sub}</small>}
                  </div>
                </div>
                {m.id === "Bank" ? (
                  <ChevronRight size={22} className="text-bimbingin-dark" />
                ) : (
                  <span className={`radio-circle ${paymentMethod === m.id ? "checked" : ""}`} />
                )}
              </div>
            ))}
          </div>

          <div className="checkout-card__footer">
            <span className="checkout-price">{formatRupiah(computeTotalAmount())}</span>
            <button type="button" onClick={handlePayNow} className="btn-action-emerald btn-action-emerald--pill">
              Bayar
            </button>
          </div>
        </div>

        {/* Modal Pilihan Bank */}
        {showBankModal && (
          <Modal onClose={() => setShowBankModal(false)} maxWidth="max-w-md">
            <div className="flex items-center gap-3 mb-4">
              <span className="pay-logo pay-logo--bank">$</span>
              <h3 className="font-display text-2xl text-bimbingin-dark">Pilih Bank Transfer</h3>
            </div>
            <div className="flex flex-col gap-2 mb-5">
              {[
                "Bank Mandiri",
                "Bank Tabungan Negara",
                "Bank Central Asia",
                "Bank Jabar",
                "Bank Jateng",
                "Bank Rakyat Indonesia",
                "Seabank",
              ].map((bank) => (
                <label
                  key={bank}
                  onClick={() => setSelectedBank(bank)}
                  className="flex items-center justify-between p-3 rounded-xl bg-bimbingin-input font-display text-lg cursor-pointer hover:bg-bimbingin-panel"
                >
                  <span>{bank}</span>
                  <span className={`radio-circle ${selectedBank === bank ? "checked" : ""}`} />
                </label>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setShowBankModal(false)}
              className="btn-pill-primary w-full"
            >
              Pilih Bank
            </button>
          </Modal>
        )}
      </div>
    );
  }

  // ---------------- STAGE: STATUS PEMBAYARAN (view-payment-status) ----------------
  if (stage === "status" && selectedMentor) {
    return (
      <div className="view--app">
        <div className="min-h-[60vh] flex items-center justify-center text-center animate-fade-in">
          {paymentState === "processing" && (
            <div className="max-w-md flex flex-col items-center gap-4">
              <div className="w-16 h-16 rounded-full border-[3px] border-bimbingin-dark/20 border-t-bimbingin-dark animate-spin-calm" />
              <h2 className="font-display text-3xl text-bimbingin-charcoal">Pembayaran sedang diproses...</h2>
              <p className="text-sm text-bimbingin-muted">
                Mohon tunggu sebentar, sistem sedang memverifikasi transaksi Anda melalui Midtrans.
              </p>
            </div>
          )}

          {paymentState === "success" && (
            <div className="max-w-md flex flex-col items-center gap-4 animate-scale-in">
              <CheckCircle size={84} className="text-bimbingin-dark" />
              <h2 className="font-display text-3xl text-bimbingin-dark">Pembayaran berhasil!</h2>
              <p className="text-sm text-bimbingin-muted">
                Sesi bersama <strong>{mentorDisplayName}</strong> ({scheduleForm.date}, {scheduleForm.time}) telah terjadwal dan siap dimulai.
              </p>
              <div className="flex flex-wrap justify-center gap-3 mt-2">
                <button
                  type="button"
                  onClick={() => navigate(`/app/chat?sessionId=${createdSessionId || ""}`)}
                  className="btn-action-emerald btn-action-emerald--pill"
                >
                  Masuk Ruang Chat
                </button>
                <button
                  type="button"
                  onClick={() => navigate("/app/history")}
                  className="btn-pill-secondary h-12 px-6 text-base"
                >
                  Lihat Histori Sesi
                </button>
              </div>
            </div>
          )}

          {paymentState === "failed" && (
            <div className="max-w-md flex flex-col items-center gap-4 animate-scale-in">
              <X size={84} className="text-[#E02424]" />
              <h2 className="font-display text-3xl text-[#E02424]">Pembayaran gagal!</h2>
              <p className="text-sm text-bimbingin-muted">
                {paymentErrorMsg || "Transaksi dibatalkan atau waktu pembayaran habis. Silakan coba lagi."}
              </p>
              <div className="flex flex-wrap justify-center gap-3 mt-2">
                <button type="button" onClick={() => setStage("checkout")} className="btn-action-emerald btn-action-emerald--pill">
                  Coba Bayar Lagi
                </button>
                <button type="button" onClick={() => setStage("list")} className="btn-pill-secondary h-12 px-6 text-base">
                  Cari Mentor Lain
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ---------------- STAGE: PENCARIAN MENTOR LIST (view-pencarian) ----------------
  return (
    <div className="view--app">
      {/* Search Toolbar dari Demo */}
      <div className="search-toolbar relative animate-fade-in-up">
        <div className="search-pill">
          <Search size={24} className="text-bimbingin-dark shrink-0" />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setTimeout(() => setIsFocused(false), 200)}
            onKeyDown={(e) => e.key === "Enter" && saveToHistory(searchTerm)}
            placeholder="Cari nama mentor, jurusan, kampus, atau topik..."
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => {
                setSearchTerm("");
                setIsFocused(false);
              }}
              aria-label="Hapus pencarian"
              className="text-bimbingin-muted hover:text-bimbingin-dark p-1"
            >
              <X size={18} />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setShowFilters((v) => !v)}
          className="filter-circle-btn"
          aria-label="Filter topik mentor"
          title="Filter Topik"
        >
          <SlidersHorizontal size={24} className="text-bimbingin-dark" />
        </button>

        {/* Dropdown Pencarian Terakhir */}
        {isFocused && searchHistory.length > 0 && !searchTerm && (
          <div className="absolute top-[64px] left-0 right-0 max-w-[920px] mx-auto bg-bimbingin-card border-2 border-bimbingin-dark rounded-2xl shadow-lg z-30 overflow-hidden animate-fade-in-down">
            <div className="flex justify-between items-center px-4 py-2.5 border-b border-bimbingin-dark/15 bg-bimbingin-panel">
              <span className="text-[11px] font-extrabold text-bimbingin-muted uppercase tracking-wider">Pencarian Terakhir</span>
              <button type="button" onClick={clearHistory} className="text-xs font-bold text-[#E02424] hover:underline">
                Hapus Semua
              </button>
            </div>
            <ul>
              {searchHistory.map((term, idx) => (
                <li key={idx}>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchTerm(term);
                      setIsFocused(false);
                    }}
                    className="w-full text-left px-4 py-2.5 text-sm font-semibold text-bimbingin-dark hover:bg-bimbingin-input flex items-center gap-3"
                  >
                    <Clock size={14} className="text-bimbingin-muted" /> {term}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Filter Chips Kanal Komunikasi */}
      {showFilters && (
        <div className="filter-chips-bar animate-fade-in">
          {[
            { id: "ALL", label: "Semua kanal" },
            { id: "Voice call only", label: "Panggilan suara" },
            { id: "Video call only", label: "Panggilan video" },
            { id: "Chat only", label: "Pesan teks" },
          ].map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={() => setActiveFilter(chip.id)}
              className={`filter-chip ${activeFilter === chip.id ? "active" : ""}`}
            >
              {chip.label}
            </button>
          ))}
        </div>
      )}

      {isLoading ? (
        <MentorGridSkeleton count={6} />
      ) : displayedMentors.length === 0 ? (
        <div className="bg-bimbingin-card border-[1.5px] border-bimbingin-dark/20 rounded-[18px] p-12 text-center shadow-sm">
          <p className="font-bold text-bimbingin-muted">
            {searchTerm
              ? `Tidak ditemukan mentor yang sesuai dengan kata kunci "${searchTerm}".`
              : "Belum ada mentor untuk kanal yang dipilih."}
          </p>
        </div>
      ) : (
        <div className="mentor-grid animate-fade-in-up">
          {displayedMentors.map((mentor) => {
            const name = mentor.full_name_with_title || mentor.profileData?.full_name || "Mentor Akademik";
            const channel = extractMentorChannel(mentor.schedule_days);
            return (
              <article
                key={mentor.id}
                onClick={() => openMentorDetail(mentor)}
                className="mentor-card cursor-pointer"
              >
                <div className="mentor-card__main">
                  <Avatar url={mentor.profileData?.avatar_url} name={name} size="md" className="mentor-avatar-md" />
                  <div className="mentor-card__details">
                    <h3 className="mentor-card__name flex items-center gap-1 truncate">
                      <span className="truncate">{name}</span>
                      <ShieldCheck size={16} className="text-bimbingin-dark shrink-0" />
                    </h3>
                    <p className="mentor-card__major truncate">
                      {mentor.profileData?.university || "Universitas"} • {mentor.specialization}
                    </p>
                    <div className="flex items-center flex-wrap gap-1.5 mb-1">
                      <span className="media-badge">{channel}</span>
                      {!mentor.is_open && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-[#E02424]">
                          Tutup
                        </span>
                      )}
                    </div>
                    <span className="price-current">{formatRupiah(mentor.hourly_rate)} / jam</span>
                    <div className="stars-row">★★★★★</div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

// ==========================================
// 3. DASHBOARD CHAT (SESI REALTIME DUA ARAH + SHELL DEMO)
// ==========================================
const QUICK_STUDENT_MSG = "Apakah Anda sudah siap untuk bimbingan?";
const QUICK_MENTOR_MSG = "Baik, saya siap.";

export const DashChat = () => {
  const [searchParams] = useSearchParams();
  const { setChatHeaderInfo } = useOutletContext() || {};
  const { showToast } = useToast();

  const [activeSessions, setActiveSessions] = useState([]);
  const [currentSession, setCurrentSession] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState("");
  const [timeLeft, setTimeLeft] = useState(0);
  const [isMobileListOpen, setIsMobileListOpen] = useState(false);
  const [showExtendModal, setShowExtendModal] = useState(false);
  const [isExtending, setIsExtending] = useState(false);
  const [isLoadingSessions, setIsLoadingSessions] = useState(true);
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [isUploadingMedia, setIsUploadingMedia] = useState(false);
  const [sessionReview, setSessionReview] = useState(null);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: "" });
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const chatBottomRef = useRef(null);
  const chatFileInputRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    let active = true;
    const loadSessions = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || !active) return;
      setCurrentUser(user);

      const { data, error } = await supabase
        .from("transactions")
        .select("*")
        .or(`student_id.eq.${user.id},merchant_id.eq.${user.id}`)
        .order("created_at", { ascending: false });

      if (!active) return;
      if (error || !data || data.length === 0) {
        setActiveSessions([]);
        setIsLoadingSessions(false);
        return;
      }

      const otherPartyIds = [...new Set(data.map((s) => (s.student_id === user.id ? s.merchant_id : s.student_id)))];
      const merchantIdsNeedingRate = [...new Set(data.filter((s) => s.student_id === user.id).map((s) => s.merchant_id))];
      const safeIds = otherPartyIds.length ? otherPartyIds : ["00000000-0000-0000-0000-000000000000"];

      const [{ data: profilesData }, { data: merchantsData }] = await Promise.all([
        supabase.from("profiles").select("id, full_name, university, major, avatar_url").in("id", safeIds),
        merchantIdsNeedingRate.length
          ? supabase.from("merchants").select("id, hourly_rate, full_name_with_title, specialization").in("id", merchantIdsNeedingRate)
          : Promise.resolve({ data: [] }),
      ]);
      if (!active) return;

      const formattedSessions = data.map((sess) => {
        const isMentorSide = sess.merchant_id === user.id;
        const otherId = isMentorSide ? sess.student_id : sess.merchant_id;
        const mInfo = merchantsData?.find((m) => m.id === sess.merchant_id);
        return {
          ...sess,
          isMentorSide,
          otherPartyProfile: profilesData?.find((p) => p.id === otherId) || null,
          mentorTitle: mInfo?.full_name_with_title || null,
          mentorMajor: mInfo?.specialization || null,
          mentorHourlyRate: mInfo?.hourly_rate ?? null,
        };
      });

      const targetParamId = searchParams.get("sessionId");
      const chosen = (targetParamId ? formattedSessions.find((s) => s.id === targetParamId) : null) || formattedSessions[0];
      setActiveSessions(formattedSessions);
      setCurrentSession(chosen);
      if (chosen && (chosen.session_status === "ACTIVE" || chosen.session_status === "EXTENDED")) {
        setTimeLeft(chosen.duration_minutes * 60);
      }
      setIsLoadingSessions(false);
    };
    loadSessions();
    return () => { active = false; };
  }, [searchParams]);

  // Sinkronkan header atas UserLayout dengan sesi aktif
  useEffect(() => {
    if (!setChatHeaderInfo) return;
    if (!currentSession) {
      setChatHeaderInfo(null);
      return;
    }
    const partnerName =
      (!currentSession.isMentorSide && currentSession.mentorTitle) ||
      currentSession.otherPartyProfile?.full_name ||
      (currentSession.isMentorSide ? "Mahasiswa" : "Mentor");
    const partnerSub = currentSession.isMentorSide
      ? `${currentSession.otherPartyProfile?.major || "Mahasiswa"} | Mentee`
      : `${currentSession.mentorMajor || currentSession.otherPartyProfile?.major || "Akademik"} | Mentor`;
    setChatHeaderInfo({
      name: partnerName,
      sub: partnerSub,
      avatarUrl: currentSession.otherPartyProfile?.avatar_url,
    });
    return () => setChatHeaderInfo(null);
  }, [currentSession, setChatHeaderInfo]);

  useEffect(() => {
    if (!currentSession?.id) return;
    let active = true;
    const sessionId = currentSession.id;

    const loadMessages = async () => {
      const [{ data }, { data: revData }] = await Promise.all([
        supabase
          .from("chats")
          .select("*")
          .eq("transaction_id", sessionId)
          .order("created_at", { ascending: true }),
        supabase
          .from("reviews")
          .select("id, rating, comment")
          .eq("transaction_id", sessionId)
          .maybeSingle(),
      ]);
      if (active) {
        setMessages(data || []);
        setSessionReview(revData || null);
      }
    };
    loadMessages();

    const chatChannel = supabase
      .channel(`chat_${sessionId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "chats", filter: `transaction_id=eq.${sessionId}` },
        (payload) => {
          setMessages((prev) => (prev.some((m) => m.id === payload.new.id) ? prev : [...prev, payload.new]));
        }
      )
      .on(
        "postgres_changes",
        { event: "DELETE", schema: "public", table: "chats", filter: `transaction_id=eq.${sessionId}` },
        (payload) => {
          setMessages((prev) => prev.filter((m) => m.id !== payload.old.id));
        }
      )
      .subscribe();

    const trxChannel = supabase
      .channel(`trx_${sessionId}`)
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "transactions", filter: `id=eq.${sessionId}` },
        (payload) => {
          setCurrentSession((prev) => (prev && prev.id === payload.new.id ? { ...prev, ...payload.new } : prev));
          setActiveSessions((prev) => prev.map((s) => (s.id === payload.new.id ? { ...s, ...payload.new } : s)));
          if (payload.new.session_status === "ACTIVE" || payload.new.session_status === "EXTENDED") {
            setTimeLeft((payload.new.duration_minutes || 60) * 60);
          }
        }
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(chatChannel);
      supabase.removeChannel(trxChannel);
    };
  }, [currentSession?.id]);

  useEffect(() => {
    const sessionId = currentSession?.id;
    const status = currentSession?.session_status;
    if (!sessionId || (status !== "ACTIVE" && status !== "EXTENDED")) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          supabase.from("transactions").update({ session_status: "EXPIRED" }).eq("id", sessionId).then(() => {
            setCurrentSession((curr) => (curr && curr.id === sessionId ? { ...curr, session_status: "EXPIRED" } : curr));
          });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [currentSession?.session_status, currentSession?.id]);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const mentorIsReady = currentSession
    ? messages.some((m) => m.sender_id === currentSession.merchant_id && m.message?.toLowerCase().includes("siap"))
    : false;

  const sendMessage = async (text) => {
    if (!text.trim() || !currentSession || !currentUser) return;
    const tempId = `temp-${crypto.randomUUID()}`;
    const optimisticMsg = {
      id: tempId,
      transaction_id: currentSession.id,
      sender_id: currentUser.id,
      message: text.trim(),
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimisticMsg]);

    const { data, error } = await supabase
      .from("chats")
      .insert([
        {
          transaction_id: currentSession.id,
          sender_id: currentUser.id,
          message: text.trim(),
        },
      ])
      .select()
      .single();

    if (error) {
      setMessages((prev) => prev.filter((m) => m.id !== tempId));
      showToast("Pesan gagal terkirim: " + error.message);
      return;
    }
    setMessages((prev) => prev.map((m) => (m.id === tempId ? data : m)));
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    const text = inputText;
    setInputText("");
    await sendMessage(text);
  };

  const uploadChatMedia = async (fileOrBlob, fileName) => {
    if (!currentSession || !currentUser) return null;
    const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
    const filePath = `${currentSession.id}/${crypto.randomUUID()}_${safeName}`;
    const { error } = await supabase.storage.from("chat_attachments").upload(filePath, fileOrBlob);
    if (error) {
      showToast("Gagal mengunggah file: " + error.message);
      return null;
    }
    const { data: { publicUrl } } = supabase.storage.from("chat_attachments").getPublicUrl(filePath);
    return publicUrl;
  };

  const handleChatFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      showToast("Ukuran file maksimal 10MB.");
      return;
    }
    setIsUploadingMedia(true);
    const url = await uploadChatMedia(file, file.name);
    if (url) {
      await sendMessage(`[FILE]|${file.name}|${url}`);
    }
    setIsUploadingMedia(false);
  };

  const handleToggleVoiceRecord = async () => {
    if (!isRecordingVoice) {
      if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
        showToast("Browser tidak mendukung perekaman audio.");
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const recorder = new MediaRecorder(stream);
        audioChunksRef.current = [];
        recorder.ondataavailable = (ev) => {
          if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
        };
        recorder.onstop = async () => {
          stream.getTracks().forEach((t) => t.stop());
          const blob = new Blob(audioChunksRef.current, { type: "audio/webm" });
          if (blob.size === 0) return;
          setIsUploadingMedia(true);
          const url = await uploadChatMedia(blob, "voice_note.webm");
          if (url) {
            await sendMessage(`[AUDIO]|Voice Note|${url}`);
          }
          setIsUploadingMedia(false);
        };
        mediaRecorderRef.current = recorder;
        recorder.start();
        setIsRecordingVoice(true);
        showToast("Merekam audio... Klik mikrofon lagi untuk mengirim.");
      } catch {
        showToast("Izin mikrofon ditolak atau tidak tersedia.");
      }
    } else {
      mediaRecorderRef.current?.stop();
      setIsRecordingVoice(false);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!currentSession || !currentUser || currentSession.isMentorSide) return;
    setIsSubmittingReview(true);
    const { data, error } = await supabase
      .from("reviews")
      .insert([
        {
          transaction_id: currentSession.id,
          student_id: currentUser.id,
          merchant_id: currentSession.merchant_id,
          rating: reviewForm.rating,
          comment: reviewForm.comment.trim(),
        },
      ])
      .select("id, rating, comment")
      .single();

    if (error) {
      showToast("Gagal mengirim ulasan: " + error.message);
    } else {
      setSessionReview(data);
      setShowReviewModal(false);
      showToast("Terima kasih! Ulasan mentor berhasil dikirim.");
    }
    setIsSubmittingReview(false);
  };

  const handleDeleteMessage = async (msg) => {
    if (String(msg.id).startsWith("temp-")) return;
    if (!window.confirm("Hapus pesan ini?")) return;

    const backup = messages;
    setMessages((prev) => prev.filter((m) => m.id !== msg.id));

    const { error } = await supabase.from("chats").delete().eq("id", msg.id);
    if (error) {
      showToast("Gagal menghapus pesan: " + error.message);
      setMessages(backup);
    }
  };

  const handleStartSession = async () => {
    if (currentSession.isMentorSide) return;
    const { error } = await supabase.from("transactions").update({ session_status: "ACTIVE" }).eq("id", currentSession.id);
    if (!error) {
      setCurrentSession((prev) => ({ ...prev, session_status: "ACTIVE" }));
      setTimeLeft(currentSession.duration_minutes * 60);
      showToast("Sesi bimbingan dimulai!");
    }
  };

  const handleFinishSession = async () => {
    if (!window.confirm("Apakah Anda yakin ingin mengakhiri sesi bimbingan ini sekarang?")) return;
    await supabase.from("transactions").update({ session_status: "FINISHED" }).eq("id", currentSession.id);
    setCurrentSession((prev) => ({ ...prev, session_status: "FINISHED" }));
    showToast("Sesi bimbingan selesai.");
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

      const { error } = await supabase
        .from("transactions")
        .update({ session_status: "EXTENDED", duration_minutes: minutes })
        .eq("id", currentSession.id);
      if (error) throw error;

      await supabase.from("transaction_extensions").insert([
        { transaction_id: currentSession.id, minutes, amount: cost, simulated: result.simulated },
      ]);

      await sendMessage(`⏱️ Sesi diperpanjang ${minutes} menit (Rp ${cost.toLocaleString("id-ID")}).`);
      setCurrentSession((prev) => ({ ...prev, session_status: "EXTENDED", duration_minutes: minutes }));
      setTimeLeft(minutes * 60);
      setShowExtendModal(false);
      showToast(`Sesi berhasil diperpanjang ${minutes} menit.`);
    } catch (err) {
      if (err.message !== "Pembayaran dibatalkan.") showToast("Gagal memperpanjang sesi: " + err.message);
    } finally {
      setIsExtending(false);
    }
  };

  const formatTimer = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  if (isLoadingSessions) {
    return <ChatSkeleton />;
  }

  if (activeSessions.length === 0) {
    return (
      <div className="view--app flex flex-col items-center justify-center text-center py-12">
        <div className="bg-bimbingin-card border-[1.5px] border-bimbingin-dark/20 rounded-[18px] p-10 max-w-md w-full flex flex-col items-center gap-4 shadow-sm">
          <MessageCircle size={48} className="text-bimbingin-dark" />
          <h3 className="font-display text-2xl text-bimbingin-dark">Belum Ada Sesi Aktif</h3>
          <p className="text-sm text-bimbingin-muted">Lakukan pemesanan terlebih dahulu melalui menu Cari Mentor.</p>
          <a href="/app/search" className="btn-pill-primary text-lg">
            Cari Mentor
          </a>
        </div>
      </div>
    );
  }

  const isWaiting = currentSession?.session_status === "WAITING";
  const isFinished = currentSession?.session_status === "FINISHED";
  const isExpired = currentSession?.session_status === "EXPIRED";
  const isRunning = currentSession?.session_status === "ACTIVE" || currentSession?.session_status === "EXTENDED";

  return (
    <div className="view--chat">
      {/* Top Session Switcher + Status Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <button
          type="button"
          onClick={() => setIsMobileListOpen((v) => !v)}
          className="md:hidden px-3 py-1.5 rounded-full border-2 border-bimbingin-dark bg-bimbingin-card text-xs font-bold text-bimbingin-dark"
        >
          {isMobileListOpen ? "Tutup Daftar Sesi" : `Daftar Sesi (${activeSessions.length})`}
        </button>

        <div className="flex items-center gap-2 flex-wrap ml-auto">
          {currentSession && <StatusBadge status={currentSession.session_status} />}

          {isRunning && (
            <>
              <div className="px-3 py-1 bg-red-50 text-[#E02424] rounded-full font-extrabold text-xs flex items-center gap-1.5 border border-red-200">
                <Clock size={13} className="animate-pulse-soft" /> {formatTimer(timeLeft)}
              </div>
              <Button variant="dangerSolid" size="xs" onClick={handleFinishSession}>
                <Square size={12} /> Akhiri
              </Button>
            </>
          )}

          {isExpired && (
            <div className="flex gap-2">
              {!currentSession.isMentorSide && (
                <Button variant="mustard" size="xs" onClick={() => setShowExtendModal(true)}>
                  <TimerReset size={12} /> Perpanjang
                </Button>
              )}
              <Button variant="ghost" size="xs" onClick={handleFinishSession}>
                Selesaikan
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Main Split: Session List + Chat Stage */}
      <div className="flex-1 flex flex-col md:flex-row gap-4 min-h-[60vh]">
        {/* Session Sidebar */}
        <aside
          className={`w-full md:w-72 bg-bimbingin-card border-[1.5px] border-bimbingin-dark/20 rounded-[18px] p-3.5 flex flex-col gap-2 shrink-0 shadow-sm ${
            isMobileListOpen ? "flex" : "hidden md:flex"
          }`}
        >
          <h3 className="font-display text-lg text-bimbingin-dark px-2">Sesi Bimbingan</h3>
          <div className="flex flex-col gap-2 overflow-y-auto scroll-area max-h-[52vh]">
            {activeSessions.map((sess) => {
              const name =
                (!sess.isMentorSide && sess.mentorTitle) ||
                sess.otherPartyProfile?.full_name ||
                (sess.isMentorSide ? "Mahasiswa" : "Mentor");
              const isSelected = currentSession?.id === sess.id;
              return (
                <button
                  key={sess.id}
                  type="button"
                  onClick={() => {
                    setCurrentSession(sess);
                    if (sess.session_status === "ACTIVE" || sess.session_status === "EXTENDED") {
                      setTimeLeft((sess.duration_minutes || 60) * 60);
                    }
                    setIsMobileListOpen(false);
                  }}
                  className={`w-full text-left p-3 rounded-2xl transition-all flex items-center gap-3 border-2 ${
                    isSelected
                      ? "bg-bimbingin-dark text-bimbingin-beige border-bimbingin-dark shadow-sm"
                      : "bg-bimbingin-input text-bimbingin-dark border-transparent hover:border-bimbingin-dark/40"
                  }`}
                >
                  <Avatar
                    url={sess.otherPartyProfile?.avatar_url}
                    name={name}
                    size="xs"
                    className={isSelected ? "!bg-bimbingin-mustard !text-bimbingin-dark" : ""}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-xs truncate">{name}</span>
                      {sess.isMentorSide && (
                        <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-bimbingin-mustard text-bimbingin-dark uppercase">
                          Mentor
                        </span>
                      )}
                    </div>
                    <p className={`text-[11px] truncate ${isSelected ? "text-bimbingin-beige/80" : "text-bimbingin-muted"}`}>
                      {sess.schedule_date} • {sess.schedule_time}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Chat Stage */}
        {currentSession && (
          <div className="flex-1 flex flex-col justify-between bg-bimbingin-card/80 border-[1.5px] border-bimbingin-dark/20 rounded-[18px] p-4 min-h-[58vh] shadow-sm">
            {/* Banner Status WAITING / EXPIRED */}
            {isExpired && (
              <div className="mb-3 px-4 py-2.5 bg-amber-50 border-2 border-amber-300 text-amber-800 rounded-2xl text-xs font-bold flex items-center gap-2">
                <AlertTriangle size={16} className="shrink-0" />
                {currentSession.isMentorSide
                  ? "Waktu bimbingan telah habis. Menunggu mahasiswa memperpanjang atau menyelesaikan sesi."
                  : "Waktu bimbingan telah habis. Perpanjang sesi untuk melanjutkan bimbingan."}
              </div>
            )}

            {isWaiting && (
              <div className="mb-3 p-4 rounded-2xl bg-bimbingin-panel border-2 border-bimbingin-dark/30 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-bimbingin-dark text-bimbingin-mustard flex items-center justify-center shrink-0">
                    <Clock size={22} />
                  </div>
                  <div>
                    <p className="font-display text-lg text-bimbingin-dark leading-tight">Sesi belum dimulai</p>
                    <p className="text-xs text-bimbingin-muted">
                      {currentSession.isMentorSide
                        ? "Konfirmasi kesiapan agar mahasiswa dapat memulai timer sesi."
                        : mentorIsReady
                          ? "Mentor sudah siap! Klik Mulai Bimbingan untuk mengaktifkan sesi."
                          : "Kirim pesan kesiapan lalu tunggu konfirmasi mentor."}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {!currentSession.isMentorSide && (
                    <Button variant="secondary" size="xs" onClick={() => sendMessage(QUICK_STUDENT_MSG)}>
                      <HelpCircle size={13} /> Tanya Kesiapan
                    </Button>
                  )}
                  {currentSession.isMentorSide && (
                    <Button variant="mustard" size="xs" onClick={() => sendMessage(QUICK_MENTOR_MSG)}>
                      <ThumbsUp size={13} /> Baik, Saya Siap
                    </Button>
                  )}
                  {!currentSession.isMentorSide && mentorIsReady && (
                    <Button variant="emerald" size="xs" onClick={handleStartSession} className="animate-pulse-soft">
                      <Play size={13} /> Mulai Bimbingan
                    </Button>
                  )}
                </div>
              </div>
            )}

            {/* Chat Messages */}
            <div className="flex-1 flex flex-col gap-3 overflow-y-auto scroll-area pr-1 max-h-[50vh]">
              {messages.map((msg) => {
                const isMe = currentUser && msg.sender_id === currentUser.id;
                const isPending = String(msg.id).startsWith("temp-");
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isMe ? "items-end" : "items-start"} group`}
                  >
                    <div
                      className={`chat-bubble ${isMe ? "chat-bubble--outgoing" : "chat-bubble--incoming"} ${
                        isPending ? "opacity-60" : ""
                      }`}
                    >
                      {msg.message?.startsWith("[FILE]|") ? (
                        (() => {
                          const [, fileName, fileUrl] = msg.message.split("|");
                          return (
                            <a
                              href={fileUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="flex items-center gap-2.5 underline font-semibold break-all"
                            >
                              <FileText size={18} className="shrink-0" />
                              <span>{fileName || "Lampiran Berkas"}</span>
                              <Download size={15} className="shrink-0" />
                            </a>
                          );
                        })()
                      ) : msg.message?.startsWith("[AUDIO]|") ? (
                        (() => {
                          const [, label, audioUrl] = msg.message.split("|");
                          return (
                            <div className="space-y-1">
                              <span className="text-xs font-bold block opacity-85">{label || "Pesan Suara"}</span>
                              <audio controls src={audioUrl} className="max-w-[230px] h-9" />
                            </div>
                          );
                        })()
                      ) : (
                        <span>{msg.message}</span>
                      )}
                      <span className="block text-[11px] opacity-75 mt-1">
                        {isPending
                          ? "Mengirim..."
                          : new Date(msg.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </div>
                    {isMe && !isPending && (
                      <button
                        type="button"
                        onClick={() => handleDeleteMessage(msg)}
                        className="opacity-0 group-hover:opacity-100 text-xs text-bimbingin-muted hover:text-[#E02424] mt-1 px-1 flex items-center gap-1 transition-opacity"
                        title="Hapus pesan"
                      >
                        <Trash2 size={12} /> Hapus
                      </button>
                    )}
                  </div>
                );
              })}
              <div ref={chatBottomRef} />
            </div>

            {/* Composer atau Pill Sesi Selesai + Rating Pasca-Sesi */}
            {isFinished ? (
              <div className="mt-4 flex flex-col items-center gap-3">
                <div className="session-ended-pill">Sesi sudah selesai</div>
                {!currentSession.isMentorSide && (
                  sessionReview ? (
                    <div className="px-4 py-2 rounded-2xl bg-bimbingin-mustard/20 border border-bimbingin-mustard/50 text-xs font-bold text-bimbingin-espresso">
                      Ulasanmu: {"★".repeat(sessionReview.rating)} {sessionReview.comment ? `— "${sessionReview.comment}"` : ""}
                    </div>
                  ) : (
                    <Button variant="mustard" size="sm" onClick={() => setShowReviewModal(true)}>
                      <Star size={15} /> Beri Ulasan Mentor
                    </Button>
                  )
                )}
              </div>
            ) : (
              <form onSubmit={handleSendMessage} className="mt-4 flex items-center gap-2">
                <input
                  ref={chatFileInputRef}
                  type="file"
                  accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
                  onChange={handleChatFileChange}
                  className="hidden"
                />
                <div className="chat-input-pill">
                  <button
                    type="button"
                    disabled={isUploadingMedia}
                    onClick={() => chatFileInputRef.current?.click()}
                    className="text-bimbingin-dark hover:opacity-75 p-1 disabled:opacity-40"
                    title="Lampirkan Berkas (PDF/DOC/Gambar)"
                  >
                    <Paperclip size={20} />
                  </button>
                  <input
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder={
                      isUploadingMedia
                        ? "Mengunggah media..."
                        : isWaiting
                          ? "tunggu sesi dimulai yaa... atau kirim pesan persiapan"
                          : "Ketik Pesan..."
                    }
                  />
                  <button type="submit" disabled={isUploadingMedia} className="chat-send-btn" aria-label="Kirim pesan" title="Kirim">
                    <Send size={18} />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={isUploadingMedia}
                  onClick={handleToggleVoiceRecord}
                  className={`mic-circle-btn ${isRecordingVoice ? "recording" : ""}`}
                  aria-label="Pesan Suara"
                  title="Rekam Pesan Suara"
                >
                  <Mic size={22} />
                </button>
              </form>
            )}
          </div>
        )}
      </div>

      {/* Modal Perpanjang Sesi */}
      {showExtendModal && currentSession && (
        <Modal onClose={() => !isExtending && setShowExtendModal(false)} maxWidth="max-w-md">
          <h3 className="font-display text-2xl text-bimbingin-dark mb-1">Perpanjang Waktu Bimbingan</h3>
          <p className="text-xs text-bimbingin-muted mb-5">
            Lanjutkan sesi bersama {currentSession.mentorTitle || currentSession.otherPartyProfile?.full_name || "mentor Anda"}
          </p>
          <div className="flex flex-col gap-3">
            {[30, 60].map((min) => {
              const cost = ((currentSession.mentorHourlyRate || 0) * min) / 60;
              return (
                <button
                  key={min}
                  type="button"
                  disabled={isExtending}
                  onClick={() => handleConfirmExtend(min)}
                  className="w-full flex justify-between items-center p-4 border-2 border-bimbingin-dark rounded-2xl bg-bimbingin-input hover:bg-bimbingin-dark hover:text-bimbingin-mustard transition-all font-bold disabled:opacity-50"
                >
                  <span>{min} Menit</span>
                  <span>{formatRupiah(cost)}</span>
                </button>
              );
            })}
          </div>
        </Modal>
      )}

      {/* Modal Ulasan Pasca-Sesi */}
      {showReviewModal && currentSession && (
        <Modal onClose={() => !isSubmittingReview && setShowReviewModal(false)} maxWidth="max-w-md">
          <h3 className="font-display text-2xl text-bimbingin-dark mb-1">Beri Ulasan Mentor</h3>
          <p className="text-xs text-bimbingin-muted mb-4">
            Bagikan pengalaman bimbinganmu bersama {currentSession.mentorTitle || currentSession.otherPartyProfile?.full_name || "Mentor"}
          </p>
          <form onSubmit={handleSubmitReview} className="space-y-4">
            <div className="flex items-center justify-center gap-2 py-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setReviewForm((f) => ({ ...f, rating: star }))}
                  className={`text-3xl transition-transform hover:scale-110 ${
                    star <= reviewForm.rating ? "text-bimbingin-mustard" : "text-bimbingin-dark/20"
                  }`}
                  aria-label={`${star} bintang`}
                >
                  ★
                </button>
              ))}
            </div>
            <FormField
              label="Komentar (Opsional)"
              type="text"
              placeholder="Contoh: Penjelasannya sangat jelas dan terstruktur!"
              value={reviewForm.comment}
              onChange={(e) => setReviewForm((f) => ({ ...f, comment: e.target.value }))}
            />
            <button type="submit" disabled={isSubmittingReview} className="btn-pill-primary w-full">
              {isSubmittingReview ? "Mengirim..." : "Kirim Ulasan"}
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
};

// ==========================================
// 4. DASHBOARD HISTORY (HISTORI SESI + EMPTY STATE SVG DARI DEMO)
// ==========================================
export const DashHistory = () => {
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from("transactions")
        .select("*")
        .or(`student_id.eq.${user.id},merchant_id.eq.${user.id}`)
        .order("created_at", { ascending: false });

      if (error || !data) {
        setHistory([]);
        setIsLoading(false);
        return;
      }

      const otherPartyIds = [...new Set(data.map((h) => (h.student_id === user.id ? h.merchant_id : h.student_id)))];
      const safeIds = otherPartyIds.length ? otherPartyIds : ["00000000-0000-0000-0000-000000000000"];

      const [{ data: profilesData }, { data: merchantsData }] = await Promise.all([
        supabase.from("profiles").select("id, full_name, major, avatar_url").in("id", safeIds),
        supabase.from("merchants").select("id, full_name_with_title, specialization").in("id", safeIds),
      ]);

      const formattedHistory = data.map((h) => {
        const isMentorSide = h.merchant_id === user.id;
        const otherId = isMentorSide ? h.student_id : h.merchant_id;
        const otherProfile = profilesData?.find((p) => p.id === otherId);
        const otherMerchant = merchantsData?.find((m) => m.id === otherId);
        return {
          ...h,
          isMentorSide,
          otherPartyName: (!isMentorSide && otherMerchant?.full_name_with_title) || otherProfile?.full_name,
          otherPartyMajor: (!isMentorSide && otherMerchant?.specialization) || otherProfile?.major || "Akademik",
          otherPartyAvatar: otherProfile?.avatar_url,
        };
      });

      setHistory(formattedHistory);
      setIsLoading(false);
    };
    fetchHistory();
  }, []);

  return (
    <div className="view--app">
      <div className="flex items-center justify-between flex-wrap gap-3 mb-6">
        <h2 className="font-display text-3xl text-bimbingin-dark">Histori Sesi Mentoring</h2>
        <span className="px-4 py-1 rounded-full bg-bimbingin-card border-2 border-bimbingin-dark text-xs font-bold text-bimbingin-dark">
          {history.length} Sesi Tercatat
        </span>
      </div>

      {isLoading ? (
        <HistorySkeleton />
      ) : history.length === 0 ? (
        <div className="py-12 px-4 flex flex-col items-center justify-center text-center gap-5 animate-fade-in">
          <svg viewBox="0 0 260 210" width="220" height="178" aria-hidden="true">
            <circle cx="130" cy="105" r="82" fill="#AE935C" opacity="0.24" />
            <rect x="70" y="54" width="120" height="96" rx="18" fill="#123F36" />
            <rect x="84" y="70" width="92" height="12" rx="6" fill="#E6DAC4" opacity="0.85" />
            <rect x="84" y="92" width="66" height="10" rx="5" fill="#AE935C" />
            <circle cx="176" cy="144" r="28" fill="#E6DAC4" stroke="#123F36" strokeWidth="5" />
            <path d="M176 132 v14 M176 154 h.01" stroke="#123F36" strokeWidth="4" strokeLinecap="round" />
          </svg>
          <button
            type="button"
            onClick={() => navigate("/app/search")}
            className="btn-pill-primary btn-pill-primary--lg"
          >
            Belum Ada Sesi
          </button>
          <p className="text-sm text-bimbingin-muted max-w-md">
            Kamu belum memiliki sesi aktif atau riwayat bimbingan. Klik tombol di atas untuk mencari mentor pilihanmu!
          </p>
        </div>
      ) : (
        <div className="history-stack">
          {history.map((item) => (
            <article key={item.id} className="history-card animate-fade-in-up">
              <div className="flex items-center gap-4 sm:gap-6">
                <Avatar url={item.otherPartyAvatar} name={item.otherPartyName} size="lg" />
                <div>
                  <div className="flex items-center flex-wrap gap-2 mb-1">
                    <h3 className="font-display text-xl sm:text-2xl text-bimbingin-dark">
                      {item.otherPartyName || "Pengguna bimbingin.co"}
                    </h3>
                    <StatusBadge status={item.session_status} />
                    {item.isMentorSide && (
                      <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-bimbingin-mustard/30 text-bimbingin-espresso uppercase">
                        Sebagai Mentor
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-bimbingin-muted">{item.otherPartyMajor}</p>
                  <p className="text-sm font-semibold text-bimbingin-dark mt-0.5">
                    {item.duration_minutes} Menit • {item.schedule_date} ({item.schedule_time}) — {formatRupiah(item.amount)}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate(`/app/chat?sessionId=${item.id}`)}
                className="btn-history-chat shrink-0"
              >
                Lihat Histori Chat
              </button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

// ==========================================
// 5. DASHBOARD PROFILE (PROFIL + EDIT + 3-STEP PENDAFTARAN MENTOR + WAIT VERIFY)
// ==========================================
export const DashProfile = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [profile, setProfile] = useState(null);
  const [merchantData, setMerchantData] = useState(null);
  const [view, setView] = useState("menu"); // 'menu' | 'edit_profile' | 'register_mentor'
  const [mentorStep, setMentorStep] = useState(1);
  const [isLoading, setIsLoading] = useState(true);

  const [editForm, setEditForm] = useState({
    full_name: "", phone: "", birth_date: "", address: "",
    gender: "Laki-laki", university: "", fakultas: "", major: "", semester: "1",
  });
  const [profileErrors, setProfileErrors] = useState({});
  const [shakeKey, setShakeKey] = useState(0);

  const [mentorForm, setMentorForm] = useState({
    full_name_with_title: "", specialization: "", channel: "All media", bio: "", hourly_rate: "",
  });
  const [files, setFiles] = useState({ ktp: null, cert: null });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // State jadwal slot mentor & pencairan dana
  const [mySlots, setMySlots] = useState([]);
  const [showSlotModal, setShowSlotModal] = useState(false);
  const [isSavingSlots, setIsSavingSlots] = useState(false);

  const [payouts, setPayouts] = useState([]);
  const [netEarnings, setNetEarnings] = useState(0);
  const [showPayoutModal, setShowPayoutModal] = useState(false);
  const [payoutForm, setPayoutForm] = useState({
    amount: "",
    bank_name: "Bank Mandiri",
    account_number: "",
    account_name: "",
  });
  const [isRequestingPayout, setIsRequestingPayout] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data: pData } = await supabase.from("profiles").select("*").eq("id", user.id).single();
      if (pData) {
        setProfile({ ...pData, email: user.email });
        setEditForm({
          full_name: pData.full_name || "", phone: pData.phone || "", birth_date: pData.birth_date || "",
          address: pData.address || "", gender: pData.gender || "Laki-laki", university: pData.university || "",
          fakultas: pData.fakultas || "", major: pData.major || "", semester: pData.semester || "1",
        });
      }
      const { data: mData } = await supabase.from("merchants").select("*").eq("id", user.id).maybeSingle();
      if (mData) {
        setMerchantData(mData);
        setMentorForm({
          full_name_with_title: mData.full_name_with_title || "",
          specialization: mData.specialization || "",
          channel: extractMentorChannel(mData),
          bio: mData.bio || "",
          hourly_rate: mData.hourly_rate || "",
        });

        if (mData.is_verified) {
          const [{ data: slotData }, { data: trxData }, { data: payoutData }] = await Promise.all([
            supabase.from("mentor_slots").select("day_of_week, slot_time, is_available").eq("merchant_id", user.id),
            supabase.from("transactions").select("amount").eq("merchant_id", user.id),
            supabase.from("mentor_payouts").select("*").eq("merchant_id", user.id).order("created_at", { ascending: false }),
          ]);
          setMySlots(slotData || []);
          const gross = (trxData || []).reduce((acc, t) => acc + (Number(t.amount) || 0), 0);
          setNetEarnings(Math.round(gross * 0.9));
          setPayouts(payoutData || []);
        }
      }
      setIsLoading(false);
    };
    fetchData();
  }, []);

  const uploadFile = async (file, pathFolder, bucket = "bimbingin_assets") => {
    if (!file || !profile?.id) return null;
    const fileExt = file.name.split(".").pop();
    const fileName = `${profile.id}_${Math.random().toString(36).slice(2)}.${fileExt}`;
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

    const errors = {};
    if (!editForm.full_name.trim()) errors.full_name = "Nama lengkap wajib diisi.";
    if (!editForm.birth_date) errors.birth_date = "Tanggal lahir wajib diisi sebelum menyimpan profil.";
    if (!editForm.university.trim()) errors.university = "Nama universitas wajib diisi.";

    if (Object.keys(errors).length > 0) {
      setProfileErrors(errors);
      setShakeKey((k) => k + 1);
      if (errors.birth_date) {
        showToast("Mohon lengkapi Tanggal Lahir Anda terlebih dahulu.");
      } else {
        showToast("Mohon lengkapi kolom yang ditandai merah.");
      }
      return;
    }

    setProfileErrors({});
    setIsSubmitting(true);
    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: editForm.full_name,
        phone: editForm.phone,
        birth_date: editForm.birth_date,
        address: editForm.address,
        gender: editForm.gender,
        university: editForm.university,
        fakultas: editForm.fakultas,
        major: editForm.major,
        semester: parseInt(editForm.semester, 10) || 1,
      })
      .eq("id", profile.id);

    if (!error) {
      setProfile({ ...profile, ...editForm });
      setView("menu");
      showToast("Profil berhasil diperbarui.");
    } else {
      showToast("Gagal update: " + error.message);
    }
    setIsSubmitting(false);
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file || !profile?.id) return;
    if (file.size > 2000000) return showToast("Maksimal ukuran foto adalah 2MB!");
    setIsSubmitting(true);
    const photoUrl = await uploadFile(file, "avatars", "avatars");

    if (photoUrl) {
      const { error } = await supabase.from("profiles").update({ avatar_url: photoUrl }).eq("id", profile.id);
      if (!error) {
        setProfile((prev) => ({ ...prev, avatar_url: photoUrl }));
        showToast("Foto profil diperbarui.");
      }
    } else {
      showToast("Gagal mengunggah foto. Pastikan bucket 'avatars' sudah tersedia.");
    }
    setIsSubmitting(false);
  };

  const handleRemovePhoto = async () => {
    if (!profile?.id) return;
    if (window.confirm("Hapus foto profil?")) {
      const { error } = await supabase.from("profiles").update({ avatar_url: null }).eq("id", profile.id);
      if (!error) {
        setProfile((prev) => ({ ...prev, avatar_url: null }));
        showToast("Foto profil dihapus.");
      }
    }
  };

  const handleToggleLapak = async () => {
    if (!profile?.id || !merchantData) return;
    const newState = !merchantData.is_open;
    const { error } = await supabase.from("merchants").update({ is_open: newState }).eq("id", profile.id);
    if (!error) {
      setMerchantData({ ...merchantData, is_open: newState });
      showToast(newState ? "Lapak mentor dibuka." : "Lapak mentor ditutup.");
    }
  };

  const handleSubmitMentor = async (e) => {
    e.preventDefault();
    if (!merchantData && (!files.ktp || !files.cert)) {
      showToast("Mohon unggah file KTP dan Sertifikat/Transkrip untuk pengajuan pertama.");
      return;
    }

    setIsSubmitting(true);
    let ktpUrl = merchantData?.ktp_url;
    let certUrl = merchantData?.certificate_url;

    if (files.ktp) ktpUrl = await uploadFile(files.ktp, "ktp", "bimbingin_assets");
    if (files.cert) certUrl = await uploadFile(files.cert, "certificates", "bimbingin_assets");

    const payload = {
      id: profile.id,
      full_name_with_title: mentorForm.full_name_with_title,
      specialization: mentorForm.specialization,
      bio: mentorForm.bio,
      hourly_rate: parseInt(mentorForm.hourly_rate, 10) || 50000,
      is_open: true,
      session_media: mentorForm.channel,
      schedule_days: buildScheduleDaysWithChannel(mentorForm.channel),
      schedule_hours: "09:00-17:00",
    };

    if (ktpUrl) payload.ktp_url = ktpUrl;
    if (certUrl) payload.certificate_url = certUrl;
    if (merchantData?.is_verified !== true) payload.is_verified = false;

    let { error } = await supabase.from("merchants").upsert(payload);
    if (error && error.message?.includes("session_media")) {
      const fallbackPayload = { ...payload };
      delete fallbackPayload.session_media;
      ({ error } = await supabase.from("merchants").upsert(fallbackPayload));
    }

    if (!error) {
      setMerchantData({ ...merchantData, ...payload });
      setView("menu");
      showToast("Pengajuan mentor berhasil diperbarui!");
    } else {
      showToast("Gagal mengirim pengajuan: " + error.message);
    }
    setIsSubmitting(false);
  };

  const committedPayouts = payouts
    .filter((p) => p.status === "APPROVED" || p.status === "PENDING")
    .reduce((acc, p) => acc + (Number(p.amount) || 0), 0);
  const availableBalance = Math.max(0, netEarnings - committedPayouts);

  const isSlotEnabled = (day, time) => {
    const found = mySlots.find((s) => s.day_of_week === day && s.slot_time === time);
    return found ? found.is_available : false;
  };

  const toggleMySlot = (day, time) => {
    setMySlots((prev) => {
      const idx = prev.findIndex((s) => s.day_of_week === day && s.slot_time === time);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], is_available: !copy[idx].is_available };
        return copy;
      }
      return [...prev, { day_of_week: day, slot_time: time, is_available: true }];
    });
  };

  const handleSaveSlots = async () => {
    if (!profile?.id) return;
    setIsSavingSlots(true);
    const rows = mySlots.map((s) => ({
      merchant_id: profile.id,
      day_of_week: s.day_of_week,
      slot_time: s.slot_time,
      is_available: s.is_available,
    }));
    if (rows.length > 0) {
      const { error } = await supabase
        .from("mentor_slots")
        .upsert(rows, { onConflict: "merchant_id,day_of_week,slot_time" });
      if (error) {
        showToast("Gagal menyimpan jadwal: " + error.message);
        setIsSavingSlots(false);
        return;
      }
    }
    setIsSavingSlots(false);
    setShowSlotModal(false);
    showToast("Jadwal ketersediaan mentor berhasil disimpan!");
  };

  const handleRequestPayout = async (e) => {
    e.preventDefault();
    if (!profile?.id) return;
    const reqAmount = parseInt(payoutForm.amount, 10) || 0;
    if (reqAmount < 10000) {
      showToast("Minimal pencairan dana adalah Rp 10.000.");
      return;
    }
    if (reqAmount > availableBalance) {
      showToast("Nominal melebihi saldo tersedia.");
      return;
    }
    if (!payoutForm.account_number.trim() || !payoutForm.account_name.trim()) {
      showToast("Lengkapi nomor rekening dan nama pemilik rekening.");
      return;
    }

    setIsRequestingPayout(true);
    const { data, error } = await supabase
      .from("mentor_payouts")
      .insert([
        {
          merchant_id: profile.id,
          amount: reqAmount,
          bank_name: payoutForm.bank_name,
          account_number: payoutForm.account_number.trim(),
          account_name: payoutForm.account_name.trim(),
          status: "PENDING",
        },
      ])
      .select()
      .single();

    if (error) {
      showToast("Gagal mengajukan pencairan: " + error.message);
    } else {
      setPayouts((prev) => [data, ...prev]);
      setPayoutForm((f) => ({ ...f, amount: "" }));
      showToast("Permintaan pencairan dana berhasil dikirim ke Admin!");
    }
    setIsRequestingPayout(false);
  };

  const handleLogout = async () => {
    if (window.confirm("Yakin ingin keluar?")) {
      await supabase.auth.signOut();
      navigate("/login");
    }
  };

  if (isLoading) {
    return <ProfileSkeleton />;
  }

  // ---------------- VIEW: EDIT PROFIL ----------------
  if (view === "edit_profile") {
    return (
      <div className="view--app">
        <div className="auth-card max-w-2xl mx-auto animate-scale-in">
          <div className="auth-card__header flex items-center justify-between px-6">
            <button type="button" onClick={() => setView("menu")} className="back-pill-btn back-pill-btn--light">
              <ArrowLeft size={16} /> Kembali
            </button>
            <h2>Edit Data Profil</h2>
            <span className="w-16" />
          </div>

          <div className="auth-card__body">
            <div className="flex flex-col sm:flex-row items-center gap-5 p-4 rounded-2xl bg-bimbingin-input border border-bimbingin-dark/20">
              <Avatar url={profile?.avatar_url} name={profile?.full_name} size="lg" />
              <div className="flex flex-col gap-2">
                <label className="px-4 py-2 bg-bimbingin-dark text-bimbingin-mustard text-center rounded-full text-xs font-bold cursor-pointer hover:bg-bimbingin-teal transition-colors">
                  {isSubmitting ? "Mengunggah..." : "Ganti Foto Profil (Max 2MB)"}
                  <input type="file" accept="image/*" disabled={isSubmitting} onChange={handlePhotoUpload} className="hidden" />
                </label>
                {profile?.avatar_url && (
                  <button
                    type="button"
                    onClick={handleRemovePhoto}
                    className="px-4 py-1.5 bg-red-50 text-[#E02424] rounded-full text-xs font-bold hover:bg-red-100"
                  >
                    Hapus Foto
                  </button>
                )}
              </div>
            </div>

            <form onSubmit={handleUpdateProfile} noValidate className="flex flex-col gap-3">
              <FormField label="Email (Hanya Baca)" type="email" disabled value={profile?.email || ""} />
              <FormField
                label="Nama Lengkap *"
                type="text"
                value={editForm.full_name}
                error={profileErrors.full_name}
                shakeKey={shakeKey}
                onChange={(e) => {
                  setEditForm({ ...editForm, full_name: e.target.value });
                  if (profileErrors.full_name) setProfileErrors((p) => ({ ...p, full_name: "" }));
                }}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <FormField label="Nomor Telepon" type="tel" value={editForm.phone} onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })} />
                <FormField
                  label="Tanggal Lahir *"
                  type="date"
                  value={editForm.birth_date}
                  error={profileErrors.birth_date}
                  shakeKey={shakeKey}
                  onChange={(e) => {
                    setEditForm({ ...editForm, birth_date: e.target.value });
                    if (profileErrors.birth_date) setProfileErrors((p) => ({ ...p, birth_date: "" }));
                  }}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <SelectField label="Jenis Kelamin" value={editForm.gender} onChange={(e) => setEditForm({ ...editForm, gender: e.target.value })}>
                  <option value="Laki-laki">Laki-laki</option>
                  <option value="Perempuan">Perempuan</option>
                </SelectField>
                <FormField label="Alamat Domisili" type="text" value={editForm.address} onChange={(e) => setEditForm({ ...editForm, address: e.target.value })} />
              </div>

              <FormField
                label="Universitas *"
                type="text"
                value={editForm.university}
                error={profileErrors.university}
                shakeKey={shakeKey}
                onChange={(e) => {
                  setEditForm({ ...editForm, university: e.target.value });
                  if (profileErrors.university) setProfileErrors((p) => ({ ...p, university: "" }));
                }}
              />

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <FormField label="Fakultas" type="text" value={editForm.fakultas} onChange={(e) => setEditForm({ ...editForm, fakultas: e.target.value })} />
                <FormField label="Program Studi" type="text" value={editForm.major} onChange={(e) => setEditForm({ ...editForm, major: e.target.value })} />
                <FormField label="Semester" type="number" min="1" max="14" value={editForm.semester} onChange={(e) => setEditForm({ ...editForm, semester: e.target.value })} />
              </div>

              <div className="flex items-center justify-center gap-3 mt-3">
                <button type="button" onClick={() => setView("menu")} className="btn-pill-secondary">
                  Batal
                </button>
                <button type="submit" disabled={isSubmitting} className="btn-pill-primary">
                  {isSubmitting ? "Menyimpan..." : "Simpan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // ---------------- VIEW: DAFTAR / UPDATE MENTOR (3 TAHAP DARI DEMO) ----------------
  if (view === "register_mentor") {
    return (
      <div className="view--app">
        <div className="auth-card max-w-2xl mx-auto animate-scale-in">
          <div className="auth-card__header">
            <div className="flex items-center justify-between">
              <button type="button" onClick={() => setView("menu")} className="back-pill-btn back-pill-btn--light">
                <ArrowLeft size={16} /> Kembali
              </button>
              <h2>{merchantData ? "Perbarui Data Mentor" : "Daftar Menjadi Mentor"}</h2>
              <span className="w-16" />
            </div>
            <div className="step-dots">
              {[1, 2, 3].map((s) => (
                <span key={s} className={`step-dot ${mentorStep >= s ? "active" : ""}`}>
                  {s}
                </span>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmitMentor} className="auth-card__body">
            {mentorStep === 1 && (
              <div className="flex flex-col gap-3">
                <FormField
                  label="Nama Lengkap & Gelar (Publik) *"
                  type="text"
                  required
                  placeholder="Contoh: Budi Santoso, S.Kom., M.T."
                  value={mentorForm.full_name_with_title}
                  onChange={(e) => setMentorForm({ ...mentorForm, full_name_with_title: e.target.value })}
                />
                <FormField
                  label="Spesialisasi (Pisahkan dengan koma) *"
                  type="text"
                  required
                  placeholder="Data Science, Machine Learning, Python"
                  value={mentorForm.specialization}
                  onChange={(e) => setMentorForm({ ...mentorForm, specialization: e.target.value })}
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!mentorForm.full_name_with_title.trim() || !mentorForm.specialization.trim()) {
                      showToast("Lengkapi nama gelar dan spesialisasi.");
                      return;
                    }
                    setMentorStep(2);
                  }}
                  className="btn-pill-primary self-center mt-2"
                >
                  Lanjut
                </button>
              </div>
            )}

            {mentorStep === 2 && (
              <div className="flex flex-col gap-3">
                <label className="pill-field pill-field--file">
                  <span className={`file-label-text ${files.ktp || merchantData?.ktp_url ? "uploaded" : ""}`}>
                    {files.ktp ? `KTP: ${files.ktp.name}` : merchantData?.ktp_url ? "Scan KTP (Sudah Ada — klik untuk ganti)" : "Upload Scan KTP (PDF/JPG)"}
                  </span>
                  <input type="file" accept=".pdf,.jpg,.jpeg,.png" className="hidden" onChange={(e) => setFiles({ ...files, ktp: e.target.files[0] || null })} />
                  <span className="pill-field__icon"><Upload size={20} /></span>
                </label>

                <label className="pill-field pill-field--file">
                  <span className={`file-label-text ${files.cert || merchantData?.certificate_url ? "uploaded" : ""}`}>
                    {files.cert ? `Berkas: ${files.cert.name}` : merchantData?.certificate_url ? "Sertifikat / Transkrip (Sudah Ada)" : "Upload Sertifikat / Transkrip (PDF/JPG)"}
                  </span>
                  <input type="file" accept=".pdf,.jpg,.jpeg,.png" className="hidden" onChange={(e) => setFiles({ ...files, cert: e.target.files[0] || null })} />
                  <span className="pill-field__icon"><Upload size={20} /></span>
                </label>

                <div className="flex items-center justify-center gap-3 mt-2">
                  <button type="button" onClick={() => setMentorStep(1)} className="btn-pill-secondary">
                    Kembali
                  </button>
                  <button type="button" onClick={() => setMentorStep(3)} className="btn-pill-primary">
                    Lanjut
                  </button>
                </div>
              </div>
            )}

            {mentorStep === 3 && (
              <div className="flex flex-col gap-3">
                <SelectField
                  label="Kanal Bimbingan Pilihan *"
                  value={mentorForm.channel}
                  onChange={(e) => setMentorForm({ ...mentorForm, channel: e.target.value })}
                >
                  {MENTOR_CHANNELS.map((c) => (
                    <option key={c.value} value={c.value}>{c.label}</option>
                  ))}
                </SelectField>
                <FormField
                  label="Bio Pendek / Pengalaman Akademik *"
                  type="text"
                  required
                  placeholder="Ceritakan pengalaman bimbingan/akademis Anda..."
                  value={mentorForm.bio}
                  onChange={(e) => setMentorForm({ ...mentorForm, bio: e.target.value })}
                />
                <FormField
                  label="Tarif Bimbingan / Jam (Rp) *"
                  type="number"
                  required
                  placeholder="Contoh: 50000"
                  value={mentorForm.hourly_rate}
                  onChange={(e) => setMentorForm({ ...mentorForm, hourly_rate: e.target.value })}
                />

                <div className="flex items-center justify-center gap-3 mt-2">
                  <button type="button" onClick={() => setMentorStep(2)} className="btn-pill-secondary">
                    Kembali
                  </button>
                  <button type="submit" disabled={isSubmitting} className="btn-pill-primary">
                    {isSubmitting ? "Mengunggah..." : "Kirim"}
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>
      </div>
    );
  }

  // ---------------- VIEW: PROFIL UTAMA (view-profile) ----------------
  return (
    <div className="view--app">
      <div className="profile-container animate-fade-in-up">
        <Avatar url={profile?.avatar_url} name={profile?.full_name} size="xl" className="avatar-xl" />

        <div className="profile-details-card">
          <div className="flex items-center justify-center gap-2">
            <h2 className="font-display text-2xl sm:text-3xl text-bimbingin-dark">
              {profile?.full_name || "Pengguna"}
            </h2>
            <button
              type="button"
              onClick={() => setView("edit_profile")}
              className="icon-btn"
              title="Edit Profil"
              aria-label="Edit Profil"
            >
              <Edit3 size={20} className="text-bimbingin-dark" />
            </button>
          </div>

          <p className="text-base text-bimbingin-dark font-medium">
            {profile?.fakultas ? `${profile.fakultas} | ` : ""}
            {profile?.major || "Program Studi belum diisi"}
          </p>
          <p className="text-sm text-bimbingin-muted font-semibold">
            {profile?.university || "Universitas belum diisi"} • Semester {profile?.semester || 1}
          </p>
          <p className="text-sm text-bimbingin-muted">
            {profile?.email} {profile?.phone ? `| ${profile.phone}` : ""}
          </p>

          {merchantData?.specialization && (
            <div className="mt-2 flex flex-wrap justify-center gap-2">
              <span className="px-4 py-1.5 rounded-full bg-bimbingin-dark text-bimbingin-mustard text-xs font-bold">
                Keahlian: {merchantData.specialization}
              </span>
              <span className="px-3.5 py-1.5 rounded-full bg-bimbingin-mustard/25 text-bimbingin-espresso text-xs font-bold">
                Kanal: {extractMentorChannel(merchantData.schedule_days)}
              </span>
            </div>
          )}
        </div>

        {/* Status Mentor / Lapak / Wait-Verify */}
        <div className="w-full flex flex-col gap-3">
          {merchantData?.is_verified === true ? (
            <div className="space-y-3">
              <div className="w-full p-5 bg-bimbingin-dark rounded-[20px] text-bimbingin-beige flex items-center justify-between gap-4 border-2 border-bimbingin-dark shadow-sm">
                <div className="text-left">
                  <h4 className="font-display text-xl text-bimbingin-mustard flex items-center gap-2">
                    <CheckCircle size={18} /> Lapak Mentor Aktif
                  </h4>
                  <p className="text-xs text-bimbingin-beige/80 mt-0.5">
                    {merchantData.is_open ? "Mahasiswa dapat memesan sesi dengan Anda." : "Lapak sedang ditutup sementara."}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleToggleLapak}
                  className={`px-5 py-2 rounded-full text-xs font-extrabold uppercase transition-colors ${
                    merchantData.is_open ? "bg-[#E02424] text-white" : "bg-bimbingin-mustard text-bimbingin-dark"
                  }`}
                >
                  {merchantData.is_open ? "Tutup" : "Buka"}
                </button>
              </div>

              <div className="w-full p-5 bg-bimbingin-card rounded-[20px] border-[1.5px] border-bimbingin-dark/20 flex items-center justify-between gap-4 shadow-sm">
                <div className="text-left">
                  <span className="text-xs font-bold text-bimbingin-muted block">Saldo Dapat Dicairkan (90%)</span>
                  <strong className="font-display text-2xl text-bimbingin-dark">{formatRupiah(availableBalance)}</strong>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button variant="secondary" size="sm" onClick={() => setShowSlotModal(true)}>
                    <Calendar size={15} /> Atur Slot
                  </Button>
                  <Button variant="primary" size="sm" onClick={() => setShowPayoutModal(true)}>
                    <Wallet size={15} /> Tarik Dana
                  </Button>
                </div>
              </div>
            </div>
          ) : merchantData?.is_verified === false ? (
            <div className="verify-status-box mx-auto">
              <span className="text-base">Menunggu verifikasi admin...</span>
              <Clock size={28} className="spin-slow text-bimbingin-dark" />
            </div>
          ) : null}

          <div className="flex flex-col gap-3 w-full max-w-sm mx-auto mt-2">
            <button
              type="button"
              onClick={() => setView("edit_profile")}
              className="btn-pill-secondary w-full px-6 h-12 text-base"
            >
              <User size={18} /> Edit Profil Lengkap
            </button>

            <button
              type="button"
              onClick={() => {
                setMentorStep(1);
                setView("register_mentor");
              }}
              className="btn-pill-primary w-full px-6 h-12 text-base"
            >
              <BookOpen size={18} />{" "}
              {merchantData ? "Perbarui Data Mentor" : "Daftar Menjadi Mentor"}
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="w-full px-6 h-12 rounded-full bg-[#E02424] text-white font-display text-base inline-flex items-center justify-center gap-2 hover:brightness-95 transition-all shadow-sm"
            >
              <LogOut size={18} /> Keluar Akun
            </button>
          </div>
        </div>
      </div>

      {/* Modal Kelola Jadwal Slot Mentor */}
      {showSlotModal && (
        <Modal onClose={() => !isSavingSlots && setShowSlotModal(false)} maxWidth="max-w-3xl">
          <h3 className="font-display text-2xl text-bimbingin-dark mb-1">Kelola Jadwal Slot Mingguan</h3>
          <p className="text-xs text-bimbingin-muted mb-4">
            Klik jam yang tersedia untuk menerima pemesanan mahasiswa.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2.5 mb-5">
            {DAYS_OF_WEEK.map((day) => (
              <div key={day} className="flex flex-col gap-1.5">
                <div className="py-1.5 rounded-lg bg-bimbingin-dark text-bimbingin-mustard text-center font-display text-sm">
                  {day}
                </div>
                {DEFAULT_SLOT_TIMES.map((time) => {
                  const active = isSlotEnabled(day, time);
                  return (
                    <button
                      key={time}
                      type="button"
                      onClick={() => toggleMySlot(day, time)}
                      className={`py-1.5 rounded-full text-xs font-bold border transition-all ${
                        active
                          ? "bg-bimbingin-selected border-bimbingin-dark text-bimbingin-dark shadow-sm"
                          : "bg-bimbingin-input border-bimbingin-dark/20 text-bimbingin-muted"
                      }`}
                    >
                      {time}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setShowSlotModal(false)} className="btn-pill-secondary">
              Tutup
            </button>
            <button type="button" disabled={isSavingSlots} onClick={handleSaveSlots} className="btn-pill-primary">
              {isSavingSlots ? "Menyimpan..." : "Simpan Jadwal"}
            </button>
          </div>
        </Modal>
      )}

      {/* Modal Dompet & Pencairan Dana Mentor */}
      {showPayoutModal && (
        <Modal onClose={() => !isRequestingPayout && setShowPayoutModal(false)} maxWidth="max-w-lg">
          <h3 className="font-display text-2xl text-bimbingin-dark mb-1">Pencairan Dana Mentor</h3>
          <p className="text-xs text-bimbingin-muted mb-4">
            Saldo tersedia: <strong className="text-bimbingin-dark">{formatRupiah(availableBalance)}</strong>
          </p>

          <form onSubmit={handleRequestPayout} className="space-y-3 mb-5">
            <FormField
              label="Nominal Penarikan (Rp) *"
              type="number"
              required
              min={10000}
              max={availableBalance}
              placeholder="Contoh: 100000"
              value={payoutForm.amount}
              onChange={(e) => setPayoutForm((f) => ({ ...f, amount: e.target.value }))}
            />
            <SelectField
              label="Bank Tujuan *"
              value={payoutForm.bank_name}
              onChange={(e) => setPayoutForm((f) => ({ ...f, bank_name: e.target.value }))}
            >
              {["Bank Mandiri", "Bank Central Asia", "Bank Rakyat Indonesia", "Bank Negara Indonesia", "BTN", "Seabank"].map(
                (b) => (
                  <option key={b} value={b}>{b}</option>
                )
              )}
            </SelectField>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <FormField
                label="Nomor Rekening *"
                type="text"
                required
                placeholder="1234567890"
                value={payoutForm.account_number}
                onChange={(e) => setPayoutForm((f) => ({ ...f, account_number: e.target.value }))}
              />
              <FormField
                label="Nama Pemilik Rekening *"
                type="text"
                required
                placeholder="Sesuai buku tabungan"
                value={payoutForm.account_name}
                onChange={(e) => setPayoutForm((f) => ({ ...f, account_name: e.target.value }))}
              />
            </div>
            <button type="submit" disabled={isRequestingPayout || availableBalance < 10000} className="btn-pill-primary w-full">
              {isRequestingPayout ? "Mengirim..." : "Ajukan Pencairan"}
            </button>
          </form>

          {payouts.length > 0 && (
            <div className="border-t border-bimbingin-dark/15 pt-4 space-y-2">
              <p className="text-xs font-extrabold uppercase tracking-wider text-bimbingin-muted">Riwayat Pencairan</p>
              <div className="space-y-2 max-h-40 overflow-y-auto scroll-area">
                {payouts.map((p) => (
                  <div key={p.id} className="flex items-center justify-between p-2.5 rounded-xl bg-bimbingin-input text-xs">
                    <div>
                      <strong className="text-bimbingin-dark block">{formatRupiah(p.amount)}</strong>
                      <span className="text-bimbingin-muted">{p.bank_name} • {p.account_number}</span>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full font-bold bg-bimbingin-mustard/25 text-bimbingin-espresso">
                      {p.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Modal>
      )}
    </div>
  );
};
