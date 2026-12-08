// Membuat ikon PWA (PNG) dari logo Fokus di design/assets/5aff2a58810914bd.svg.
// Hasilnya sudah di-commit ke public/, jadi skrip ini hanya perlu dijalankan
// ulang kalau logo berubah:
//
//   npm install --no-save sharp
//   node scripts/generate-icons.mjs

import { mkdir, writeFile } from 'node:fs/promises'
import sharp from 'sharp'

const BG = '#F5F5F4'
const DIAL = '#1A1A1A'
const HAND = '#9E1B1B'

// Logo dalam koordinat 32x32 (sama dengan aset desain).
const logo = `
  <circle cx="16" cy="16" r="12" fill="#FFFFFF" stroke="${DIAL}" stroke-width="2"/>
  <path d="M16 9 L16 16 L21 19" fill="none" stroke="${HAND}" stroke-width="2"
        stroke-linecap="round" stroke-linejoin="round"/>`

/** scale = porsi lebar ikon yang ditempati logo (32 unit). */
function iconSvg(size, { scale, rounded }) {
  const logoPx = size * scale
  const offset = (size - logoPx) / 2
  const r = rounded ? size * 0.22 : 0
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    <rect width="${size}" height="${size}" rx="${r}" fill="${BG}"/>
    <g transform="translate(${offset} ${offset}) scale(${logoPx / 32})">${logo}</g>
  </svg>`
}

const outputs = [
  { file: 'pwa-192x192.png', size: 192, scale: 0.8, rounded: true },
  { file: 'pwa-512x512.png', size: 512, scale: 0.8, rounded: true },
  // Maskable: logo harus muat di zona aman (lingkaran 80% di tengah).
  { file: 'maskable-512x512.png', size: 512, scale: 0.6, rounded: false },
  { file: 'apple-touch-icon.png', size: 180, scale: 0.7, rounded: false },
]

await mkdir('public', { recursive: true })
for (const o of outputs) {
  await sharp(Buffer.from(iconSvg(o.size, o))).png().toFile(`public/${o.file}`)
  console.log('public/' + o.file)
}

await writeFile(
  'public/favicon.svg',
  `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">${logo}</svg>\n`,
)
console.log('public/favicon.svg')

// Ilustrasi asli berukuran ~800 px tetapi tampil di 120–160 px.
// Versi 3x sudah cukup tajam di layar retina dan jauh lebih kecil.
const illustrations = [
  { name: 'focus_light', width: 360 },
  { name: 'focus_dark', width: 360 },
  { name: 'short_break_light', width: 480 },
  { name: 'short_break_dark', width: 480 },
]
await mkdir('src/assets/illustrations', { recursive: true })
for (const { name, width } of illustrations) {
  const out = `src/assets/illustrations/${name}.png`
  await sharp(`design/assets/illustrations/${name}.png`)
    .resize({ width })
    .png({ compressionLevel: 9, palette: true })
    .toFile(out)
  console.log(out)
}
