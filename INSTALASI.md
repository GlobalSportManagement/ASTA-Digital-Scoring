# Instalasi & Deploy

## Prasyarat

- Akun Google (Gmail / Google Workspace).
- Satu Google Sheet untuk menyimpan data (boleh kosong).

## A. Lewat editor Apps Script (paling mudah)

1. Buka Google Sheet → **Ekstensi → Apps Script**.
2. Di daftar file kiri:
   - Klik `Code.gs`, hapus isinya, tempel isi `Code.gs`.
   - Klik **+ → HTML**, beri nama **`Index`** (huruf I besar, tanpa `.html`), tempel isi `Index.html`.
   - Pastikan hanya ada dua file ini. Hapus file lain sisa versi lama.
3. (Opsional) **Setelan project (ikon ⚙) → centang "Tampilkan file manifes appsscript.json"**, lalu samakan isinya dengan `appsscript.json`.
4. Di `Code.gs`, isi:
   ```js
   var SHEET_ID = 'ID_SHEET_ANDA';
   ```
   ID adalah bagian link Sheet di antara `/d/` dan `/edit`. Bila script dibuat lewat *Ekstensi → Apps Script* dari Sheet tersebut, boleh dibiarkan kosong.
5. Klik **Simpan**.
6. **Terapkan → Deployment baru → ⚙ Pilih jenis → Aplikasi web**
   - Deskripsi: bebas
   - Jalankan sebagai: **Saya**
   - Yang memiliki akses: **Siapa saja** (agar HP juri bisa membuka tanpa login)
7. **Terapkan**, lalu izinkan akses ke Spreadsheet saat diminta.
8. Salin **URL aplikasi web** (berakhiran `/exec`). Inilah link untuk semua perangkat.

### Memperbarui versi

Setelah mengubah kode: **Terapkan → Kelola deployment → ✏ Edit → Versi: Versi baru → Terapkan**. Link `/exec` tetap sama.

## B. Lewat clasp (untuk developer)

```bash
npm install -g @google/clasp
clasp login
cp .clasp.json.example .clasp.json   # isi scriptId
clasp push                           # mengunggah Code.gs, Index.html, appsscript.json
clasp deploy --description "versi baru"
```

`.clasp.json` berisi `scriptId` (isi `rootDir` dengan `.`). Jangan commit file ini. File `.md` di repositori diabaikan clasp karena bukan file Apps Script.

## Tab Sheet yang dibuat otomatis

Saat pertama dipakai, aplikasi membuat tab: **Event**, **Partai**, **Rekap Pertandingan**, **Rekap Seni**, **Log Koreksi**, **Riwayat PIN**. Lihat [STRUKTUR-DATA.md](STRUKTUR-DATA.md).

## Masalah umum

| Gejala | Penyebab & solusi |
|---|---|
| Halaman menampilkan kode `/** ASTA DIGITAL SCORING …` sebagai teks | Isi `Code.gs` tertempel ke file `Index`. Tempel ulang isi `Index.html` ke file **Index**. |
| `Script function not found: doGet` | `Code.gs` kosong/salah isi, atau belum disimpan sebelum deploy. |
| Perubahan tidak terlihat | Belum membuat **Versi baru** pada deployment. |
| "Event … tidak ditemukan" | Kode event salah, atau `SHEET_ID` menunjuk Sheet lain. |
| Juri tidak bisa memberi nilai (Tarung) | Waktu ronde sudah habis lebih dari 15 detik. Time Keeper perlu memulai ronde berikutnya. |
| Tombol Layar penuh tidak muncul di iPhone | Browser tidak mendukung layar penuh di dalam halaman. Gunakan *Bagikan → Tambah ke Layar Utama*. |

## Kuota Google Apps Script

Aplikasi memakai `CacheService` (status live) dan `PropertiesService` (cadangan) agar *polling* ringan. Untuk event besar dengan banyak perangkat, pantau **Eksekusi** di editor Apps Script. Akun Google Workspace memiliki kuota lebih tinggi daripada akun Gmail biasa.
