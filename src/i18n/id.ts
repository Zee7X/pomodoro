import type { Phase } from '../features/timer/engine'

/**
 * Semua teks UI dalam Bahasa Indonesia dikumpulkan di sini supaya mudah
 * diterjemahkan nanti (PRD, pertanyaan terbuka #1).
 */
const PHASE: Record<Phase, string> = {
  focus: 'Fokus',
  shortBreak: 'Istirahat Pendek',
  longBreak: 'Istirahat Panjang',
}

const PHASE_LOWER: Record<Phase, string> = {
  focus: 'fokus',
  shortBreak: 'istirahat pendek',
  longBreak: 'istirahat panjang',
}

export const t = {
  appName: 'Fokus',
  appTitle: 'Timer Pomodoro',

  phase: PHASE,
  phaseShort: {
    focus: 'Fokus',
    shortBreak: 'Ist. Pendek',
    longBreak: 'Ist. Panjang',
  } satisfies Record<Phase, string>,
  phaseLower: PHASE_LOWER,

  timer: {
    start: 'MULAI',
    pause: 'JEDA',
    resume: 'LANJUT',
    reset: 'Ulang fase',
    skip: 'Lewati fase',
    phasePicker: 'Pilih fase',
    session: (n: number, total: number) => `Sesi ${n} dari ${total}`,
    afterSession: (phase: Phase, n: number, total: number) =>
      `${capitalize(PHASE_LOWER[phase])} · Setelah sesi ${n} dari ${total}`,
    savedLocally: 'Tersimpan lokal',
    offlineReady: 'Offline siap',
    paused: 'Dijeda',
    confirmSwitch: 'Timer sedang berjalan. Pindah fase dan ulang timer?',
    announce: (minutes: number, phase: Phase) =>
      `Sisa ${minutes} menit, ${PHASE_LOWER[phase]}`,
    announceDone: (phase: Phase) => `${PHASE[phase]} selesai`,
    shortcutHint: 'Spasi: Mulai atau Jeda  ·  R: Ulang fase  ·  S: Lewati fase  ·  ?: Pintasan',
    progress: 'Sisa waktu',
  },

  title: {
    running: (time: string, phase: Phase) => `${time} · ${PHASE[phase]}`,
    paused: (time: string) => `${time} · Dijeda`,
    idle: 'Fokus · Timer Pomodoro',
  },

  notify: {
    focusDoneTitle: 'Sesi fokus selesai',
    breakDoneTitle: 'Istirahat selesai',
    nextBreak: (phase: Phase, minutes: number, auto: boolean) =>
      auto
        ? `${PHASE[phase]} ${minutes} menit sudah dimulai.`
        : `Waktunya ${PHASE_LOWER[phase]} (${minutes} menit).`,
    nextFocus: (auto: boolean) =>
      auto ? 'Sesi fokus berikutnya sudah dimulai.' : 'Siap untuk sesi fokus berikutnya?',
    deniedTitle: 'Notifikasi browser tidak diizinkan',
    deniedBody: 'Aplikasi tetap memberi tahu saat fase selesai melalui bunyi alarm dan judul tab browser.',
    close: 'Tutup',
  },

  storageError: {
    title: 'Data penyimpanan lokal tidak dapat dibaca',
    body: 'Aplikasi kembali ke pengaturan bawaan agar timer tetap berjalan normal. Anda dapat mengimpor cadangan JSON jika ada.',
    ok: 'Mengerti',
    dbTitle: 'Riwayat dan daftar tugas tidak dapat dibuka',
    dbBody: 'Browser menolak akses IndexedDB (mis. mode privat). Timer tetap bisa dipakai, tetapi tugas dan riwayat tidak tersimpan.',
  },

  header: {
    install: 'Pasang Aplikasi',
    installShort: 'Pasang',
    updateAvailable: 'Versi baru tersedia, muat ulang?',
    reload: 'Muat ulang',
    miniTimer: 'Buka timer mini',
    miniTimerClose: 'Tutup timer mini',
    stats: 'Statistik & riwayat',
    theme: 'Ganti tema terang/gelap',
    shortcuts: 'Pintasan keyboard',
    settings: 'Pengaturan',
  },

  tasks: {
    title: 'Daftar Tugas',
    total: (n: number) => `Total Pomodoro: ${pad2(n)}`,
    totalLabel: 'Total Pomodoro',
    add: '+ Tambah Tugas Baru',
    addMobile: 'Tambah Tugas Baru',
    addFirst: '+ Tambah Tugas Pertama',
    emptyTitle: 'Belum ada tugas tercatat',
    emptyBody: 'Tambahkan tugas untuk melacak jumlah sesi Pomodoro yang Anda selesaikan per pekerjaan.',
    doneInfo: (n: number) => `${n} tugas selesai · Klik tugas untuk mengaktifkan`,
    activateHint: 'Klik tugas untuk mengaktifkan',
    clearDone: 'Hapus selesai',
    confirmClearDone: (n: number) => `Hapus ${n} tugas yang sudah selesai?`,
    titleLabel: 'Nama tugas',
    titlePlaceholder: 'Apa yang ingin Anda kerjakan?',
    estimateLabel: 'Estimasi Pomodoro',
    save: 'Simpan',
    cancel: 'Batal',
    edit: 'Ubah',
    delete: 'Hapus',
    confirmDelete: (title: string) => `Hapus tugas "${title}"?`,
    more: (title: string) => `Opsi untuk ${title}`,
    markDone: (title: string) => `Tandai "${title}" selesai`,
    markUndone: (title: string) => `Tandai "${title}" belum selesai`,
    activate: (title: string) => `Aktifkan tugas ${title}`,
    deactivate: (title: string) => `Nonaktifkan tugas ${title}`,
    activeBadge: 'aktif',
    loadingTitle: 'Memuat riwayat sesi dan daftar tugas...',
    loadingBody: 'Membaca penyimpanan lokal IndexedDB di perangkat Anda.',
    titleRequired: 'Nama tugas wajib diisi.',
  },

  settings: {
    title: 'Pengaturan',
    durations: 'Durasi Timer (menit)',
    focus: 'Fokus',
    shortBreak: 'Ist. Pendek',
    longBreak: 'Ist. Panjang',
    interval: 'Interval Istirahat Panjang',
    intervalUnit: 'sesi',
    range: (min: number, max: number) => `(${min}-${max})`,
    invalid: (min: number, max: number) => `Masukkan angka bulat ${min}–${max}.`,
    durationNote: 'Perubahan durasi berlaku mulai fase berikutnya.',
    autoStartBreaks: 'Otomatis mulai istirahat',
    autoStartFocus: 'Otomatis mulai fokus setelah istirahat',
    sound: 'Jenis bunyi selesai fase',
    sounds: { bell: 'Bel', chime: 'Lonceng', digital: 'Digital' },
    volume: (pct: number) => `Volume bunyi (${pct}%)`,
    volumeMuted: 'Volume bunyi (mati)',
    notifications: 'Notifikasi browser saat fase selesai',
    notificationsBlocked: 'Izin notifikasi diblokir di browser. Ubah lewat pengaturan situs.',
    notificationsUnsupported: 'Browser ini tidak mendukung notifikasi.',
    theme: 'Tema tampilan',
    themes: { light: 'Terang', dark: 'Gelap', system: 'Sistem' },
    resetDefaults: 'Kembalikan ke default',
    autosaved: 'Tersimpan otomatis di perangkat',
    close: 'Tutup pengaturan',
  },

  stats: {
    title: 'Statistik & Riwayat',
    subtitle: 'Tersimpan lokal di browser Anda',
    sessionsToday: 'Sesi hari ini',
    sessions: (n: number) => `${n} sesi`,
    focusToday: 'Total fokus hari ini',
    minutes: (n: number) => `${n} menit`,
    streak: 'Streak beruntun',
    days: (n: number) => `${n} hari`,
    chartTitle: 'Menit fokus harian, 7 hari terakhir',
    today: 'Hari Ini',
    weekdays: ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'],
    chartSummary: (rows: string) => `Menit fokus per hari: ${rows}`,
    perTask: 'Waktu fokus per tugas hari ini',
    perTaskRow: (sessions: number, minutes: number) => `${sessions} sesi · ${minutes} menit`,
    noTask: 'Tanpa tugas',
    deletedTask: 'Tugas terhapus',
    emptyToday: 'Belum ada sesi fokus selesai hari ini.',
    footer: 'Semua data tersimpan lokal di perangkat Anda.',
    import: 'Impor JSON',
    export: 'Ekspor JSON',
    confirmImport: 'Impor akan mengganti semua tugas, riwayat, dan pengaturan saat ini. Lanjutkan?',
    importOk: (tasks: number, sessions: number) =>
      `Impor berhasil: ${tasks} tugas dan ${sessions} sesi.`,
    importFailed: 'File tidak valid. Pastikan file berasal dari Ekspor JSON aplikasi Fokus.',
    close: 'Tutup statistik',
  },

  shortcuts: {
    title: 'Pintasan Keyboard',
    toggle: 'Mulai, jeda, atau lanjutkan timer',
    reset: 'Ulang fase saat ini',
    skip: 'Lewati ke fase berikutnya',
    settings: 'Buka panel pengaturan',
    help: 'Tampilkan daftar pintasan',
    space: 'Spasi',
    note: 'Pintasan nonaktif saat mengetik di kolom input.',
    close: 'Tutup pintasan',
  },

  pip: {
    title: 'Fokus · Timer Mini',
    header: (phase: Phase, n: number, total: number) => `${PHASE[phase]} · Sesi ${n}/${total}`,
  },
}

export function pad2(n: number): string {
  return String(n).padStart(2, '0')
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1)
}
