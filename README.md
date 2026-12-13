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

```
asta-digital-scoring/
├── src/
│   ├── Code.gs            # Server (Apps Script): data, PIN, timer, rekap ke Sheet
│   ├── Index.html         # Semua tampilan (satu halaman untuk semua peran)
│   └── appsscript.json    # Manifest Apps Script (zona waktu, Web App)
├── docs/
│   ├── INSTALASI.md       # Cara memasang & men-deploy
│   ├── PANDUAN.md         # Panduan penggunaan per peran
│   ├── PENILAIAN.md       # Aturan nilai Tarung & Seni yang dipakai aplikasi
│   └── STRUKTUR-DATA.md   # Tab & kolom di Google Sheet
├── .clasp.json.example    # Contoh konfigurasi clasp (opsional)
├── .gitignore
├── CHANGELOG.md
└── README.md
```

## Mulai cepat

1. Buat Google Sheet baru (mis. *ASTA Digital Scoring*), salin ID-nya.
2. Buka **Ekstensi → Apps Script**, buat file `Code.gs` dan `Index.html` (nama file HTML: **Index**), tempel isi dari folder `src/`.
3. Isi `SHEET_ID` di bagian atas `Code.gs` (atau biarkan kosong bila script dibuat dari Sheet tersebut).
4. **Terapkan → Deployment baru → Aplikasi web**, *Jalankan sebagai: Saya*, *Akses: Siapa saja*.
5. Buka link Web App → **Buat Event**.

Detail lengkap: [docs/INSTALASI.md](docs/INSTALASI.md).

## Link per peran

```
/exec                         Halaman awal (Buat / Gabung / Riwayat Event)
/exec?ev=KODE                 Pilih peran untuk event
/exec?ev=KODE&role=admin      Admin
/exec?ev=KODE&role=dewan      Dewan Hakim
/exec?ev=KODE&role=wasit      Wasit / Juri
/exec?ev=KODE&role=timer      Time Keeper
/exec?ev=KODE&role=tv         Monitor / TV (tanpa PIN)
```

## Catatan penting

- **Time Keeper wajib menjalankan timer.** Pada Tarung, input juri terkunci 15 detik setelah waktu ronde habis. Pada Seni, potongan waktu dihitung dari stopwatch Time Keeper.
- **Tab "Riwayat PIN" di Sheet berisi PIN.** Jangan bagikan Sheet ke petugas lain.
- Sinkronisasi antar perangkat memakai *polling* ±1–1,5 detik, jadi wajar ada jeda sekitar 1–2 detik.
- Sumber aturan: *Materi Sertifikasi Wasit/Juri Tingkat Provinsi 2026* dan *Technical Handbook ASTA FORMASPROV Jabar 2026*. Lihat [docs/PENILAIAN.md](docs/PENILAIAN.md) untuk bagian yang disesuaikan.

## Lisensi

Belum ditentukan. Tambahkan file `LICENSE` sesuai kebijakan organisasi sebelum repositori dibuat publik.
