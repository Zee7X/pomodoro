# Business Requirements Document (BRD)
## Aplikasi Pomodoro (PWA)

| | |
|---|---|
| Versi dokumen | 0.1 (draf) |
| Tanggal | 8 Desember 2026 |
| Pemilik | Rizick (Zee7X) |
| Status | Menunggu review |

---

## 1. Ringkasan

Proyek ini membangun aplikasi timer Pomodoro berbasis web yang bisa di-*install* di laptop sebagai Progressive Web App (PWA). Aplikasi membantu pengguna bekerja dalam sesi fokus berdurasi tetap yang diselingi istirahat, mencatat sesi yang selesai, dan menampilkan statistik produktivitas sederhana.

Aplikasi berjalan sepenuhnya di perangkat pengguna. Tidak ada server, akun, maupun pengumpulan data.

## 2. Latar Belakang dan Masalah

- Orang yang bekerja di laptop (pelajar, mahasiswa, developer, pekerja jarak jauh) sering kehilangan fokus karena gangguan dan bekerja terlalu lama tanpa istirahat.
- Teknik Pomodoro (25 menit fokus, 5 menit istirahat) sudah dikenal luas. Masalahnya, banyak aplikasi Pomodoro yang ada:
  - menampilkan iklan atau mengunci fitur dasar di balik langganan,
  - mewajibkan akun dan mengirim data ke server,
  - berat karena dibangun dengan Electron (100 MB ke atas), atau
  - timer-nya meleset saat tab browser tidak aktif.

## 3. Tujuan Bisnis

| ID | Tujuan | Ukuran keberhasilan |
|---|---|---|
| BO-1 | Menyediakan timer Pomodoro yang gratis, ringan, dan tanpa akun | Bisa dipakai penuh tanpa login. Ukuran unduhan awal di bawah 500 KB (gzip) |
| BO-2 | Menjaga privasi pengguna | Tidak ada data yang keluar dari perangkat. Tanpa analytics pihak ketiga |
| BO-3 | Bisa dipakai seperti aplikasi desktop | Bisa di-*install* dari Chrome/Edge dan berjalan offline |
| BO-4 | Membuka jalan ke aplikasi desktop di masa depan | Logika inti terpisah dari UI sehingga bisa dipakai ulang di Tauri |
| BO-5 | Menjadi proyek portofolio yang rapi *(asumsi, perlu dikonfirmasi)* | Kode di GitHub publik, ada README, dan Lighthouse PWA lolos |

## 4. Ruang Lingkup

### 4.1 Termasuk (In Scope)
- Timer Pomodoro dengan fase fokus, istirahat pendek, dan istirahat panjang
- Pengaturan durasi dan perilaku timer
- Notifikasi dan bunyi saat fase berakhir
- Instalasi sebagai PWA dan dukungan offline
- Daftar tugas sederhana yang terhubung dengan sesi (Tahap 2)
- Riwayat dan statistik sesi (Tahap 2)

### 4.2 Tidak Termasuk (Out of Scope)
- Akun pengguna, login, dan sinkronisasi antarperangkat
- Server atau backend
- Aplikasi mobile native
- Fitur kolaborasi atau tim
- Shortcut keyboard global, ikon system tray, dan pemblokiran aplikasi/situs. Fitur ini tidak bisa dibuat di PWA dan baru dipertimbangkan kalau proyek pindah ke Tauri.
- Monetisasi (iklan, langganan)

## 5. Pemangku Kepentingan

| Peran | Pihak | Tanggung jawab |
|---|---|---|
| Pemilik produk dan developer | Rizick (Zee7X) | Menentukan prioritas, membangun, dan merilis |
| Pengguna akhir | Pengguna laptop yang ingin fokus | Memakai aplikasi dan memberi masukan |

## 6. Target Pengguna

| Segmen | Kebutuhan utama |
|---|---|
| Pelajar dan mahasiswa | Sesi belajar terstruktur, lalu melihat berapa lama sudah belajar |
| Developer dan pekerja kreatif | Timer yang tidak mengganggu, shortcut keyboard, dan mode gelap |
| Pekerja jarak jauh | Pengingat istirahat supaya tidak bekerja berjam-jam tanpa jeda |

## 7. Kebutuhan Bisnis

| ID | Kebutuhan | Prioritas |
|---|---|---|
| BR-1 | Pengguna bisa menjalankan siklus Pomodoro lengkap tanpa konfigurasi apa pun | Wajib |
| BR-2 | Pengguna diberi tahu saat fase berakhir, termasuk saat tab tidak aktif | Wajib |
| BR-3 | Timer tetap akurat walaupun tab di background atau halaman di-*refresh* | Wajib |
| BR-4 | Pengguna bisa menyesuaikan durasi dan perilaku timer | Wajib |
| BR-5 | Aplikasi bisa di-*install* dan dipakai tanpa internet | Wajib |
| BR-6 | Semua data tersimpan lokal di perangkat pengguna | Wajib |
| BR-7 | Pengguna bisa mengaitkan sesi dengan tugas tertentu | Sebaiknya (Tahap 2) |
| BR-8 | Pengguna bisa melihat riwayat dan statistik fokus | Sebaiknya (Tahap 2) |
| BR-9 | Pengguna bisa mengekspor dan mengimpor datanya | Opsional (Tahap 2) |

## 8. Indikator Keberhasilan

Karena aplikasi tidak memakai analytics, keberhasilan diukur dari hal yang bisa dicek langsung:

| Indikator | Target |
|---|---|
| Lighthouse: Performance, Accessibility, Best Practices | ≥ 90 untuk masing-masing |
| Kriteria installable PWA | Lolos di Chrome dan Edge |
| Akurasi timer setelah 25 menit di tab background | Selisih ≤ 1 detik |
| Ukuran bundle awal (gzip) | < 500 KB |
| Waktu sampai aplikasi bisa dipakai (koneksi 4G) | < 2 detik |
| Masukan pengguna awal | Dikumpulkan lewat GitHub Issues *(kalau repo publik)* |

## 9. Batasan

- **Teknologi:** web (React + TypeScript) yang di-*deploy* sebagai PWA statis.
- **Biaya:** nol rupiah. Hosting memakai layanan statis gratis seperti GitHub Pages, Netlify, Vercel, atau Cloudflare Pages.
- **Platform browser:** fokus ke Chrome dan Edge di desktop. Firefox dan Safari didukung untuk fungsi inti, tetapi instalasi PWA dan Document Picture-in-Picture bisa tidak tersedia.
- **Keterbatasan PWA:** notifikasi tidak bisa muncul kalau browser benar-benar ditutup.

## 10. Asumsi

- Pengguna memakai browser modern versi terbaru.
- Pengguna mengizinkan notifikasi browser. Kalau tidak diizinkan, aplikasi tetap bisa dipakai dengan bunyi dan perubahan judul tab.
- Bahasa UI awal adalah Bahasa Indonesia *(perlu dikonfirmasi)*.
- Proyek dikerjakan oleh satu orang.

## 11. Risiko

| Risiko | Dampak | Kemungkinan | Mitigasi |
|---|---|---|---|
| Browser memperlambat timer di tab background | Timer meleset | Tinggi | Sisa waktu dihitung dari `endTime - Date.now()`, bukan dari jumlah tick |
| Pengguna menolak izin notifikasi | Fase berakhir tanpa diketahui | Sedang | Cadangan berupa bunyi dan judul tab. Izin diminta saat pengguna menekan Start pertama kali, disertai penjelasan |
| Browser memblokir audio otomatis | Bunyi tidak keluar | Tinggi | Audio "dibuka" saat interaksi pertama (klik Start) |
| Data lokal terhapus saat cache browser dibersihkan | Riwayat hilang | Sedang | Meminta persistent storage (`navigator.storage.persist()`), plus fitur ekspor/impor |
| Fitur tertentu tidak didukung semua browser | Pengalaman berbeda antarbrowser | Sedang | Deteksi fitur. Fitur yang tidak didukung disembunyikan, bukan dibiarkan rusak |

## 12. Tahapan Rilis

| Tahap | Isi | Perkiraan |
|---|---|---|
| Tahap 1 (MVP) | Timer, pengaturan, notifikasi, bunyi, shortcut, PWA offline | 1–2 minggu |
| Tahap 2 | Tugas, riwayat dan statistik, tema, mini timer, badge ikon, ekspor/impor | 2–3 minggu |
| Tahap 3 (opsional) | Versi desktop dengan Tauri: tray, shortcut global, blokir gangguan | Ditentukan kemudian |

Perkiraan ini mengasumsikan satu developer yang bekerja paruh waktu.

## 13. Persetujuan

| Nama | Peran | Tanggal | Status |
|---|---|---|---|
| Rizick | Pemilik produk | | Menunggu |
