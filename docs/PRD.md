# Product Requirements Document (PRD)
## Aplikasi Pomodoro (PWA)

| | |
|---|---|
| Versi dokumen | 0.1 (draf) |
| Tanggal | 8 Desember 2026 |
| Pemilik | Rizick (Zee7X) |
| Dokumen terkait | [BRD.md](./BRD.md) |
| Status | Menunggu review |

---

## 1. Ringkasan Produk

Timer Pomodoro berbasis web yang bisa di-*install* sebagai PWA di laptop. Aplikasi ini ringan, berjalan offline, tanpa akun, dan semua data tersimpan di perangkat pengguna.

## 2. Tujuan dan Non-Tujuan

### Tujuan
- Pengguna bisa mulai sesi fokus dengan satu klik.
- Timer akurat walaupun tab tidak aktif atau halaman di-*refresh*.
- Pengguna selalu tahu saat fase berakhir.
- Aplikasi terasa seperti aplikasi desktop: bisa di-*install*, offline, dan punya shortcut keyboard.

### Non-Tujuan
- Sinkronisasi antarperangkat dan akun pengguna
- Manajemen proyek lengkap. Daftar tugas sengaja dibuat sederhana.
- Fitur yang butuh akses sistem operasi: shortcut global, system tray, dan blokir aplikasi

## 3. Persona

**Dina, mahasiswa (21)**
Belajar di laptop sambil sering tergoda membuka media sosial. Ia ingin timer yang langsung jalan tanpa perlu diatur, dan ingin tahu berapa jam ia belajar minggu ini.

**Bayu, developer (28)**
Bekerja berjam-jam di depan editor kode. Ia ingin timer yang bisa dikendalikan dengan keyboard, punya mode gelap, dan tidak mengganggu, tetapi tetap mengingatkannya untuk istirahat.

## 4. User Stories

| ID | Sebagai... | Saya ingin... | Supaya... | Tahap |
|---|---|---|---|---|
| US-1 | pengguna | memulai sesi fokus dengan satu klik | bisa langsung bekerja | 1 |
| US-2 | pengguna | menjeda dan melanjutkan timer | bisa menangani gangguan mendadak | 1 |
| US-3 | pengguna | diberi tahu saat sesi selesai walaupun sedang di aplikasi lain | tidak lupa istirahat | 1 |
| US-4 | pengguna | aplikasi otomatis berpindah ke istirahat yang tepat | tidak perlu menghitung sesi sendiri | 1 |
| US-5 | pengguna | mengubah durasi fokus dan istirahat | sesuai dengan ritme kerja saya | 1 |
| US-6 | pengguna | melihat sisa waktu di judul tab | tidak perlu membuka tab aplikasi | 1 |
| US-7 | pengguna | mengendalikan timer dengan keyboard | tidak perlu memakai mouse | 1 |
| US-8 | pengguna | meng-*install* aplikasi dan memakainya offline | bisa membukanya seperti aplikasi biasa | 1 |
| US-9 | pengguna | memilih tugas yang sedang dikerjakan | tahu waktu yang dihabiskan per tugas | 2 |
| US-10 | pengguna | melihat statistik harian dan mingguan | bisa memantau kebiasaan fokus saya | 2 |
| US-11 | pengguna | memakai mode gelap | mata tidak lelah saat malam | 2 |
| US-12 | pengguna | menampilkan timer mini yang selalu di atas | bisa melihat waktu sambil bekerja di aplikasi lain | 2 |
| US-13 | pengguna | mengekspor dan mengimpor data | data aman kalau cache browser terhapus | 2 |

## 5. Kebutuhan Fungsional

Prioritas memakai MoSCoW: **M** = Must, **S** = Should, **C** = Could.

### 5.1 Timer (Tahap 1)

| ID | Kebutuhan | Prioritas |
|---|---|---|
| FR-T1 | Ada tiga fase: Fokus (default 25 menit), Istirahat Pendek (default 5 menit), dan Istirahat Panjang (default 15 menit) | M |
| FR-T2 | Istirahat Panjang muncul setelah N sesi fokus (default N = 4) | M |
| FR-T3 | Tombol Start, Pause, Resume, Reset (mengulang fase saat ini), dan Skip (lompat ke fase berikutnya) | M |
| FR-T4 | Sisa waktu tampil dalam format `MM:SS` dengan indikator progres melingkar | M |
| FR-T5 | Sisa waktu dihitung dari `endTime - Date.now()` | M |
| FR-T6 | Status timer disimpan di `localStorage` dan dipulihkan setelah *refresh*. Kalau `endTime` sudah lewat saat halaman dibuka lagi, fase dianggap selesai | M |
| FR-T7 | Saat fase selesai, aplikasi pindah ke fase berikutnya. Fase baru mulai otomatis atau menunggu klik, sesuai pengaturan | M |
| FR-T8 | Penanda sesi ke berapa dalam siklus, misalnya "Sesi 2 dari 4" | M |
| FR-T9 | Judul tab menampilkan `MM:SS · Nama Fase` saat timer berjalan | M |
| FR-T10 | Warna tema berubah sesuai fase | S |

**Kriteria penerimaan (contoh untuk FR-T5 dan FR-T6):**
- Diberikan timer fokus 25 menit berjalan, ketika tab disembunyikan selama 25 menit, maka saat tab dibuka lagi fase sudah berganti dan selisih waktunya ≤ 1 detik.
- Diberikan timer berjalan dengan sisa 10:00, ketika halaman di-*refresh*, maka timer tetap berjalan dengan sisa sekitar 10:00 dikurangi waktu *refresh*.
- Diberikan timer di-*pause* pada 07:30, ketika halaman di-*refresh*, maka timer tetap ter-*pause* pada 07:30.

### 5.2 Notifikasi dan Suara (Tahap 1)

| ID | Kebutuhan | Prioritas |
|---|---|---|
| FR-N1 | Izin notifikasi diminta saat pengguna menekan Start pertama kali, bukan saat halaman dimuat | M |
| FR-N2 | Notifikasi sistem muncul saat fase berakhir, berisi fase yang selesai dan fase berikutnya. Notifikasi dikirim lewat `ServiceWorkerRegistration.showNotification` | M |
| FR-N3 | Mengklik notifikasi membawa fokus ke jendela aplikasi | S |
| FR-N4 | Bunyi saat fase berakhir. Pengguna bisa memilih dari 2–3 jenis bunyi, mengatur volume, atau mematikannya | M |
| FR-N5 | Audio di-*unlock* saat interaksi pertama supaya tidak diblokir browser | M |
| FR-N6 | Kalau izin notifikasi ditolak, tampilkan pesan sekali bahwa aplikasi akan memakai bunyi dan judul tab saja | S |

### 5.3 Pengaturan (Tahap 1)

| ID | Kebutuhan | Default | Prioritas |
|---|---|---|---|
| FR-S1 | Durasi Fokus (1–120 menit) | 25 | M |
| FR-S2 | Durasi Istirahat Pendek (1–60 menit) | 5 | M |
| FR-S3 | Durasi Istirahat Panjang (1–60 menit) | 15 | M |
| FR-S4 | Jumlah sesi sebelum Istirahat Panjang (1–10) | 4 | M |
| FR-S5 | Otomatis mulai istirahat | Mati | M |
| FR-S6 | Otomatis mulai fokus setelah istirahat | Mati | M |
| FR-S7 | Jenis dan volume bunyi | Bel, 70% | M |
| FR-S8 | Notifikasi aktif/nonaktif | Aktif | M |
| FR-S9 | Tombol kembalikan ke default | | S |

- Pengaturan disimpan di `localStorage` dan berlaku langsung.
- Mengubah durasi saat timer berjalan tidak memengaruhi fase yang sedang berjalan. Durasi baru berlaku mulai fase berikutnya.
- Input divalidasi. Nilai di luar rentang tidak bisa disimpan.

### 5.4 Shortcut Keyboard (Tahap 1)

| Tombol | Aksi |
|---|---|
| `Space` | Start / Pause / Resume |
| `R` | Reset fase saat ini |
| `S` | Skip ke fase berikutnya |
| `,` | Buka pengaturan |
| `?` | Tampilkan daftar shortcut |

Shortcut tidak aktif saat kursor berada di kolom input.

### 5.5 PWA (Tahap 1)

| ID | Kebutuhan | Prioritas |
|---|---|---|
| FR-P1 | Web App Manifest dengan nama, ikon (192, 512, dan maskable), warna tema, dan `display: standalone` | M |
| FR-P2 | Service worker menyimpan semua aset statis di cache sehingga aplikasi berjalan offline | M |
| FR-P3 | Tombol "Install aplikasi" muncul kalau browser mendukung (`beforeinstallprompt`) | S |
| FR-P4 | Saat ada versi baru, tampilkan "Versi baru tersedia, muat ulang?" alih-alih memperbarui diam-diam | M |

### 5.6 Tugas (Tahap 2)

| ID | Kebutuhan | Prioritas |
|---|---|---|
| FR-K1 | Tambah, ubah, hapus, dan tandai selesai tugas | M |
| FR-K2 | Pilih satu tugas aktif. Sesi fokus yang selesai tercatat ke tugas tersebut | M |
| FR-K3 | Estimasi jumlah Pomodoro per tugas, dan tampilkan progres "2/4" | S |
| FR-K4 | Urutkan tugas dengan *drag and drop* | C |
| FR-K5 | Hapus semua tugas yang sudah selesai | S |

### 5.7 Riwayat dan Statistik (Tahap 2)

| ID | Kebutuhan | Prioritas |
|---|---|---|
| FR-H1 | Setiap fase fokus yang selesai dicatat: waktu mulai, waktu selesai, durasi, dan ID tugas. Fase yang di-*skip* atau di-*reset* tidak dihitung | M |
| FR-H2 | Ringkasan hari ini: jumlah sesi dan total menit fokus | M |
| FR-H3 | Grafik batang 7 hari terakhir | M |
| FR-H4 | Streak, yaitu jumlah hari berturut-turut dengan minimal satu sesi | S |
| FR-H5 | Waktu fokus per tugas | S |
| FR-H6 | Ekspor dan impor semua data dalam format JSON | S |

### 5.8 Lainnya (Tahap 2)

| ID | Kebutuhan | Prioritas |
|---|---|---|
| FR-X1 | Tema terang, gelap, dan ikuti sistem | M |
| FR-X2 | Timer mini memakai Document Picture-in-Picture. Tombolnya hanya muncul kalau browser mendukung | S |
| FR-X3 | Badge berisi sisa menit di ikon aplikasi lewat Badging API, kalau didukung | C |
| FR-X4 | Meminta persistent storage supaya data tidak mudah terhapus | S |

## 6. Kebutuhan Non-Fungsional

| ID | Kategori | Kebutuhan |
|---|---|---|
| NFR-1 | Akurasi | Selisih timer ≤ 1 detik per fase, termasuk saat tab di background |
| NFR-2 | Performa | Lighthouse Performance ≥ 90. Bundle awal < 500 KB (gzip) |
| NFR-3 | Aksesibilitas | Lighthouse Accessibility ≥ 90. Semua kontrol bisa dipakai dengan keyboard. Kontras warna memenuhi WCAG AA. Sisa waktu diumumkan ke screen reader setiap menit, bukan setiap detik |
| NFR-4 | Privasi | Tidak ada request jaringan ke pihak ketiga. Tanpa analytics, cookie, maupun pelacakan |
| NFR-5 | Offline | Semua fitur berjalan tanpa internet setelah kunjungan pertama |
| NFR-6 | Kompatibilitas | Chrome dan Edge (dua versi terakhir) didukung penuh. Firefox dan Safari didukung untuk timer, pengaturan, dan bunyi |
| NFR-7 | Responsif | Tampilan nyaman dari lebar 360 px sampai 1920 px |
| NFR-8 | Keandalan | Data rusak di storage tidak membuat aplikasi *crash*. Aplikasi kembali ke default dan menampilkan peringatan |
| NFR-9 | Keterpeliharaan | Logika timer berupa fungsi murni tanpa ketergantungan pada React dan diuji dengan unit test |

## 7. Desain dan Alur Layar

### Layar
1. **Utama:** tab fase (Fokus, Istirahat Pendek, Istirahat Panjang), timer besar dengan progres melingkar, tombol kontrol, penanda sesi, dan tugas aktif (Tahap 2).
2. **Pengaturan:** panel samping atau modal.
3. **Tugas (Tahap 2):** daftar di bawah timer.
4. **Statistik (Tahap 2):** halaman atau modal terpisah.
5. **Bantuan shortcut:** modal kecil.

### Alur fase

```
          Start
 [Idle] ───────► [Fokus berjalan] ──selesai──► sesi ke-N?
   ▲                │  ▲                          │
   │           Pause│  │Resume          ya ◄──────┴──────► tidak
   │                ▼  │                 │                   │
   │            [Fokus jeda]             ▼                   ▼
   │                               [Istirahat Panjang]  [Istirahat Pendek]
   │                                     │                   │
   └──────────── selesai (auto-start mati) ◄─────────────────┘
```

### Prinsip UI
- Timer adalah elemen paling menonjol di layar.
- Satu aksi utama yang jelas, yaitu tombol Start/Pause yang besar.
- Tanpa animasi yang mengganggu saat fase fokus.

## 8. Arsitektur Teknis

### Stack

| Lapisan | Teknologi |
|---|---|
| Build | Vite |
| UI | React + TypeScript |
| State | Zustand (dengan middleware `persist`) |
| Styling | Tailwind CSS |
| PWA | `vite-plugin-pwa` (Workbox) |
| Penyimpanan | `localStorage` untuk pengaturan dan status timer. IndexedDB lewat Dexie untuk tugas dan riwayat (Tahap 2) |
| Grafik | Recharts atau SVG buatan sendiri (Tahap 2) |
| Test | Vitest + React Testing Library |
| Hosting | GitHub Pages / Netlify / Vercel / Cloudflare Pages |

### Struktur folder

```
src/
  features/
    timer/
      engine.ts        # state machine murni (tanpa React)
      engine.test.ts
      store.ts         # Zustand store
      components/
    settings/
    tasks/             # Tahap 2
    stats/             # Tahap 2
  lib/
    notifications.ts
    audio.ts
    storage.ts
    shortcuts.ts
  App.tsx
  main.tsx
```

### Model data

```ts
type Phase = 'focus' | 'shortBreak' | 'longBreak';
type Status = 'idle' | 'running' | 'paused';

interface TimerState {
  phase: Phase;
  status: Status;
  endTime: number | null;      // epoch ms, terisi saat running
  remainingMs: number;         // terisi saat paused/idle
  completedFocusInCycle: number;
}

interface Settings {
  focusMin: number;
  shortBreakMin: number;
  longBreakMin: number;
  longBreakInterval: number;
  autoStartBreaks: boolean;
  autoStartFocus: boolean;
  sound: 'bell' | 'chime' | 'digital' | 'none';
  volume: number;              // 0–1
  notifications: boolean;
  theme: 'light' | 'dark' | 'system'; // Tahap 2
}

// Tahap 2 (IndexedDB)
interface Task {
  id: string;
  title: string;
  estimate: number | null;
  completedPomodoros: number;
  done: boolean;
  order: number;
  createdAt: number;
}

interface SessionRecord {
  id: string;
  startedAt: number;
  endedAt: number;
  durationMs: number;
  taskId: string | null;
}
```

### Cara kerja timer
- Saat Start: `endTime = Date.now() + remainingMs`.
- Saat Pause: `remainingMs = endTime - Date.now()`, lalu `endTime = null`.
- UI diperbarui setiap ~250 ms dengan `setInterval`. Nilai yang tampil selalu dihitung ulang dari `endTime`, sehingga interval yang diperlambat browser tidak membuat timer meleset.
- Saat event `visibilitychange` (tab kembali aktif), status langsung dicek ulang.
- Keterbatasan: kalau tab di background, notifikasi bisa terlambat beberapa detik karena browser memperlambat timer. Ini masih dalam batas NFR-1 di Chrome/Edge, tetapi perlu diverifikasi saat pengujian.

## 9. Rencana Rilis

| Milestone | Isi | Kriteria selesai |
|---|---|---|
| M1: Kerangka | Vite + React + TS + Tailwind + PWA, CI build | Aplikasi kosong bisa di-*install* dan di-*deploy* |
| M2: Timer inti | FR-T1 sampai FR-T10, unit test engine | Semua kriteria penerimaan timer lolos |
| M3: Notifikasi, suara, pengaturan, shortcut | FR-N, FR-S, shortcut | Uji manual di Chrome, Edge, dan Firefox |
| M4: Rilis MVP | FR-P, poles UI, aksesibilitas | Target Lighthouse tercapai, *deploy* publik |
| M5: Tahap 2 | Tugas, statistik, tema, PiP, ekspor/impor | Sesuai kebutuhan fungsional Tahap 2 |

## 10. Pengujian

- **Unit test:** transisi state machine (start, pause, resume, reset, skip, selesai, siklus istirahat panjang) dan pemulihan status setelah *refresh*.
- **Uji manual:** akurasi timer di tab background selama 25 menit, notifikasi saat jendela lain aktif, mode offline, instalasi PWA, dan alur pembaruan versi.
- **Lighthouse:** dijalankan sebelum setiap rilis.

## 11. Pertanyaan Terbuka

| # | Pertanyaan | Asumsi sementara |
|---|---|---|
| 1 | Bahasa UI: Indonesia, Inggris, atau keduanya? | Indonesia, dengan teks dikumpulkan di satu file supaya mudah diterjemahkan |
| 2 | Nama aplikasi? | Belum ditentukan |
| 3 | Repo GitHub baru di akun Zee7X? Publik atau privat? | Publik, nama `pomodoro-pwa` |
| 4 | Hosting di mana? | GitHub Pages |
| 5 | Apakah proyek ini juga untuk portofolio? | Ya |
