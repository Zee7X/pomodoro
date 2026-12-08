# Fokus: Aplikasi Pomodoro PWA

Timer Pomodoro berbasis web yang ringan, offline-first, tanpa akun, dan seluruh data tersimpan lokal di perangkat pengguna.

Repositori ini berisi dokumen kebutuhan ([BRD](docs/BRD.md) & [PRD](docs/PRD.md)) serta paket desain UI lengkap hasil ekspor FigCraft di direktori `design/` agar bisa langsung diakses secara online oleh developer maupun coding agent (seperti Kiro).

## Struktur Repositori

- [docs/BRD.md](docs/BRD.md): Business Requirements Document
- [docs/PRD.md](docs/PRD.md): Product Requirements Document
- [index.html](index.html): Portal pratinjau desain statis (siap di-host via GitHub Pages)
- [design/Fokus-Pomodoro-PWA.figcraft](design/Fokus-Pomodoro-PWA.figcraft): File sumber FigCraft
- [design/prototype-layar-utama.html](design/prototype-layar-utama.html): Prototipe HTML interaktif untuk layar utama (Desktop Terang/Gelap, Tablet, Mobile PWA)
- [design/prototype-modal-state.html](design/prototype-modal-state.html): Prototipe HTML interaktif untuk Pengaturan, Statistik, Pintasan Keyboard, Mini Timer PiP, dan State UI
- [design/design-context.json](design/design-context.json): Spesifikasi JSON terstruktur seluruh komponen, ukuran, spasi, dan tipografi
- [design/tokens/](design/tokens/): Variabel tema Light & Dark (`tokens.css`, `tokens-tailwind.css`, `tokens.dtcg.json`)
- [design/screens/](design/screens/): Render PNG resolusi 2x untuk setiap layar, modal, dan state UI
- [design/assets/](design/assets/): Seluruh ikon vektor SVG dan ilustrasi PNG transparan (`assets/illustrations/`)

## Panduan Singkat untuk Agent / Developer

1. Baca [docs/PRD.md](docs/PRD.md) dan [docs/BRD.md](docs/BRD.md) sebagai acuan arsitektur dan kriteria penerimaan.
2. Gunakan token warna pada [design/tokens/tokens-tailwind.css](design/tokens/tokens-tailwind.css) atau [design/tokens/tokens.css](design/tokens/tokens.css) untuk mode Terang dan Gelap.
3. Lihat [design/design-context.json](design/design-context.json) serta gambar referensi di [design/screens/](design/screens/) untuk layout responsif Desktop, Tablet, Mobile PWA, serta modal Pengaturan, Statistik, dan Pintasan Keyboard.
4. Aset ilustrasi transparan tersedia di [design/assets/illustrations/](design/assets/illustrations/) (`focus_light.png`, `focus_dark.png`, `short_break_light.png`, `short_break_dark.png`).
