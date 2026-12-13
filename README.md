# ASTA Digital Scoring

Aplikasi skoring digital untuk pertandingan **Asosiasi Seni Tarung Tradisi (ASTA) Indonesia**, berjalan di **Google Apps Script** dengan **Google Sheet** sebagai penyimpanan data. Dipakai bersama oleh banyak perangkat (HP/tablet/laptop/TV) dalam satu event, masing-masing dengan peran sendiri.

Mendukung dua jenis pertandingan:

- **Tarung** — Seni Tarung Tradisi (Sudut Putih vs Sudut Hitam), 3 juri tap-tap skor, timer ronde, keputusan otomatis dari suara terbanyak juri.
- **Seni** — Seni Gerak Rasa, dengan tiga pilihan form: *Form Penilaian Gerak Rasa*, *Markah Pencak Silat Tradisional (A–H)*, atau *Markah 3 form* (4 juri).

---

## Fitur utama

| Area | Fitur |
|---|---|
| Event | Buat Event, Gabung Event (kode 4 angka), Riwayat Event; banyak event bisa berjalan bersamaan |
| Keamanan | PIN per peran per event (Admin, Dewan Hakim, Wasit/Juri, Time Keeper, Koreksi); riwayat PIN tercatat |
| Juri | Posisi juri dipilih sekali dan terkunci per perangkat; Admin dapat melepas posisi |
| Tarung | Ketuk +1, tombol +3, usap ke atas −1; input terkunci 15 detik setelah waktu ronde habis |
| Seni | Ketuk nilai per butir, semua butir wajib diisi, potongan waktu otomatis |
| Dewan Hakim | Rekap per ronde/per unsur dengan persentase, pengurangan nilai, koreksi ber-PIN, keputusan khusus, penetapan nilai (Markah 3 form) |
| Admin | Data atlet/peserta, aktifkan partai, waktu bawaan & waktu khusus partai, umumkan hasil, rekap & peringkat |
| Monitor/TV | Papan tampilan penonton (skor, waktu, pemenang, peringkat) |
| Rekap | Otomatis tersimpan ke Google Sheet saat hasil diumumkan |
| Lainnya | Tarik layar ke bawah untuk refresh tanpa keluar peran |

## Struktur repositori

| File | Isi |
|---|---|
| [Code.gs](Code.gs) | Server (Apps Script): data, PIN, timer, rekap ke Sheet |
| [index.html](index.html) | Semua tampilan (satu halaman untuk semua peran). Dipakai GitHub Pages, dan isinya sama dengan file **Index** di Apps Script |
| [manifest.webmanifest](manifest.webmanifest), [sw.js](sw.js), icon-192/512.png | Agar aplikasi bisa dipasang (PWA) dari GitHub Pages |
| [appsscript.json](appsscript.json) | Manifest Apps Script (zona waktu, Web App) |
| [INSTALASI.md](INSTALASI.md) | Cara memasang & men-deploy |
| [PANDUAN.md](PANDUAN.md) | Panduan penggunaan per peran |
| [PENILAIAN.md](PENILAIAN.md) | Aturan nilai Tarung & Seni yang dipakai aplikasi |
| [STRUKTUR-DATA.md](STRUKTUR-DATA.md) | Tab & kolom di Google Sheet |
| [CHANGELOG.md](CHANGELOG.md) | Catatan versi |

## Cara kerja

```
Perangkat (HP/iPad/TV)  →  https://globalsportmanagement.github.io/ASTA-Digital-Scoring/   (tampilan, GitHub Pages)
                               │  fetch POST {fn, args}
                               ▼
                         Google Apps Script Web App /exec   (server: doPost)
                               │
                               ▼
                         Google Sheet   (Event, Partai, Rekap, Log)
```

Alamat yang dipakai petugas selalu **github.io**. Aplikasi juga bisa dibuka langsung dari link Apps Script `/exec` (tampilan yang sama).

## Mulai cepat

1. Buat Google Sheet baru (mis. *ASTA Digital Scoring*), salin ID-nya.
2. Buka **Ekstensi → Apps Script**, buat file `Code.gs` dan `Index.html` (nama file HTML: **Index**), tempel isi `Code.gs` dan `index.html` dari repositori ini.
3. Isi `SHEET_ID` di bagian atas `Code.gs` (atau biarkan kosong bila script dibuat dari Sheet tersebut).
4. **Terapkan → Deployment baru → Aplikasi web**, *Jalankan sebagai: Saya*, *Akses: Siapa saja*.
5. Salin link Web App `/exec`, tempel ke `API_URL` di bagian atas `<script>` pada `index.html`.
6. Aktifkan **Settings → Pages → Deploy from a branch → main / (root)**.
7. Buka `https://<owner>.github.io/<repo>/` → **Buat Event**.

Detail lengkap: [INSTALASI.md](INSTALASI.md).

## Link per peran

Alamat utama: **https://globalsportmanagement.github.io/ASTA-Digital-Scoring/**

```
./                          Halaman awal (Buat / Gabung / Riwayat Event)
./?ev=KODE                  Pilih peran untuk event
./?ev=KODE&role=admin       Admin
./?ev=KODE&role=dewan       Dewan Hakim
./?ev=KODE&role=wasit       Wasit / Juri
./?ev=KODE&role=timer       Time Keeper
./?ev=KODE&role=tv          Monitor / TV (tanpa PIN)
```

**Pasang sebagai aplikasi:** iPhone/iPad (Safari) → *Bagikan → Tambah ke Layar Utama*. Android (Chrome) → menu ⋮ → *Instal aplikasi*.

## Catatan penting

- **Time Keeper wajib menjalankan timer.** Pada Tarung, input juri terkunci 15 detik setelah waktu ronde habis. Pada Seni, potongan waktu dihitung dari stopwatch Time Keeper.
- **Tab "Riwayat PIN" di Sheet berisi PIN.** Jangan bagikan Sheet ke petugas lain.
- Sinkronisasi antar perangkat memakai *polling* ±1–1,5 detik, jadi wajar ada jeda sekitar 1–2 detik.
- Sumber aturan: *Materi Sertifikasi Wasit/Juri Tingkat Provinsi 2026* dan *Technical Handbook ASTA FORMASPROV Jabar 2026*. Lihat [PENILAIAN.md](PENILAIAN.md) untuk bagian yang disesuaikan.

## Lisensi

Belum ditentukan. Tambahkan file `LICENSE` sesuai kebijakan organisasi sebelum repositori dibuat publik.
