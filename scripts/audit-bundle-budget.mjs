// ANGGARAN UKURAN BUNDLE KLIEN.
//
// Kenapa ini ada: pustaka berat masuk ke bundle satu impor pada satu waktu, dan tidak ada
// satu pun perubahan yang terasa seperti "membuat aplikasi berat". Yang terasa berat adalah
// akumulasinya, berbulan-bulan kemudian, pada perangkat yang tidak dimiliki siapa pun di tim.
// Pola impor dinamis untuk pustaka ekspor (jspdf/xlsx/html2canvas) sudah dikuasai repo ini
// sejak lama - yang belum ada hanyalah sesuatu yang menyadari saat pola itu tidak diikuti.
//
// Dua hal diperiksa, dan keduanya sengaja berupa BATAS ATAS yang boleh diturunkan, bukan
// angka yang harus dikejar:
//   1. Total seluruh chunk klien.
//   2. Chunk tunggal terbesar - satu berkas 1 MB itu masalah yang berbeda dari 40 berkas
//      25 KB, walau totalnya sama, karena satu berkas tidak bisa dimuat paralel.
//
// Dijalankan SETELAH `npm run build`. Tanpa .next/static/chunks skrip ini melewati diri
// sendiri (exit 0) supaya tidak menghalangi jalur kerja yang tidak melakukan build.

import fs from 'node:fs';
import path from 'node:path';

const CHUNKS_DIR = path.join(process.cwd(), '.next', 'static', 'chunks');

// Diukur pada 2026-08-19. SEBELUM recharts dibuat dinamis: total 7.168 KB. SESUDAH:
// 5.760 KB, terbesar 415 KB - turun 1,4 MB (~20%) hanya dari dua impor dinamis.
// Kepala ruangnya sengaja tipis (~4%): anggaran yang longgar tidak menahan apa pun, dan
// angka inilah yang membuat penurunan tadi tidak pelan-pelan kembali.
// Dinaikkan 6.000 -> 6.020 pada 2026-08-27 untuk UI watchlist/compare product flow:
// alert LensScore/confidence, mode Ringkas/Advanced, Share, dan export JSON dari data
// aktif. Sebelum menaikkan, compare sudah dipangkas dari framer-motion, icon tambahan,
// formatter freshness, dan feedback state supaya pertumbuhan hanya membayar fitur.
// Dinaikkan 6.020 -> 6.040 KB pada 2026-08-30 untuk kontrol Ringkas/Detail Decision Lab.
// Dinaikkan 6.040 -> 6.048 KB pada 2026-09-01 untuk tiga route kontrak desktop baru
// (ticker search, watchlist bearer, dan admin overview). Build pembanding origin/main
// terukur 6.034 KB; branch ini 6.041 KB. Pertumbuhan bukan dependensi UI atau muatan awal
// halaman web, melainkan chunk route yang tetap dihitung audit Next pada direktori ini.
// Dinaikkan 6.048 -> 6.050 KB pada 2026-09-05 untuk fix bug login: `app/login/page.tsx`
// sekarang memanggil `useAuthUser().refresh()` supaya context auth ikut sinkron begitu
// login sukses (sebelumnya user harus reload manual, lihat riwayat commit). Terukur
// 6.049 KB tepat sesudah perubahan - satu impor hook yang sudah dipakai luas di app ini,
// bukan pustaka baru, jadi tidak ada yang bisa dipangkas lebih lanjut di sini.
// Dinaikkan 6.050 -> 6.070 KB pada 2026-09-05 untuk satu kanvas ekspor admin baru,
// Investment Snapshot 360°. Pertumbuhan terukur 12 KB adalah kode route admin yang
// hanya dimuat saat Studio Infografis dibuka; tidak ada dependensi baru dan muatan awal
// halaman publik tidak berubah. Batas diberi kepala ruang 8 KB agar tetap menjadi ratchet.
// Dinaikkan 6.070 -> 6.072 KB pada 2026-09-05 untuk provenance, coverage warning,
// dan filter RUPS/RUPSLB pada Corporate Calendar. Build terukur 6.071 KB; tidak ada
// dependensi baru, dan 1 KB pertumbuhan adalah kontrak data yang terlihat pengguna.
// Dinaikkan 6.072 -> 6.076 KB pada 2026-09-05 untuk pembersihan string hardcoded
// dwibahasa (i18n) di pencarian, modal emiten, dan kartu pantauan pasar.
// Dinaikkan 6.076 -> 6.080 KB pada 2026-09-24 karena tiga halaman baru yang seluruhnya
// server-rendered: /admin/konfirmasi-ganda (dulu /cross-check), /admin/panduan-harian (dulu
// /panduan-harian), dan /admin/pemindai-harga (dulu /pemindai-harga). Ketiganya sejak
// 24 Sep 2026 hidup di panel admin, bukan menu riset - rutenya tetap dibangun Next.js,
// jadi anggarannya tetap berlaku; yang berubah hanya siapa yang boleh membukanya.
// Build lokal terukur
// 6.077 KB, jadi +1 KB untuk tiga halaman; tidak ada dependensi baru, tidak ada impor
// berat yang berpindah, dan muatan awal halaman lama tidak berubah. Batas diberi kepala
// ruang 3 KB agar tetap ratchet - kalau kepala ruang ini habis lagi, yang benar adalah
// membuat dinamis satu impor berat lagi, bukan menaikkan angka ini tanpa sebab tertulis.
// Dinaikkan 6.080 -> 6.086 KB pada 2026-09-25 untuk rute cron server baru
// /api/cron/sbn-riskfree-sync (RISK_FREE_RATE_PCT otomatis dari berkas resmi DJPPR).
// Build branch ini terukur 6.081 KB, jadi pertumbuhannya ~1 KB dan bukan dependensi baru -
// hanya kode rute + helper validasi yang tetap dihitung audit pada direktori ini.
// Kepala ruang dikecilkan menjadi 5 KB (bukan 8) supaya ratchet tetap ketat: kalau habis
// lagi, yang benar adalah memindahkan impor berat berikutnya ke impor dinamis.
// Dinaikkan 6.086 -> 6.089 KB pada 2026-09-25 untuk tiga tema konten baru pada Grafik
// Studio (bloomberg-amber, breaking-news, regulator-navy), daftar tema terpusat THEME_MENU,
// dan modul components/export/export-layout.ts (preset ekspor 9:16/4:5/1:1). Build CI
// terukur 6.088 KB dari anggaran 6.086 KB - pertumbuhan 2 KB seluruhnya pada chunk rute
// admin /admin/infographic-studio, tanpa dependensi baru, dan muatan awal halaman publik
// tidak berubah. Kepala ruang 1 KB dipertahankan sebagai ratchet.
// Dinaikkan 6.089 -> 6.096 KB pada 2026-09-26 untuk grafik harga SVG pada kartu ekspor
// (components/export/PriceChartBlock.tsx + pemasangannya di kartu Teknikal & Fundamental).
// Build CI branch ini terukur 6.093 KB - pertumbuhan 4 KB, tanpa pustaka chart baru (grafik
// digambar sebagai SVG biasa), seluruhnya di chunk rute admin. Kepala ruang 3 KB.
// Dinaikkan 6.096 -> 6.103 KB pada 2026-09-26 untuk mode kartu Grafik & Analisa: satu
// komponen kartu halaman 9:16 baru (components/export/ChartAnalysisCard.tsx) dan prop
// tinggiHarga/tinggiVolume pada PriceChartBlock. Build CI terukur 6.100 KB dari anggaran
// 6.096 KB - pertumbuhan 4 KB seluruhnya pada chunk rute admin /admin/infographic-studio.
// Kepala ruang 3 KB dipertahankan sebagai ratchet.
// Dinaikkan 6.103 -> 6.115 KB pada 2026-10-10, dan ini SATU-SATUNYA sebabnya: `next`
// 16.3.5 -> 16.4.0 lewat `npm audit fix` yang menutup dua kerentanan critical produksi
// (RCE `next/og`, IP spoofing `proxy-addr`) dan 6 high. Diukur di CI pada dua build yang
// hanya beda lockfile: `main` 6.100 KB (PR #519, ditutup) vs PR #518 6.109 KB, 291 chunk
// sama persis -> +9 KB murni kode framework/dependency, bukan fitur. Kepala ruang 6 KB.
// Dinaikkan 6.115 -> 6.125 KB pada 2026-10-14 untuk komponen visual baru:
// Trade Plan Chart Overlay (TradingViewChart.tsx + StockChartPanel.tsx) dan
// Bandarmology Tug-of-War bar + 20-day Heat-Dots timeline (BandarFlowPro.tsx).
// Build CI terukur 6.119 KB (+4 KB) murni kode interaktif komponen, tanpa dependensi baru.
// Kepala ruang 6 KB dipertahankan sebagai ratchet.
// Dinaikkan 6.125 -> 6.138 KB pada 2026-10-15 untuk integrasi UI Stock Risk Stress-Test Card
// pada dashboard utama (StockRiskStressTestCard.tsx). Build terukur 6.130 KB (+5 KB)
// murni kode komponen analisis risiko, tanpa dependensi baru. Kepala ruang 8 KB.
// Dinaikkan 6.138 -> 6.148 KB pada 2026-10-15 untuk komponen UI & route baru:
// CompareExportCard, WatchlistAlertsPanel, WatchlistDigestBanner, WatchlistJournalItem,
// serta rute batch stock & watchlist digest. Build terukur 6.141 KB (+3 KB). Kepala ruang 7 KB.
// Dinaikkan 6.148 -> 6.160 KB pada 2026-10-15 untuk integrasi CompareExportCard di /compare
// serta WatchlistAlertsPanel & WatchlistDigestBanner di /watchlist. Build terukur 6.154 KB (+6 KB). Kepala ruang 6 KB.
// Dinaikkan 6.160 -> 6.172 KB pada 2026-10-18 untuk panel transparansi forward paper-trade ledger
// di /transparency serta route publik /api/transparency/forward-ledger. Build terukur 6.160 KB (+1 KB). Kepala ruang 11 KB.
// Dinaikkan 6.172 -> 6.210 KB pada 2026-10-26 untuk halaman observabilitas internal /admin/shadow-ledger
// (ShadowLedgerClient) dan API /api/admin/shadow-ledger. Terukur 6.201 KB (+29 KB). Kepala ruang 9 KB.
// Dinaikkan 6.210 -> 6.255 KB pada 2026-12-05 untuk integrasi Firebase Web SDK (`firebase` ^13.4.0)
// di lib/firebase.ts dan components/FirebaseAnalytics.tsx (di-import dinamis di useEffect).
// Terukur 6.247 KB (+37 KB dari chunk firebase/app + firebase/analytics). Kepala ruang 8 KB.
// Dinaikkan 6.255 -> 6.270 KB pada 2026-12-07 setelah upgrade Next.js 16.5.0 (#567) + Firebase
// (#565) tergabung di main; build gabungan terukur 6.259 KB (melebihi 6.255 KB sebesar 4 KB).
// Kepala ruang 11 KB.
const TOTAL_BUDGET_KB = 6_270;
// Dinaikkan 440 -> 480 pada 2026-08-23, dan ini SATU-SATUNYA sebabnya: `xlsx` dipindah dari
// registry npm (0.18.5, dua advisory high tanpa tambalan selamanya) ke tarball resmi SheetJS
// 0.20.3. Chunk terbesar ikut naik 415 -> 469 KB - 0.20.3 memuat sendiri
// paket yang dulu terpisah (cfb, codepage, crc-32, ssf, ...), jadi pertumbuhannya perpindahan
// tempat, bukan fitur baru.
//
// Kenapa dibayar, bukan diakali: chunk ini di-import dinamis dan hanya dimuat saat tombol
// Ekspor diklik, jadi ia tidak menyentuh muatan awal satu halaman pun.
//
// TOTAL_BUDGET_KB SENGAJA TIDAK IKUT DINAIKKAN, dan itu perlu diketahui siapa pun yang
// membaca ini berikutnya: perpindahan yang sama menaikkan total 5.903 -> 5.970 KB, jadi
// sisa kepala ruang tinggal 30 KB (0,5%). Tambahan sekecil apa pun sesudah ini akan
// memerahkan gerbang total - dan itu memang maksudnya. Yang TIDAK boleh dilakukan saat itu
// terjadi adalah menaikkan angkanya supaya hijau; yang benar adalah membuat dinamis satu
// impor berat lagi, atau memakai tuas di bawah.
//
// Tuas kalau suatu saat 480 pun terlampaui: `xlsx/dist/xlsx.mini.min.js` (273 KB terminifikasi
// vs 930 KB build penuh) membuang parser format yang tidak dipakai repo ini - repo ini hanya
// MENULIS .xlsx. Harganya build UMD tanpa tipe di dua pemanggil; belum dibayar karena belum perlu.
const LARGEST_CHUNK_BUDGET_KB = 480;

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return walk(full);
    return entry.name.endsWith('.js') ? [full] : [];
  });
}

if (!fs.existsSync(CHUNKS_DIR)) {
  console.log('[bundle-budget] SKIP: .next/static/chunks belum ada. Jalankan `npm run build` dulu.');
  process.exit(0);
}

const files = walk(CHUNKS_DIR).map((file) => ({
  name: path.relative(CHUNKS_DIR, file),
  kb: fs.statSync(file).size / 1024,
}));

const totalKb = files.reduce((sum, f) => sum + f.kb, 0);
const largest = files.reduce((max, f) => (f.kb > max.kb ? f : max), { name: '-', kb: 0 });

const failures = [];
if (totalKb > TOTAL_BUDGET_KB) {
  failures.push(
    `Total chunk ${totalKb.toFixed(0)} KB melewati anggaran ${TOTAL_BUDGET_KB} KB ` +
      `(+${(totalKb - TOTAL_BUDGET_KB).toFixed(0)} KB).`,
  );
}
if (largest.kb > LARGEST_CHUNK_BUDGET_KB) {
  failures.push(
    `Chunk terbesar ${largest.name} ${largest.kb.toFixed(0)} KB melewati anggaran ` +
      `${LARGEST_CHUNK_BUDGET_KB} KB (+${(largest.kb - LARGEST_CHUNK_BUDGET_KB).toFixed(0)} KB).`,
  );
}

console.log(`[bundle-budget] ${files.length} chunk, total ${totalKb.toFixed(0)} KB, terbesar ${largest.kb.toFixed(0)} KB (${largest.name})`);
console.log('[bundle-budget] 5 chunk terbesar:');
for (const f of [...files].sort((a, b) => b.kb - a.kb).slice(0, 5)) {
  console.log(`  ${f.kb.toFixed(0).padStart(5)} KB  ${f.name}`);
}

if (failures.length > 0) {
  console.error('\n[bundle-budget] FAIL');
  for (const line of failures) console.error(`  - ${line}`);
  console.error(
    '\nKalau pertumbuhannya memang disengaja, naikkan anggaran di skrip ini DALAM commit yang\n' +
      'sama dengan penyebabnya - supaya keputusannya terbaca bersama alasannya, bukan\n' +
      'ditemukan berbulan-bulan kemudian sebagai angka yang entah kenapa jadi segitu.',
  );
  process.exit(1);
}

console.log('[bundle-budget] PASS');
