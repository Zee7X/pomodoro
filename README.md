# Fokus: Aplikasi Pomodoro PWA

Timer Pomodoro berbasis web yang ringan, offline-first, tanpa akun, dan seluruh data tersimpan lokal di perangkat pengguna.

Kebutuhan produk ada di [BRD](docs/BRD.md) dan [PRD](docs/PRD.md). Paket desain UI hasil ekspor FigCraft ada di `design/`.

## Fitur

- Timer Fokus, Istirahat Pendek, dan Istirahat Panjang dengan siklus otomatis (default 25/5/15, istirahat panjang setiap 4 sesi)
- Timer tetap akurat di tab background dan setelah halaman di-*refresh*
- Notifikasi sistem, tiga pilihan bunyi, sisa waktu di judul tab, dan badge di ikon aplikasi
- Pintasan keyboard: `Spasi` mulai/jeda, `R` ulang fase, `S` lewati fase, `,` pengaturan, `?` daftar pintasan
- Daftar tugas dengan estimasi Pomodoro. Sesi fokus yang selesai tercatat ke tugas aktif
- Statistik hari ini, grafik 7 hari, streak, waktu fokus per tugas, serta ekspor/impor JSON
- Tema terang, gelap, atau ikuti sistem
- Timer mini mengambang lewat Document Picture-in-Picture (Chrome/Edge)
- Bisa di-*install* sebagai PWA dan berjalan offline

## Menjalankan

Butuh Node.js 22 atau lebih baru.

```bash
npm install
npm run dev        # server pengembangan
npm test           # unit test (Vitest)
npm run lint       # oxlint
npm run build      # build produksi ke dist/
npm run preview    # menyajikan dist/ secara lokal
```

Service worker hanya aktif di build produksi (`npm run build` lalu `npm run preview`).

## Deploy

Workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) mem-*build* dan men-*deploy* ke GitHub Pages setiap ada push ke `main`. Aktifkan sekali di **Settings → Pages → Source: GitHub Actions**.

Aplikasi akan tersedia di `https://<user>.github.io/pomodoro/`, galeri desain di `/pomodoro/design/`, dan dokumen di `/pomodoro/docs/`.

Untuk hosting di root domain (Netlify, Vercel, Cloudflare Pages), cukup jalankan `npm run build` tanpa `BASE_PATH` dan sajikan folder `dist/`.

## Struktur Kode

```
src/
  features/
    timer/      engine.ts (state machine murni + test), store, jam di Web Worker, UI timer
    settings/   validasi pengaturan, store, modal Pengaturan
    tasks/      akses IndexedDB, daftar tugas
    stats/      perhitungan statistik, ekspor/impor, modal Statistik
    pip/        timer mini (Document Picture-in-Picture)
    ui/         header, tema, pintasan keyboard, pesan status
  lib/          audio (Web Audio), notifikasi, IndexedDB (Dexie), localStorage, PWA
  i18n/id.ts    semua teks UI
  sw.ts         service worker (Workbox)
```

Catatan teknis:

- **Akurasi timer.** Saat berjalan, yang disimpan adalah waktu selesai (`endTime`). Sisa waktu selalu dihitung dari `endTime - Date.now()`. Detak UI berasal dari Web Worker supaya tidak diperlambat browser di tab background.
- **Penyimpanan.** Pengaturan dan status timer ada di `localStorage`. Tugas dan riwayat sesi ada di IndexedDB. Data rusak tidak membuat aplikasi *crash*: aplikasi kembali ke default dan menampilkan peringatan.
- **Privasi.** Tidak ada request ke pihak ketiga. Font Nunito Sans ikut di-*bundle*.
- **Keterbatasan PWA.** Notifikasi tidak bisa muncul kalau browser benar-benar ditutup.

## Struktur Repositori

- [docs/](docs/): BRD dan PRD
- [design/index.html](design/index.html): galeri pratinjau desain statis
- [design/Fokus-Pomodoro-PWA.figcraft](design/Fokus-Pomodoro-PWA.figcraft): file sumber FigCraft
- [design/prototype-layar-utama.html](design/prototype-layar-utama.html) dan [design/prototype-modal-state.html](design/prototype-modal-state.html): prototipe HTML interaktif
- [design/design-context.json](design/design-context.json): spesifikasi komponen, ukuran, spasi, dan tipografi
- [design/tokens/](design/tokens/): token warna Terang dan Gelap. `src/index.css` mengimpor `tokens-tailwind.css` langsung, jadi perubahan token langsung berlaku di aplikasi
- [design/screens/](design/screens/): render PNG setiap layar, modal, dan state UI
- [design/assets/](design/assets/): ikon SVG dan ilustrasi PNG asli
- [scripts/generate-icons.mjs](scripts/generate-icons.mjs): membuat ikon PWA dan ilustrasi berukuran kecil dari aset desain
