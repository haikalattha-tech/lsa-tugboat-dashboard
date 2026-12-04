# Dashboard Peralatan Keselamatan (LSA) Tugboat (< 250 GT)

Website statis untuk pemantauan inventaris dan masa berlaku peralatan keselamatan jiwa di laut (**Life-Saving Appliances / LSA**) pada armada **10 Tugboat (< 250 GT)**, terintegrasi dengan tautan jadwal pengingat **Google Calendar (H-2 bulan, 09:00 WIB)**.

## Fitur Utama

- **Ringkasan Eksekutif**: KPI armada, total unit LSA (`270 pcs`), deteksi otomatis item kedaluwarsa/kritis (≤ 2 bulan), lini masa masa berlaku, distribusi kategori, dan status cepat 10 tugboat.
- **Matriks Armada (10 × 8)**: Tampilan tabel matriks dan kartu per kapal dengan pencarian nama tugboat, filter kategori (`Pyrotechnics`, `HRU`, `Elektronik`), serta filter status.
- **Tambah & Kelola Kapal**: Tambah kapal tugboat baru (nama, seri, GT) maupun hapus kapal dari armada, dengan inisialisasi otomatis seluruh daftar LSA aktif.
- **Tambah & Kelola Peralatan LSA**: Tambah item keselamatan baru (nama, kategori, qty/kapal, satuan, masa berlaku, spesifikasi, dan tautan Google Calendar opsional) serta hapus atau perbarui massal seluruh armada.
- **Pembaruan Data Lokal & Backup JSON**: Edit qty dan masa berlaku per kapal (tersimpan otomatis di `localStorage`), lengkapi dengan fitur **Backup JSON** & **Impor JSON** untuk membagikan pembaruan data ke perangkat lain, serta tombol reset ke data standar.
- **Katalog 8 Item LSA**: Rekap kebutuhan per kapal, total kebutuhan armada (`× 10 kapal`), status dinamis, dan akses langsung ke event pengingat terkait.
- **Tab Jadwal Pengingat (Google Calendar & Apple Calendar `.ics`)**: Tautan langsung ke 5 event Google Calendar (H-2 bulan, 09:00 WIB) tanpa duplikasi event, serta tombol **Unduh ke Apple Calendar (`.ics`)** untuk semua event maupun per item (termasuk item LSA baru yang ditambahkan, lengkap dengan alarm notifikasi macOS/iOS).
- **Ekspor CSV, Cetak Laporan & Mode Gelap**: Unduh laporan inventaris ke format CSV (kompatibel Microsoft Excel), cetak laporan rapi, serta toggle tema terang/gelap.

## Data Armada (10 Tugboat < 250 GT)

1. TB Patria 4
2. TB Patria 8
3. TB Patria 16
4. TB Patria 24
5. TB Patria 30
6. TB Patria 34
7. TB Patria 38
8. TB Patria 42
9. TB Patria 49
10. TB Brahma 2

## Data 8 Item LSA

| Item LSA | Kategori | Qty / Kapal | Total 10 Kapal | Expired |
| --- | --- | ---: | ---: | --- |
| HRU EPIRB | HRU | 1 pcs | 10 pcs | Agustus 2026 |
| Line Throwing | Pyrotechnics | 2 pcs | 20 pcs | September 2026 |
| Smoke Signal | Pyrotechnics | 2 pcs | 20 pcs | September 2026 |
| Red Hand Flare | Pyrotechnics | 6 pcs | 60 pcs | September 2026 |
| Rocket Parachute | Pyrotechnics | 12 pcs | 120 pcs | September 2026 |
| SART | Elektronik | 1 pcs | 10 pcs | Desember 2028 |
| HRU Liferaft | HRU | 2 pcs | 20 pcs | Januari 2029 |
| EPIRB | Elektronik | 1 pcs | 10 pcs | Agustus 2032 |
| **Total** | | **27 pcs** | **270 pcs** | |

## Jadwal Pengingat Google Calendar (H-2 Bulan, 09:00 WIB)

1. **HRU EPIRB** (1 Jun 2026) — [Buka Event Google Calendar](https://www.google.com/calendar/event?eid=b2RhZDduc2lrb29hY3BkczQ5Y2RsdHZtMWsgaGFpa2FsYXR0aGFAbQ)
2. **Pyrotechnics** (1 Jul 2026) — [Buka Event Google Calendar](https://www.google.com/calendar/event?eid=NnA1OGg0a2VvZTY4ZnBnZmtxNmJ2MXBrZW8gaGFpa2FsYXR0aGFAbQ)
3. **SART** (1 Okt 2028) — [Buka Event Google Calendar](https://www.google.com/calendar/event?eid=NWc4ODJjNmJlcnRxaHJxZXRldHUwM3VmdTQgaGFpa2FsYXR0aGFAbQ)
4. **HRU Liferaft** (1 Nov 2028) — [Buka Event Google Calendar](https://www.google.com/calendar/event?eid=N21ndHBhaThxMmVsa2FtMmJlamljbmZjNXMgaGFpa2FsYXR0aGFAbQ)
5. **EPIRB** (1 Jun 2032) — [Buka Event Google Calendar](https://www.google.com/calendar/event?eid=cWcybDdzM25vNTlrYnBiMzQ2OXU4ZjZrYW8gaGFpa2FsYXR0aGFAbQ)

## Struktur File

```text
lsa-tugboat-dashboard/
├── index.html     # Struktur halaman & 4 tab utama dashboard
├── styles.css     # Desain responsif, tema terang/gelap, dan gaya cetak
├── app.js         # Data armada, kalkulasi status dinamis, filter, modal, & ekspor CSV
├── netlify.toml   # Konfigurasi deployment statis & security headers Netlify
└── README.md      # Dokumentasi proyek
```

## Menjalankan Secara Lokal

Buka langsung `index.html` di browser, atau jalankan server statis lokal:

```bash
python3 -m http.server 8080
```

Lalu buka `http://localhost:8080` di browser.

## Publikasi Online (Agar Bisa Diakses Orang Lain via Internet)

### Opsi 1: Deploy ke Netlify (Direkomendasikan)
Repositori ini sudah dilengkapi `netlify.toml` (`publish = "."`), sehingga dapat langsung dihubungkan ke Netlify dari GitHub tanpa perintah build tambahan:
1. Buka [app.netlify.com](https://app.netlify.com) → **Add new project** → **Import an existing project**.
2. Pilih **GitHub** dan pilih repositori `lsa-tugboat-dashboard`.
3. Klik **Deploy** — dalam ~30 detik situs aktif dengan URL publik HTTPS (`https://*.netlify.app`).

### Opsi 2: Aktifkan GitHub Pages
1. Buka tab **Settings → Pages** di repositori GitHub Anda.
2. Pada bagian **Build and deployment**, pilih **Source: Deploy from a branch**, lalu pilih branch `main` dan folder `/ (root)`.
3. Klik **Save** — dashboard dapat diakses publik melalui `https://<username>.github.io/lsa-tugboat-dashboard/`.
