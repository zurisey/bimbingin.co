/* ==========================================================================
   bimbingin.id — Interactive Application Logic (Pure Vanilla JS)
   BARU - Logic demo lokal dipisahkan dari React/Supabase melalui iframe.
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'bimbingin_id_state_v1';

  /* ==================== DEFAULT SEED DATA ==================== */
  const DEFAULT_DATA = {
    currentUser: {
      name: 'NAMA LENGKAP',
      email: 'mahasiswa@bimbingin.id',
      role: 'mahasiswa', // 'mahasiswa' | 'mentor' | 'admin'
      faculty: 'Fakultas Ilmu Pendidikan | Sastra Informatika',
      idNumber: '220411100089',
      bio: 'Mahasiswa aktif yang sedang menyusun skripsi dan mencari bimbingan terarah bersama mentor berpengalaman.',
      skill: 'Rekayasa Perangkat Lunak, UI/UX Design',
      sessionCount: 67,
      couponCount: 14
    },
    promoMentors: [
      {
        id: 'promo-1',
        name: 'Nama Mentor S.Pd',
        major: 'Sastra Informatika',
        media: 'Chat only',
        oldPrice: 69999,
        price: 49999,
        rating: 4.9,
        reviews: 54,
        bio: 'Berpengalaman membimbing 120+ mahasiswa dalam perancangan sistem informasi, ERD, dan penyusunan bab metodologi penelitian.'
      },
      {
        id: 'promo-2',
        name: 'Julia Harrington S.Pd',
        major: 'Pendidikan B. Inggris',
        media: 'Video call',
        oldPrice: 69999,
        price: 49999,
        rating: 5.0,
        reviews: 78,
        bio: 'Spesialis academic writing, proofreading abstrak jurnal internasional, dan persiapan TOEFL/IELTS mahasiswa.'
      },
      {
        id: 'promo-3',
        name: 'Yogi Mulyana S.T.',
        major: 'Teknik Sipil',
        media: 'All media',
        oldPrice: 69999,
        price: 49999,
        rating: 4.8,
        reviews: 41,
        bio: 'Praktisi dan akademisi struktur bangunan, analisis SAP2000, serta konsultasi tugas akhir keteknikan.'
      }
    ],
    verifiedMentors: [
      {
        id: 'mtr-1',
        name: 'Julia Harrington S.Pd',
        major: 'Pendidikan B. Inggris',
        media: 'Chat only',
        price: 49999,
        rating: 4.9,
        reviews: 62,
        campus: 'Universitas Negeri Semarang',
        nidn: '0012049401',
        linkedin: 'https://linkedin.com/in/julia-harrington',
        bio: 'Mentor akademik Bahasa Inggris, academic essay, dan koreksi tata bahasa skripsi.',
        revenue: { total: 4850000, remaining: 3120000, withdrawn: 1245000, tax: 485000 },
        totalSessions: 97
      },
      {
        id: 'mtr-2',
        name: 'Julia Harrington S.Pd',
        major: 'Pendidikan B. Inggris',
        media: 'Video call',
        price: 94999,
        rating: 5.0,
        reviews: 49,
        campus: 'Universitas Negeri Semarang',
        nidn: '0012049401',
        linkedin: 'https://linkedin.com/in/julia-harrington',
        bio: 'Sesi tatap muka daring intensif untuk simulasi sidang skripsi berbahasa Inggris.',
        revenue: { total: 5620000, remaining: 3400000, withdrawn: 1658000, tax: 562000 },
        totalSessions: 64
      },
      {
        id: 'mtr-3',
        name: 'Julia Harrington S.Pd',
        major: 'Pendidikan B. Inggris',
        media: 'Voice call',
        price: 76999,
        rating: 4.9,
        reviews: 33,
        campus: 'Universitas Negeri Semarang',
        nidn: '0012049401',
        linkedin: 'https://linkedin.com/in/julia-harrington',
        bio: 'Diskusi cepat & konsultasi struktur penulisan karya ilmiah melalui panggilan suara.',
        revenue: { total: 3290000, remaining: 2100000, withdrawn: 861000, tax: 329000 },
        totalSessions: 45
      },
      {
        id: 'mtr-4',
        name: 'Yogi Mulyana S.T.',
        major: 'Teknik Sipil',
        media: 'Chat only',
        price: 35999,
        rating: 4.8,
        reviews: 51,
        campus: 'Institut Teknologi Bandung',
        nidn: '0419089102',
        linkedin: 'https://linkedin.com/in/yogi-mulyana',
        bio: 'Konsultasi perhitungan mekanika teknik, beton bertulang, dan manajemen konstruksi.',
        revenue: { total: 3910000, remaining: 2450000, withdrawn: 1069000, tax: 391000 },
        totalSessions: 108
      },
      {
        id: 'mtr-5',
        name: 'Fanny Nur S.T',
        major: 'Arsitektur',
        media: 'Video call',
        price: 85000,
        rating: 4.9,
        reviews: 39,
        campus: 'Universitas Diponegoro',
        nidn: '0023119304',
        linkedin: 'https://linkedin.com/in/fanny-nur-ars',
        bio: 'Review konsep perancangan arsitektur, portofolio studio, dan visualisasi BIM.',
        revenue: { total: 4420000, remaining: 2800000, withdrawn: 1178000, tax: 442000 },
        totalSessions: 52
      },
      {
        id: 'mtr-6',
        name: 'Kelly Jacksville S.Pd',
        major: 'Sastra Informatika',
        media: 'All media',
        price: 109999,
        rating: 5.0,
        reviews: 84,
        campus: 'Universitas Negeri Semarang',
        nidn: '0005069003',
        linkedin: 'https://linkedin.com/in/kelly-jacksville',
        bio: 'Pendampingan menyeluruh (Chat, Voice & Video) untuk rekayasa perangkat lunak dan basis data.',
        revenue: { total: 7150000, remaining: 4500000, withdrawn: 1935000, tax: 715000 },
        totalSessions: 76
      }
    ],
    pendingMentors: [
      {
        id: 'pend-1',
        name: 'Nama Mentor S.Pd',
        major: 'Sastra Informatika',
        media: 'All media',
        price: 49999,
        campus: 'Universitas Negeri Semarang',
        email: 'mentor.informatika@bimbingin.id',
        phone: '0812-3456-7890',
        linkedin: 'https://linkedin.com/in/mentor-informatika',
        bio: 'Asisten dosen dan mentor pemrograman web, basis data relasional, dan analisis sistem.',
        docs: { ktp: 'KTP_Verified.pdf', foto: 'Foto_Formal.jpg', ijazah: 'Ijazah_S1.pdf', transkrip: 'Transkrip_IPK392.pdf', cv: 'CV_Akademik.pdf' }
      },
      {
        id: 'pend-2',
        name: 'Nama Mentor S.Pd',
        major: 'Sastra Biologi',
        media: 'Video call',
        price: 55000,
        campus: 'Universitas Gadjah Mada',
        email: 'mentor.biologi@bimbingin.id',
        phone: '0813-9876-5432',
        linkedin: 'https://linkedin.com/in/mentor-biologi',
        bio: 'Peneliti biologi molekuler dan ekologi, siap membantu penyusunan proposal penelitian.',
        docs: { ktp: 'KTP_Biologi.pdf', foto: 'Foto_Biologi.jpg', ijazah: 'Ijazah_UGM.pdf', transkrip: 'Transkrip_Nilai.pdf', cv: 'CV_Biologi.pdf' }
      },
      {
        id: 'pend-3',
        name: 'Nama Mentor S.Pd',
        major: 'Sastra Mesin',
        media: 'Chat only',
        price: 45000,
        campus: 'Universitas Brawijaya',
        email: 'mentor.mesin@bimbingin.id',
        phone: '0857-1122-3344',
        linkedin: 'https://linkedin.com/in/mentor-mesin',
        bio: 'Fokus pada termodinamika, desain CAD/CAM, dan analisis elemen hingga.',
        docs: { ktp: 'KTP_Mesin.pdf', foto: 'Foto_Mesin.jpg', ijazah: 'Ijazah_UB.pdf', transkrip: 'Transkrip_UB.pdf', cv: 'CV_Mesin.pdf' }
      },
      {
        id: 'pend-4',
        name: 'Nama Mentor S.Pd',
        major: 'Sastra Akuntansi',
        media: 'Voice call',
        price: 50000,
        campus: 'Universitas Airlangga',
        email: 'mentor.akuntansi@bimbingin.id',
        phone: '0821-5566-7788',
        linkedin: 'https://linkedin.com/in/mentor-akuntansi',
        bio: 'Konsultan laporan keuangan, audit syariah, dan olah data SPSS/SmartPLS.',
        docs: { ktp: 'KTP_Akuntansi.pdf', foto: 'Foto_Akuntansi.jpg', ijazah: 'Ijazah_Unair.pdf', transkrip: 'Transkrip_Unair.pdf', cv: 'CV_Akuntansi.pdf' }
      },
      {
        id: 'pend-5',
        name: 'Nama Mentor S.Pd',
        major: 'Sastra Geografi',
        media: 'All media',
        price: 49999,
        campus: 'Universitas Negeri Semarang',
        email: 'mentor.geografi@bimbingin.id',
        phone: '0878-4433-2211',
        linkedin: 'https://linkedin.com/in/mentor-geografi',
        bio: 'Spesialis Sistem Informasi Geografis (ArcGIS / QGIS) dan pemetaan wilayah.',
        docs: { ktp: 'KTP_Geografi.pdf', foto: 'Foto_Geografi.jpg', ijazah: 'Ijazah_UNNES.pdf', transkrip: 'Transkrip_UNNES.pdf', cv: 'CV_Geografi.pdf' }
      }
    ],
    weeklySchedule: [
      {
        day: 'Senin',
        slots: [
          { time: '08.00', status: 'available' },
          { time: '10.00', status: 'booked' },
          { time: '14.30', status: 'booked' },
          { time: '18.30', status: 'available' },
          { time: '20.00', status: 'booked' }
        ]
      },
      {
        day: 'Selasa',
        slots: [
          { time: '07.00', status: 'available' },
          { time: '15.00', status: 'booked' },
          { time: '21.00', status: 'available' }
        ]
      },
      { day: 'Rabu', slots: [] },
      {
        day: 'Kamis',
        slots: [
          { time: '09.00', status: 'booked' },
          { time: '17.00', status: 'available' }
        ]
      },
      {
        day: 'Jumat',
        slots: [{ time: '16.00', status: 'available' }]
      },
      { day: 'Sabtu', slots: [] },
      {
        day: 'Minggu',
        slots: [
          { time: '07.30', status: 'available' },
          { time: '11.00', status: 'selected' }
        ]
      }
    ],
    sessionHistory: [
      {
        id: 'hist-1',
        mentorName: 'Nama Mentor S.Pd',
        major: 'Sastra Informatika',
        summary: '1 Sesi - 11.00',
        status: 'Selesai',
        messages: [
          { sender: 'mentor', text: 'Halo! Silakan kirimkan draf Bab 1 atau ERD yang ingin kita diskusikan hari ini.', time: '11.01' },
          { sender: 'user', text: 'Baik Kak, ini struktur entitas database untuk sistem informasi akademik yang saya rancang.', time: '11.03' },
          { sender: 'mentor', text: 'Relasi many-to-many antara Mahasiswa dan Mata Kuliah sudah tepat, tinggal tambahkan atribut nilai akhir di tabel penghubungnya.', time: '11.06' }
        ]
      },
      {
        id: 'hist-2',
        mentorName: 'Nama Mentor S.Pd',
        major: 'Sastra Informatika',
        summary: '2 sesi - 07.30',
        status: 'Selesai',
        messages: [
          { sender: 'mentor', text: 'Selamat pagi! Mari kita lanjutkan review bab metodologi penelitian.', time: '07.31' },
          { sender: 'user', text: 'Pagi Kak, saya sudah memperbaiki diagram alir sesuai arahan kemarin.', time: '07.34' },
          { sender: 'mentor', text: 'Mantap! Alur pengujian black-box sudah sangat jelas dan siap dipresentasikan.', time: '07.42' }
        ]
      },
      {
        id: 'hist-3',
        mentorName: 'Nama Mentor S.Pd',
        major: 'Sastra Informatika',
        summary: '1 Sesi - 11.00',
        status: 'Selesai',
        messages: [
          { sender: 'mentor', text: 'Terima kasih telah mengikuti sesi bimbingan hari ini. Semangat menyelesaikan revisinya!', time: '11.55' }
        ]
      }
    ],
    activeChatMessages: [
      { sender: 'mentor', text: 'Halo! Selamat datang di ruang sesi bimbingin.id. Apa topik utama yang ingin kita bahas sekarang?', time: '11.00' },
      { sender: 'user', text: 'Halo Kak, saya ingin konsultasi mengenai penyusunan rumusan masalah dan kerangka pikir skripsi.', time: '11.01' }
    ],
    notifications: [
      { id: 'n1', text: 'Promo Spesial! Diskon sesi hingga Rp 20.000 untuk mentor pilihan.', read: false },
      { id: 'n2', text: 'Kamu memiliki 14 kupon aktif yang siap dipakai saat checkout.', read: false },
      { id: 'n3', text: 'Sesi bersama Nama Mentor S.Pd telah selesai. Lihat riwayat chat.', read: true }
    ]
  };

  /* ==================== STATE INITIALIZATION ==================== */
  let state = loadState();
  let currentView = 'awalan';
  let selectedMentor = state.promoMentors[0];
  let selectedSlots = [{ day: 'Minggu', time: '11.00' }];
  let selectedPaymentMethod = 'Dana';
  let selectedBankName = 'Bank Mandiri';
  let activeChatMentor = { name: 'Nama Mentor S.Pd', major: 'Sastra Informatika | Mentor' };
  let activeArchiveMessages = state.sessionHistory[0].messages;
  let adminTab = 'verified'; // 'verified' | 'pending'
  let targetPendingMentorId = null;
  let paymentTimer = null;
  let videoCallInterval = null;
  let isRecordingVoice = false;

  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.warn('Gagal memuat state lokal:', e);
    }
    return JSON.parse(JSON.stringify(DEFAULT_DATA));
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('Gagal menyimpan state:', e);
    }
  }

  /* ==================== HELPERS ==================== */
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function formatRupiah(num) {
    const formatted = Math.max(0, Number(num) || 0)
      .toFixed(2)
      .replace(/\d(?=(\d{3})+\.)/g, '$&,');
    return 'Rp. ' + formatted.replace('.', ',');
  }

  let toastTimeout = null;
  function showToast(msg) {
    const el = $('#toastBanner');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      el.classList.add('hidden');
    }, 3200);
  }

  /* ==================== NAVIGATION & SHELL VISIBILITY ==================== */
  const AUTH_VIEWS = new Set(['awalan', 'login', 'lupa-pw', 'daftar-mhs', 'daftar-mentor', 'wait-verify']);

  function navigateTo(viewName) {
    currentView = viewName;

    $$('.view').forEach((sec) => {
      sec.classList.add('hidden');
      sec.classList.remove('active');
    });

    const target = $('#view-' + viewName);
    if (target) {
      target.classList.remove('hidden');
      target.classList.add('active');
    }

    const appHeader = $('#appHeader');
    const chatHeader = $('#chatHeader');
    const bottomNav = $('#bottomNav');
    const headerCenterTitle = $('#headerCenterTitle');

    if (AUTH_VIEWS.has(viewName)) {
      appHeader.classList.add('hidden');
      chatHeader.classList.add('hidden');
      bottomNav.classList.add('hidden');
    } else if (viewName === 'chat') {
      appHeader.classList.add('hidden');
      chatHeader.classList.remove('hidden');
      bottomNav.classList.remove('hidden');
    } else {
      appHeader.classList.remove('hidden');
      chatHeader.classList.add('hidden');
      bottomNav.classList.remove('hidden');
    }

    // Show Admin Header Title when on admin screen
    if (viewName === 'admin') {
      headerCenterTitle.classList.remove('hidden');
    } else {
      headerCenterTitle.classList.add('hidden');
    }

    // Toggle Admin vs Standard bottom nav
    const isAdmin = state.currentUser.role === 'admin' || viewName === 'admin';
    $('#bottomNavStandard').classList.toggle('hidden', isAdmin);
    $('#bottomNavAdmin').classList.toggle('hidden', !isAdmin);

    // Highlight active bottom nav icon
    $$('.bottom-nav .nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.nav === viewName);
    });

    updateHeaderUserInfo();
    closeDrawer();
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Screen-specific render hooks
    if (viewName === 'beranda') renderBeranda();
    if (viewName === 'pencarian') renderSearchMentors();
    if (viewName === 'pilih-sesi') renderScheduleGrid();
    if (viewName === 'confirm') renderConfirmScreen();
    if (viewName === 'checkout') renderCheckoutScreen();
    if (viewName === 'histori') renderHistoryScreen();
    if (viewName === 'chat') renderChatMessages();
    if (viewName === 'profile') renderProfileScreen();
    if (viewName === 'admin') renderAdminScreen();
  }

  function updateHeaderUserInfo() {
    const u = state.currentUser;
    $('#headerUserName').textContent = u.name || 'NAMA LENGKAP';
    const roleLabel =
      u.role === 'admin'
        ? 'Admin | bimbingin.id'
        : u.role === 'mentor'
        ? `${u.faculty.split('|').pop().trim()} | Mentor`
        : `${u.faculty.split('|').pop().trim()} | Mahasiswa`;
    $('#headerUserRole').textContent = roleLabel;
  }

  /* ==================== DRAWER & NOTIFICATIONS ==================== */
  function openDrawer() {
    $('#sideDrawer').classList.add('open');
    $('#sideDrawer').setAttribute('aria-hidden', 'false');
    $('#drawerBackdrop').classList.remove('hidden');
  }

  function closeDrawer() {
    $('#sideDrawer').classList.remove('open');
    $('#sideDrawer').setAttribute('aria-hidden', 'true');
    $('#drawerBackdrop').classList.add('hidden');
  }

  function renderNotifications() {
    const list = $('#notifList');
    const unreadCount = state.notifications.filter((n) => !n.read).length;
    const badge = $('#notifBadge');
    badge.textContent = unreadCount;
    badge.classList.toggle('hidden', unreadCount === 0);

    list.innerHTML = state.notifications
      .map(
        (n) => `
        <li class="notif-item ${n.read ? 'read' : ''}">${n.text}</li>
      `
      )
      .join('');
  }

  /* ==================== MODALS MANAGEMENT ==================== */
  function openModal(modalId) {
    const overlay = $('#modalOverlay');
    overlay.classList.remove('hidden');
    $$('.modal-card').forEach((card) => card.classList.add('hidden'));
    const target = $('#' + modalId);
    if (target) target.classList.remove('hidden');
  }

  function closeAllModals() {
    $('#modalOverlay').classList.add('hidden');
    $$('.modal-card').forEach((card) => card.classList.add('hidden'));
    stopVideoCallTimer();
  }

  /* ==================== AUTH & REGISTRATION FLOWS ==================== */
  function initAuthEvents() {
    $('#btnGoLogin').addEventListener('click', () => navigateTo('login'));
    $('#btnOpenRoleChoice').addEventListener('click', () => openModal('modalRoleChoice'));
    $('#btnLoginToRegister').addEventListener('click', () => openModal('modalRoleChoice'));
    $('#btnGoForgot').addEventListener('click', () => navigateTo('lupa-pw'));

    $('#btnChooseRoleMhs').addEventListener('click', () => {
      closeAllModals();
      navigateTo('daftar-mhs');
    });

    $('#btnChooseRoleMentor').addEventListener('click', () => {
      closeAllModals();
      setMentorStep(1);
      navigateTo('daftar-mentor');
    });

    // Show/Hide Password toggles
    $$('.btn-toggle-pw').forEach((btn) => {
      btn.addEventListener('click', () => {
        const input = $('#' + btn.dataset.target);
        if (!input) return;
        input.type = input.type === 'password' ? 'text' : 'password';
      });
    });

    // Quick demo fillers
    $$('.chip-demo').forEach((chip) => {
      chip.addEventListener('click', () => {
        $('#loginEmail').value = chip.dataset.demoEmail;
        $('#loginPassword').value = chip.dataset.demoPass;
        showToast('Akun demo siap! Klik tombol Login.');
      });
    });

    // Login Form Submit
    $('#formLogin').addEventListener('submit', (e) => {
      e.preventDefault();
      const email = $('#loginEmail').value.trim().toLowerCase();
      const pass = $('#loginPassword').value.trim();

      if (!email || !pass) {
        showToast('Harap masukkan email dan password.');
        return;
      }

      if (email.includes('admin')) {
        state.currentUser.role = 'admin';
        state.currentUser.name = 'ADMIN BIMBINGIN';
        saveState();
        showToast('Selamat datang di Panel Admin bimbingin.id');
        navigateTo('admin');
      } else if (email.includes('mentor')) {
        state.currentUser.role = 'mentor';
        state.currentUser.name = 'NAMA MENTOR S.PD';
        saveState();
        showToast('Berhasil masuk sebagai Mentor');
        navigateTo('beranda');
      } else {
        state.currentUser.role = 'mahasiswa';
        state.currentUser.email = email;
        saveState();
        showToast('Berhasil masuk ke bimbingin.id');
        navigateTo('beranda');
      }
    });

    // Forgot Password Submit
    $('#formForgot').addEventListener('submit', (e) => {
      e.preventDefault();
      const email = $('#forgotEmail').value.trim();
      if (!email) {
        showToast('Masukkan alamat email terlebih dahulu.');
        return;
      }
      showToast(`Tautan reset password telah dikirim ke ${email}`);
      $('#forgotEmail').value = '';
      navigateTo('login');
    });

    // Register Mahasiswa Submit
    $('#formRegisterMhs').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('#regMhsName').value.trim();
      const email = $('#regMhsEmail').value.trim();
      const pass = $('#regMhsPassword').value.trim();
      const phone = $('#regMhsPhone').value.trim();

      if (!name || !email || !pass || !phone) {
        showToast('Lengkapi seluruh data pendaftaran terlebih dahulu.');
        return;
      }

      state.currentUser = {
        ...state.currentUser,
        name: name.toUpperCase(),
        email,
        role: 'mahasiswa',
        faculty: 'Mahasiswa Aktif | bimbingin.id',
        sessionCount: 0,
        couponCount: 5
      };
      saveState();
      showToast(`Akun Mahasiswa ${name} berhasil dibuat!`);
      navigateTo('beranda');
    });

    // Register Mentor Multi-Step Navigation
    $('#btnMentorNext1').addEventListener('click', () => {
      const name = $('#regMtrName').value.trim();
      const email = $('#regMtrEmail').value.trim();
      if (!name || !email) {
        showToast('Isi Nama Lengkap dan Email terlebih dahulu.');
        return;
      }
      setMentorStep(2);
    });

    $('#btnMentorBack2').addEventListener('click', () => setMentorStep(1));
    $('#btnMentorNext2').addEventListener('click', () => {
      const campus = $('#regMtrCampus').value.trim();
      if (!campus) {
        showToast('Ketikkan Asal Kampus terlebih dahulu.');
        return;
      }
      setMentorStep(3);
    });

    $('#btnMentorBack3').addEventListener('click', () => setMentorStep(2));

    // File input label updates
    const fileMap = [
      ['fileKtp', 'labelFileKtp', 'Upload KTP'],
      ['fileFoto', 'labelFileFoto', 'Foto Formal'],
      ['fileIjazah', 'labelFileIjazah', 'Ijazah'],
      ['fileTranskrip', 'labelFileTranskrip', 'Transkrip Nilai'],
      ['fileCv', 'labelFileCv', 'CV']
    ];

    fileMap.forEach(([inputId, labelId, fallback]) => {
      const inp = $('#' + inputId);
      const lbl = $('#' + labelId);
      if (!inp || !lbl) return;
      inp.addEventListener('change', () => {
        if (inp.files && inp.files[0]) {
          lbl.textContent = `${fallback}: ${inp.files[0].name}`;
          lbl.classList.add('uploaded');
        }
      });
    });

    // Submit Mentor Application -> Adds to Admin Pending List & Opens Wait Verify
    $('#formRegisterMentor').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('#regMtrName').value.trim() || 'Calon Mentor S.Pd';
      const email = $('#regMtrEmail').value.trim() || 'calon.mentor@bimbingin.id';
      const phone = $('#regMtrPhone').value.trim() || '0812-0000-0000';
      const campus = $('#regMtrCampus').value.trim() || 'Universitas Negeri Semarang';
      const topic = $('#regMtrTopic').value || 'Sastra Informatika';
      const linkedin = $('#regMtrLinkedin').value.trim() || 'https://linkedin.com/in/mentor';
      const bio = $('#regMtrBio').value.trim() || 'Mentor akademik siap membantu mahasiswa.';
      const rawRate = $('#regMtrRate').value.replace(/[^0-9]/g, '');
      const numericRate = rawRate ? Math.round(Number(rawRate) / 100) || 49999 : 49999;

      const newPending = {
        id: 'pend-' + Date.now(),
        name,
        major: topic,
        media: 'All media',
        price: numericRate,
        campus,
        email,
        phone,
        linkedin,
        bio,
        docs: {
          ktp: $('#fileKtp').files[0]?.name || 'KTP_CalonMentor.pdf',
          foto: $('#fileFoto').files[0]?.name || 'Foto_Formal.jpg',
          ijazah: $('#fileIjazah').files[0]?.name || 'Ijazah_Terlampir.pdf',
          transkrip: $('#fileTranskrip').files[0]?.name || 'Transkrip_Nilai.pdf',
          cv: $('#fileCv').files[0]?.name || 'CV_Terlampir.pdf'
        }
      };

      state.pendingMentors.unshift(newPending);
      state.currentUser.name = name.toUpperCase();
      state.currentUser.role = 'mentor';
      saveState();

      $('#waitVerifyMessage').innerHTML = `Halo <strong>${name}</strong>, Terima kasih telah mendaftar sebagai Mentor. Tim Bimbingin sedang memeriksa CV dan berkas akademismu. Proses ini biasanya memakan waktu 1×24 jam. Kami akan mengabarimu lewat email setelah akun aktif.`;
      navigateTo('wait-verify');
    });
  }

  function setMentorStep(stepNum) {
    $('#mentorStep1').classList.toggle('hidden', stepNum !== 1);
    $('#mentorStep2').classList.toggle('hidden', stepNum !== 2);
    $('#mentorStep3').classList.toggle('hidden', stepNum !== 3);
    $('#mentorStepTitle').textContent = stepNum === 1 ? 'Lengkapi data diri' : 'Isi Berkas';

    $$('.step-dot').forEach((dot) => {
      dot.classList.toggle('active', Number(dot.dataset.stepDot) <= stepNum);
    });
  }

  /* ==================== BERANDA & PENCARIAN ==================== */
  function createMentorCardHTML(mentor, isPromo = false) {
    return `
      <article class="mentor-card" data-mentor-id="${mentor.id}">
        <div class="mentor-card__main">
          <div class="mentor-avatar-md">
            <svg viewBox="0 0 24 24" width="46" height="46" fill="currentColor">
              <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z"/>
            </svg>
          </div>
          <div class="mentor-card__details">
            <h3 class="mentor-card__name">${mentor.name}</h3>
            <p class="mentor-card__major">${mentor.major}</p>
            ${!isPromo ? `<span class="media-badge">${mentor.media}</span>` : ''}
            ${isPromo && mentor.oldPrice ? `<span class="price-old">${formatRupiah(mentor.oldPrice)}</span>` : ''}
            <span class="price-current">${formatRupiah(mentor.price)}</span>
            <div class="stars-row" aria-label="Rating ${mentor.rating} dari 5">&#9733;&#9733;&#9733;&#9733;&#9733;</div>
          </div>
        </div>
      </article>
    `;
  }

  function renderBeranda() {
    $('#statSessionCount').textContent = state.currentUser.sessionCount;
    $('#statCouponCount').textContent = state.currentUser.couponCount;

    const grid = $('#promoMentorGrid');
    grid.innerHTML = state.promoMentors.map((m) => createMentorCardHTML(m, true)).join('');

    grid.querySelectorAll('.mentor-card').forEach((card) => {
      card.addEventListener('click', () => {
        const found = state.promoMentors.find((m) => m.id === card.dataset.mentorId);
        if (found) openMentorDetail(found);
      });
    });
  }

  let activeMediaFilter = 'ALL';

  function renderSearchMentors() {
    const query = ($('#searchMentorInput').value || '').trim().toLowerCase();
    $('#btnClearSearch').classList.toggle('hidden', query.length === 0);

    const filtered = state.verifiedMentors.filter((m) => {
      const matchMedia = activeMediaFilter === 'ALL' || m.media.toLowerCase() === activeMediaFilter.toLowerCase();
      const matchQuery =
        !query ||
        m.name.toLowerCase().includes(query) ||
        m.major.toLowerCase().includes(query) ||
        m.media.toLowerCase().includes(query);
      return matchMedia && matchQuery;
    });

    const grid = $('#searchMentorGrid');
    if (filtered.length === 0) {
      grid.innerHTML = `<p class="empty-caption" style="grid-column:1/-1;text-align:center;padding:32px;">Tidak ditemukan mentor yang sesuai dengan kata kunci "${query}".</p>`;
      return;
    }

    grid.innerHTML = filtered.map((m) => createMentorCardHTML(m, false)).join('');
    grid.querySelectorAll('.mentor-card').forEach((card) => {
      card.addEventListener('click', () => {
        const found = state.verifiedMentors.find((m) => m.id === card.dataset.mentorId);
        if (found) openMentorDetail(found);
      });
    });
  }

  function openMentorDetail(mentor) {
    selectedMentor = mentor;
    $('#selectMentorName').textContent = mentor.name;
    $('#selectMentorMedia').textContent = mentor.media || 'Chat only';
    $('#selectMentorMajor').textContent = mentor.major;
    $('#selectMentorBio').textContent = mentor.bio || 'Mentor akademik berpengalaman siap membimbing.';
    $('#selectMentorRatingText').textContent = `${mentor.rating || 4.9} (${mentor.reviews || 40} ulasan)`;
    $('#selectMentorPrice').textContent = formatRupiah(mentor.price);
    navigateTo('select');
  }

  /* ==================== SCHEDULE PICKER & BOOKING FLOW ==================== */
  function renderScheduleGrid() {
    const grid = $('#scheduleGrid');
    grid.innerHTML = state.weeklySchedule
      .map(
        (dayObj, dIdx) => `
        <div class="day-col">
          <div class="day-header-box">${dayObj.day}</div>
          ${
            dayObj.slots.length === 0
              ? '<span class="day-empty-note">-</span>'
              : dayObj.slots
                  .map((slot, sIdx) => {
                    const cls =
                      slot.status === 'booked'
                        ? 'slot-pill--booked'
                        : slot.status === 'selected'
                        ? 'slot-pill--selected'
                        : 'slot-pill--available';
                    return `<button type="button" class="slot-pill ${cls}" data-day-idx="${dIdx}" data-slot-idx="${sIdx}" ${
                      slot.status === 'booked' ? 'disabled' : ''
                    }>${slot.time}</button>`;
                  })
                  .join('')
          }
        </div>
      `
      )
      .join('');

    updateSelectedSlotsFromSchedule();

    grid.querySelectorAll('.slot-pill:not(:disabled)').forEach((btn) => {
      btn.addEventListener('click', () => {
        const dIdx = Number(btn.dataset.dayIdx);
        const sIdx = Number(btn.dataset.slotIdx);
        const slot = state.weeklySchedule[dIdx].slots[sIdx];
        slot.status = slot.status === 'selected' ? 'available' : 'selected';
        renderScheduleGrid();
      });
    });
  }

  function updateSelectedSlotsFromSchedule() {
    const list = [];
    state.weeklySchedule.forEach((d) => {
      d.slots.forEach((s) => {
        if (s.status === 'selected') {
          list.push({ day: d.day, time: s.time });
        }
      });
    });
    selectedSlots = list;
    $('#selectedSlotBadge').textContent = `${list.length} Sesi dipilih`;
  }

  function computeBookingTotal() {
    const count = Math.max(1, selectedSlots.length);
    const base = (selectedMentor?.price || 49999) * count;
    const useCoupon = $('#chkUseCoupon')?.checked && state.currentUser.couponCount > 0;
    const discount = useCoupon ? 10000 : 0;
    return Math.max(0, base - discount);
  }

  function renderConfirmScreen() {
    const count = Math.max(1, selectedSlots.length);
    const firstSlot = selectedSlots[0] || { day: 'Minggu', time: '11.00' };
    $('#confirmMentorName').textContent = selectedMentor.name;
    $('#confirmMentorMajor').textContent = selectedMentor.major;
    $('#confirmSessionSummary').textContent = `${count} Sesi - ${firstSlot.day}, ${firstSlot.time}`;

    const chk = $('#chkUseCoupon');
    chk.disabled = state.currentUser.couponCount <= 0;
    if (state.currentUser.couponCount <= 0) chk.checked = false;

    $('#confirmTotalPrice').textContent = formatRupiah(computeBookingTotal());
  }

  function renderCheckoutScreen() {
    $('#checkoutTotalPrice').textContent = formatRupiah(computeBookingTotal());
  }

  function startPaymentProcess() {
    navigateTo('payment-status');
    $('#payStateProcessing').classList.remove('hidden');
    $('#payStateSuccess').classList.add('hidden');
    $('#payStateFailed').classList.add('hidden');

    clearTimeout(paymentTimer);
    paymentTimer = setTimeout(() => {
      completePaymentSuccess();
    }, 2200);
  }

  function completePaymentSuccess() {
    $('#payStateProcessing').classList.add('hidden');
    $('#payStateFailed').classList.add('hidden');
    $('#payStateSuccess').classList.remove('hidden');

    const count = Math.max(1, selectedSlots.length);
    const firstSlot = selectedSlots[0] || { day: 'Minggu', time: '11.00' };

    if ($('#chkUseCoupon')?.checked && state.currentUser.couponCount > 0) {
      state.currentUser.couponCount -= 1;
      $('#chkUseCoupon').checked = false;
    }

    state.currentUser.sessionCount += count;
    const newSession = {
      id: 'hist-' + Date.now(),
      mentorName: selectedMentor.name,
      major: selectedMentor.major,
      summary: `${count} Sesi - ${firstSlot.time}`,
      status: 'Aktif',
      messages: [
        {
          sender: 'mentor',
          text: `Halo! Pembayaran via ${selectedPaymentMethod}${
            selectedPaymentMethod === 'Bank' ? ' (' + selectedBankName + ')' : ''
          } telah terkonfirmasi. Mari kita mulai sesi bimbingan!`,
          time: firstSlot.time
        }
      ]
    };

    state.sessionHistory.unshift(newSession);
    activeChatMentor = {
      name: selectedMentor.name,
      major: `${selectedMentor.major} | Mentor`
    };
    state.activeChatMessages = [...newSession.messages];
    saveState();

    $('#paySuccessDetail').textContent = `Sesi bersama ${selectedMentor.name} (${count} Sesi - ${firstSlot.day}, ${firstSlot.time}) telah aktif.`;
  }

  function triggerPaymentFailed() {
    clearTimeout(paymentTimer);
    $('#payStateProcessing').classList.add('hidden');
    $('#payStateSuccess').classList.add('hidden');
    $('#payStateFailed').classList.remove('hidden');
  }

  /* ==================== HISTORI SESI ==================== */
  let previewEmptyHistory = false;

  function renderHistoryScreen() {
    const container = $('#historyListContainer');
    const emptyBox = $('#emptySessionState');
    const toggleBtn = $('#btnToggleEmptyHistory');

    const shouldShowEmpty = previewEmptyHistory || state.sessionHistory.length === 0;
    container.classList.toggle('hidden', shouldShowEmpty);
    emptyBox.classList.toggle('hidden', !shouldShowEmpty);
    toggleBtn.textContent = previewEmptyHistory ? 'Lihat Daftar Histori' : 'Pratinjau "Belum Ada Sesi"';

    if (shouldShowEmpty) return;

    container.innerHTML = state.sessionHistory
      .map(
        (item) => `
        <article class="history-card">
          <div class="history-card__left">
            <div class="history-avatar">
              <svg viewBox="0 0 24 24" width="54" height="54" fill="currentColor">
                <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z"/>
              </svg>
            </div>
            <div class="history-card__info">
              <h3>${item.mentorName}</h3>
              <p>${item.major}</p>
              <p>${item.summary}</p>
            </div>
          </div>
          <button type="button" class="btn-history-chat" data-hist-id="${item.id}">Lihat Histori Chat</button>
        </article>
      `
      )
      .join('');

    container.querySelectorAll('.btn-history-chat').forEach((btn) => {
      btn.addEventListener('click', () => {
        const found = state.sessionHistory.find((h) => h.id === btn.dataset.histId);
        if (!found) return;
        activeChatMentor = { name: found.mentorName, major: `${found.major} | Mentor` };
        activeArchiveMessages = found.messages || [];
        navigateTo('chat');
        setChatMode(found.status === 'Aktif' ? 'active' : 'finished');
      });
    });
  }

  /* ==================== CHAT ROOM (3 MODES) ==================== */
  function setChatMode(mode) {
    $$('.chat-mode-btn').forEach((b) => b.classList.toggle('active', b.dataset.chatMode === mode));
    $('#chatBodyActive').classList.toggle('hidden', mode !== 'active');
    $('#chatBodyNotStarted').classList.toggle('hidden', mode !== 'not-started');
    $('#chatBodyFinished').classList.toggle('hidden', mode !== 'finished');
    renderChatMessages();
  }

  function renderChatMessages() {
    $('#chatMentorName').textContent = activeChatMentor.name;
    $('#chatMentorMajor').textContent = activeChatMentor.major;

    const activeList = $('#chatMessagesList');
    activeList.innerHTML = state.activeChatMessages
      .map(
        (m) => `
        <div class="chat-bubble ${m.sender === 'user' ? 'chat-bubble--outgoing' : 'chat-bubble--incoming'}">
          <span>${m.text}</span>
          <span class="chat-bubble__time">${m.time}</span>
        </div>
      `
      )
      .join('');
    activeList.scrollTop = activeList.scrollHeight;

    const archiveList = $('#chatArchiveList');
    archiveList.innerHTML = activeArchiveMessages
      .map(
        (m) => `
        <div class="chat-bubble ${m.sender === 'user' ? 'chat-bubble--outgoing' : 'chat-bubble--incoming'}">
          <span>${m.text}</span>
          <span class="chat-bubble__time">${m.time}</span>
        </div>
      `
      )
      .join('');
  }

  const MENTOR_AUTO_REPLIES = [
    'Baik, poin tersebut sudah sangat bagus. Coba perjelas batasan masalahnya agar lebih terukur.',
    'Saya sudah memeriksa bagian tersebut. Struktur argumennya runtut, tinggal tambahkan referensi jurnal terbaru.',
    'Setuju! Mari kita susun kerangka bab berikutnya secara bertahap.',
    'Jika ada bagian kode atau draf dokumen yang masih membingungkan, silakan kirimkan di sini ya.'
  ];

  function sendChatMessage(text) {
    const clean = text.trim();
    if (!clean) return;
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}.${String(now.getMinutes()).padStart(2, '0')}`;

    state.activeChatMessages.push({ sender: 'user', text: clean, time: timeStr });
    saveState();
    renderChatMessages();

    setTimeout(() => {
      const reply = MENTOR_AUTO_REPLIES[Math.floor(Math.random() * MENTOR_AUTO_REPLIES.length)];
      state.activeChatMessages.push({ sender: 'mentor', text: reply, time: timeStr });
      saveState();
      renderChatMessages();
    }, 900);
  }

  /* ==================== PROFILE SCREEN ==================== */
  function renderProfileScreen() {
    const u = state.currentUser;
    $('#profileDisplayName').textContent = u.name;
    $('#profileDisplayFaculty').textContent = u.faculty;
    $('#profileDisplayId').textContent = `NIDN / NIM: ${u.idNumber}`;
    $('#profileDisplayBio').textContent = u.bio;
    $('#profileDisplaySkill').textContent = `Keahlian: ${u.skill}`;
  }

  /* ==================== ADMIN PANEL ==================== */
  function renderAdminScreen() {
    $('#countVerifiedBadge').textContent = state.verifiedMentors.length;
    $('#countPendingBadge').textContent = state.pendingMentors.length;

    $('#tabAdminVerified').classList.toggle('active', adminTab === 'verified');
    $('#tabAdminPending').classList.toggle('active', adminTab === 'pending');

    const grid = $('#adminMentorGrid');

    if (adminTab === 'verified') {
      grid.innerHTML = state.verifiedMentors
        .map(
          (m) => `
          <article class="mentor-card">
            <div class="mentor-card__main">
              <div class="mentor-avatar-md">
                <svg viewBox="0 0 24 24" width="46" height="46" fill="currentColor">
                  <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z"/>
                </svg>
              </div>
              <div class="mentor-card__details">
                <h3 class="mentor-card__name">${m.name}</h3>
                <p class="mentor-card__major">${m.major}</p>
              </div>
            </div>
            <div class="admin-card-actions">
              <button type="button" class="admin-icon-pill" data-admin-action="revenue" data-id="${m.id}" title="Pendapatan Mentor">Rp</button>
              <button type="button" class="admin-icon-pill" data-admin-action="activity" data-id="${m.id}" title="Aktivitas Mentor">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                  <path d="M5 9.2h3V19H5zM10.6 5h2.8v14h-2.8zm5.6 8H19v6h-2.8z"/>
                </svg>
              </button>
              <button type="button" class="admin-icon-pill" data-admin-action="biodata" data-id="${m.id}" title="Biodata Mentor">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2">
                  <line x1="4" y1="7" x2="20" y2="7"/>
                  <line x1="4" y1="12" x2="20" y2="12"/>
                  <line x1="4" y1="17" x2="14" y2="17"/>
                </svg>
              </button>
            </div>
          </article>
        `
        )
        .join('');
    } else {
      if (state.pendingMentors.length === 0) {
        grid.innerHTML = `<p class="empty-caption" style="grid-column:1/-1;text-align:center;padding:32px;">Semua pendaftaran mentor telah diverifikasi!</p>`;
        return;
      }

      grid.innerHTML = state.pendingMentors
        .map(
          (m) => `
          <article class="mentor-card">
            <div class="mentor-card__main">
              <div class="mentor-avatar-md">
                <svg viewBox="0 0 24 24" width="46" height="46" fill="currentColor">
                  <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z"/>
                </svg>
              </div>
              <div class="mentor-card__details">
                <h3 class="mentor-card__name">${m.name}</h3>
                <p class="mentor-card__major">${m.major}</p>
              </div>
            </div>
            <div class="admin-card-actions">
              <button type="button" class="admin-detail-pill" data-admin-action="pending-detail" data-id="${m.id}">Detail</button>
              <button type="button" class="admin-icon-pill" data-admin-action="pending-check" data-id="${m.id}" title="Verifikasi Mentor">&#10003;</button>
            </div>
          </article>
        `
        )
        .join('');
    }

    grid.querySelectorAll('[data-admin-action]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const action = btn.dataset.adminAction;
        const id = btn.dataset.id;

        if (action === 'revenue') openRevenueModal(id);
        if (action === 'activity') openActivityModal(id);
        if (action === 'biodata') openBiodataModal(id);
        if (action === 'pending-detail') openPendingDetailModal(id);
        if (action === 'pending-check') openConfirmVerifyModal(id);
      });
    });
  }

  function openRevenueModal(id) {
    const m = state.verifiedMentors.find((item) => item.id === id);
    if (!m) return;
    const rev = m.revenue || { total: 3500000, remaining: 2150000, withdrawn: 1000000, tax: 350000 };
    $('#revMentorSubtitle').textContent = `${m.name} — ${m.major}`;
    $('#revTotalAmount').textContent = formatRupiah(rev.total);
    $('#revRemaining').textContent = formatRupiah(rev.remaining);
    $('#revWithdrawn').textContent = formatRupiah(rev.withdrawn);
    $('#revTax').textContent = formatRupiah(rev.tax);
    openModal('modalMentorRevenue');
  }

  function openBiodataModal(id) {
    const m = state.verifiedMentors.find((item) => item.id === id);
    if (!m) return;
    $('#bioModalName').textContent = m.name;
    $('#bioModalMajor').textContent = m.major;
    $('#bioModalFields').innerHTML = `
      <div class="biodata-row"><span>Asal Kampus</span><strong>${m.campus || 'Universitas Negeri Semarang'}</strong></div>
      <div class="biodata-row"><span>NIDN</span><strong>${m.nidn || '0012049401'}</strong></div>
      <div class="biodata-row"><span>Media Sesi</span><strong>${m.media}</strong></div>
      <div class="biodata-row"><span>Tarif Per Sesi</span><strong>${formatRupiah(m.price)}</strong></div>
      <div class="biodata-row"><span>LinkedIn</span><strong>${m.linkedin || '-'}</strong></div>
      <div class="biodata-row"><span>Bio</span><strong>${m.bio}</strong></div>
    `;
    openModal('modalMentorBiodata');
  }

  function openActivityModal(id) {
    const m = state.verifiedMentors.find((item) => item.id === id);
    if (!m) return;
    $('#actModalSubtitle').textContent = `${m.name} — ${m.major}`;
    $('#actTotalSessions').textContent = m.totalSessions || 64;
    $('#actRating').textContent = `${m.rating || 4.9} ★`;
    $('#actLogsList').innerHTML = `
      <div class="activity-log-item">Menyelesaikan 2 sesi bimbingan skripsi (${m.major}) — Hari ini</div>
      <div class="activity-log-item">Mendapat ulasan bintang 5 dari mentee — Kemarin</div>
    `;
    openModal('modalMentorActivity');
  }

  function openPendingDetailModal(id) {
    const m = state.pendingMentors.find((item) => item.id === id);
    if (!m) return;
    targetPendingMentorId = id;
    $('#pendDetailName').textContent = m.name;
    $('#pendDetailMajor').textContent = m.major;
    const docs = m.docs || {};
    $('#pendDetailFields').innerHTML = `
      <div class="biodata-row"><span>Asal Kampus</span><strong>${m.campus}</strong></div>
      <div class="biodata-row"><span>Email / No HP</span><strong>${m.email} | ${m.phone}</strong></div>
      <div class="biodata-row"><span>Tarif Diajukan</span><strong>${formatRupiah(m.price)}</strong></div>
      <div class="biodata-row"><span>Berkas KTP & Foto</span><strong>${docs.ktp || 'KTP.pdf'}, ${docs.foto || 'Foto.jpg'}</strong></div>
      <div class="biodata-row"><span>Ijazah & Transkrip</span><strong>${docs.ijazah || 'Ijazah.pdf'}, ${docs.transkrip || 'Transkrip.pdf'}</strong></div>
      <div class="biodata-row"><span>Curriculum Vitae</span><strong>${docs.cv || 'CV.pdf'}</strong></div>
    `;
    openModal('modalPendingDetail');
  }

  function openConfirmVerifyModal(id) {
    const m = state.pendingMentors.find((item) => item.id === id);
    if (!m) return;
    targetPendingMentorId = id;
    $('#confirmVerifyName').textContent = m.name;
    $('#confirmVerifyMajor').textContent = m.major;
    $('#confirmVerifyQuestion').textContent = `anda yakin ingin menyetujui ${m.name} sebagai mentor?`;
    openModal('modalConfirmVerify');
  }

  function approveTargetMentor() {
    if (!targetPendingMentorId) return;
    const idx = state.pendingMentors.findIndex((item) => item.id === targetPendingMentorId);
    if (idx === -1) return;

    const [approved] = state.pendingMentors.splice(idx, 1);
    state.verifiedMentors.unshift({
      id: 'mtr-' + Date.now(),
      name: approved.name,
      major: approved.major,
      media: approved.media || 'All media',
      price: approved.price || 49999,
      rating: 5.0,
      reviews: 1,
      campus: approved.campus,
      nidn: '00' + Math.floor(10000000 + Math.random() * 89999999),
      linkedin: approved.linkedin,
      bio: approved.bio,
      revenue: { total: 0, remaining: 0, withdrawn: 0, tax: 0 },
      totalSessions: 0
    });

    saveState();
    renderAdminScreen();
    openModal('modalVerifySuccess');
    setTimeout(() => {
      closeAllModals();
    }, 1600);
  }

  function rejectTargetMentor() {
    if (!targetPendingMentorId) return;
    state.pendingMentors = state.pendingMentors.filter((item) => item.id !== targetPendingMentorId);
    saveState();
    closeAllModals();
    renderAdminScreen();
    showToast('Pengajuan mentor telah ditolak.');
  }

  /* ==================== VIDEO CALL TIMER ==================== */
  function startVideoCallTimer() {
    let seconds = 0;
    $('#vcMentorTitle').textContent = `Terhubung dengan ${activeChatMentor.name}`;
    $('#vcTimer').textContent = '00:00';
    openModal('modalVideoCall');

    clearInterval(videoCallInterval);
    videoCallInterval = setInterval(() => {
      seconds += 1;
      const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
      const secs = String(seconds % 60).padStart(2, '0');
      $('#vcTimer').textContent = `${mins}:${secs}`;
    }, 1000);
  }

  function stopVideoCallTimer() {
    clearInterval(videoCallInterval);
  }

  /* ==================== GLOBAL EVENT WIRING ==================== */
  function initGlobalEvents() {
    initAuthEvents();

    // Drawer & Notifications
    $('#btnOpenDrawer').addEventListener('click', openDrawer);
    $('#btnCloseDrawer').addEventListener('click', closeDrawer);
    $('#drawerBackdrop').addEventListener('click', closeDrawer);

    $('#btnToggleNotif').addEventListener('click', (e) => {
      e.stopPropagation();
      renderNotifications();
      $('#notifPopover').classList.toggle('hidden');
    });

    $('#btnMarkAllRead').addEventListener('click', () => {
      state.notifications.forEach((n) => (n.read = true));
      saveState();
      renderNotifications();
    });

    document.addEventListener('click', (e) => {
      const pop = $('#notifPopover');
      if (!pop.classList.contains('hidden') && !pop.contains(e.target) && e.target !== $('#btnToggleNotif')) {
        pop.classList.add('hidden');
      }
    });

    $('#btnHeaderProfile').addEventListener('click', () => navigateTo('profile'));

    // Generic data-nav links
    $$('[data-nav]').forEach((el) => {
      el.addEventListener('click', () => {
        navigateTo(el.dataset.nav);
      });
    });

    // Role switchers
    $$('[data-role-switch]').forEach((el) => {
      el.addEventListener('click', () => {
        const role = el.dataset.roleSwitch;
        state.currentUser.role = role;
        if (role === 'admin') {
          state.currentUser.name = 'ADMIN BIMBINGIN';
          saveState();
          navigateTo('admin');
        } else if (role === 'mentor') {
          state.currentUser.name = 'NAMA MENTOR S.PD';
          saveState();
          navigateTo('beranda');
        } else {
          state.currentUser.name = 'NAMA LENGKAP';
          saveState();
          navigateTo('beranda');
        }
        showToast(`Beralih ke mode ${role.toUpperCase()}`);
      });
    });

    $('#btnResetDemo').addEventListener('click', () => {
      localStorage.removeItem(STORAGE_KEY);
      state = JSON.parse(JSON.stringify(DEFAULT_DATA));
      saveState();
      closeDrawer();
      showToast('Data demo dikembalikan ke pengaturan awal.');
      navigateTo('awalan');
    });

    $('#btnLogout').addEventListener('click', () => {
      closeDrawer();
      showToast('Anda telah keluar dari akun.');
      navigateTo('awalan');
    });

    // Beranda stat cards
    $('#cardStatHistori').addEventListener('click', () => navigateTo('histori'));
    $('#cardStatKupon').addEventListener('click', () => {
      showToast(`Kamu memiliki ${state.currentUser.couponCount} kupon diskon Rp 10.000!`);
    });

    // Search & Filter
    $('#searchMentorInput').addEventListener('input', renderSearchMentors);
    $('#btnClearSearch').addEventListener('click', () => {
      $('#searchMentorInput').value = '';
      renderSearchMentors();
    });
    $('#btnToggleFilter').addEventListener('click', () => {
      $('#filterChipsBar').classList.toggle('hidden');
    });
    $$('.filter-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        $$('.filter-chip').forEach((c) => c.classList.remove('active'));
        chip.classList.add('active');
        activeMediaFilter = chip.dataset.media;
        renderSearchMentors();
      });
    });

    // Booking flow
    $('#btnGoPilihSesi').addEventListener('click', () => navigateTo('pilih-sesi'));
    $('#btnConfirmSchedule').addEventListener('click', () => {
      if (selectedSlots.length === 0) {
        showToast('Pilih minimal 1 jadwal sesi yang tersedia.');
        return;
      }
      navigateTo('confirm');
    });
    $('#chkUseCoupon').addEventListener('change', () => {
      $('#confirmTotalPrice').textContent = formatRupiah(computeBookingTotal());
    });
    $('#btnGoCheckout').addEventListener('click', () => navigateTo('checkout'));

    // Payment method options
    $$('.payment-option').forEach((opt) => {
      opt.addEventListener('click', () => {
        $$('.payment-option').forEach((o) => o.classList.remove('selected'));
        opt.classList.add('selected');
        const radio = opt.querySelector('input[type="radio"]');
        if (radio) radio.checked = true;
        selectedPaymentMethod = opt.dataset.method;

        if (selectedPaymentMethod === 'Bank') {
          openModal('modalBankPopup');
        }
      });
    });

    $('#btnConfirmBank').addEventListener('click', () => {
      const checked = $('input[name="bankChoice"]:checked');
      if (checked) {
        selectedBankName = checked.value;
        $('#selectedBankSub').textContent = selectedBankName;
      }
      closeAllModals();
    });

    $('#btnPayNow').addEventListener('click', startPaymentProcess);
    $('#btnForcePayFail').addEventListener('click', triggerPaymentFailed);
    $('#btnOpenActiveChatAfterPay').addEventListener('click', () => {
      navigateTo('chat');
      setChatMode('active');
    });

    // History empty toggle
    $('#btnToggleEmptyHistory').addEventListener('click', () => {
      previewEmptyHistory = !previewEmptyHistory;
      renderHistoryScreen();
    });

    // Chat Room
    $('#btnChatBack').addEventListener('click', () => navigateTo('beranda'));
    $$('.chat-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => setChatMode(btn.dataset.chatMode));
    });
    $('#btnSimulateSessionStart').addEventListener('click', () => setChatMode('active'));

    $('#formSendMessage').addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = $('#chatMessageInput');
      sendChatMessage(inp.value);
      inp.value = '';
    });

    $('#btnChatAttach').addEventListener('click', () => {
      sendChatMessage('[Lampiran] Draft_Skripsi_Bab1_Revisi.pdf');
    });

    $('#btnVoiceNote').addEventListener('click', () => {
      const micBtn = $('#btnVoiceNote');
      if (!isRecordingVoice) {
        isRecordingVoice = true;
        micBtn.classList.add('recording');
        showToast('Merekam pesan suara... Klik ikon mikrofon lagi untuk mengirim.');
      } else {
        isRecordingVoice = false;
        micBtn.classList.remove('recording');
        sendChatMessage('[Pesan Suara • 0:14]');
      }
    });

    $('#btnStartVideoCall').addEventListener('click', startVideoCallTimer);
    $('#btnEndVideoCall').addEventListener('click', () => {
      closeAllModals();
      showToast('Panggilan video berakhir.');
    });
    $('#btnChatInfo').addEventListener('click', () => {
      showToast(`Sesi aktif bersama ${activeChatMentor.name}`);
    });

    // Profile Edit
    $('#btnEditProfile').addEventListener('click', () => {
      const u = state.currentUser;
      $('#editProfName').value = u.name;
      $('#editProfFaculty').value = u.faculty;
      $('#editProfId').value = u.idNumber;
      $('#editProfBio').value = u.bio;
      $('#editProfSkill').value = u.skill;
      $('#profileReadView').classList.add('hidden');
      $('#profileEditForm').classList.remove('hidden');
    });

    $('#btnCancelEditProfile').addEventListener('click', () => {
      $('#profileEditForm').classList.add('hidden');
      $('#profileReadView').classList.remove('hidden');
    });

    $('#profileEditForm').addEventListener('submit', (e) => {
      e.preventDefault();
      state.currentUser.name = $('#editProfName').value.trim() || state.currentUser.name;
      state.currentUser.faculty = $('#editProfFaculty').value.trim() || state.currentUser.faculty;
      state.currentUser.idNumber = $('#editProfId').value.trim() || state.currentUser.idNumber;
      state.currentUser.bio = $('#editProfBio').value.trim() || state.currentUser.bio;
      state.currentUser.skill = $('#editProfSkill').value.trim() || state.currentUser.skill;
      saveState();
      updateHeaderUserInfo();
      renderProfileScreen();
      $('#profileEditForm').classList.add('hidden');
      $('#profileReadView').classList.remove('hidden');
      showToast('Profil berhasil diperbarui.');
    });

    // Admin Tabs & Verification Modals
    $('#tabAdminVerified').addEventListener('click', () => {
      adminTab = 'verified';
      renderAdminScreen();
    });

    $('#tabAdminPending').addEventListener('click', () => {
      adminTab = 'pending';
      renderAdminScreen();
    });

    $('#btnPendingApprove').addEventListener('click', () => {
      openConfirmVerifyModal(targetPendingMentorId);
    });

    $('#btnPendingReject').addEventListener('click', rejectTargetMentor);
    $('#btnCancelVerify').addEventListener('click', closeAllModals);
    $('#btnExecuteVerify').addEventListener('click', approveTargetMentor);

    // Generic Modal Close
    $$('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', closeAllModals);
    });

    $('#modalOverlay').addEventListener('click', (e) => {
      if (e.target === $('#modalOverlay')) closeAllModals();
    });
  }

  /* ==================== BOOTSTRAP ==================== */
  document.addEventListener('DOMContentLoaded', () => {
    initGlobalEvents();
    renderNotifications();
    navigateTo('awalan');
  });
})();