# Struktur Data

## Google Sheet (dibuat otomatis)

### Tab `Event`
| Kolom | Isi |
|---|---|
| Kode | Kode event 4 angka |
| Nama Event, Tanggal, Tempat | Info event |
| Status | `aktif` / `selesai` |
| Jumlah Partai, Partai Selesai | Diperbarui otomatis |
| Dibuat | Waktu pembuatan |
| Jumlah Ronde, Durasi Ronde (dtk), Istirahat (dtk) | Waktu bawaan (Tarung) |
| Jenis | `tarung` / `seni` |
| Form Seni | `gr` (Gerak Rasa) / `mk` (Markah A–H) / `mk3` (Markah 3 form) |

### Tab `Partai`
ID, Kode Event, No, Kelas/Kategori, Sudut Putih (= peserta pada Seni), Kontingen Putih, Sudut Hitam, Kontingen Hitam, Jumlah Ronde/Durasi/Istirahat (kosong = ikut bawaan event), Status (`menunggu`/`aktif`/`selesai`), Hasil, Pemenang (`p`/`h`, Tarung), Nilai (Seni).

### Tab `Rekap Pertandingan` (Tarung)
Satu baris per juri per partai saat diumumkan: Waktu, Kode & Nama Event, ID Partai, No, Kelas, Wasit, Juri, Nama Juri, Sudut & Kontingen, Nilai per Ronde (Putih : Hitam), Total Putih/Hitam, Pilihan Juri, Keputusan, Pemenang, Keterangan. Diumumkan ulang → baris lama diganti.

### Tab `Rekap Seni`
Satu baris per juri per peserta: Waktu, Kode & Nama Event, ID, No, Kategori, Peserta, Kontingen, Juri (dan form-nya pada Markah 3 form), Nama Juri, Form, Detail Nilai (butir: nilai), Sub Nilai, Waktu Peragaan (dtk), Potongan, Total Juri, Nilai Akhir.

### Tab `Log Koreksi`
Pengurangan nilai Dewan, koreksi input juri, dan buka kunci form Seni: Waktu, Kode Event, No Partai, Putih, Hitam, Ronde, Juri, Sudut, Nilai, Aksi.

### Tab `Riwayat PIN`
Setiap pembuatan/perubahan PIN: Waktu, Kode Event, Nama Event, PIN Admin, Dewan Hakim, Wasit/Juri, Time Keeper, Koreksi, Keterangan. **Bersifat rahasia.**

## Penyimpanan internal Apps Script

| Tempat | Kunci | Isi |
|---|---|---|
| CacheService + Script Properties | `E{KODE}_st` | Status live event: partai aktif, timer, keputusan, posisi juri, form Seni |
| | `E{KODE}_l0..l2` | Log input juri Tarung (Juri 1–3) |
| Script Properties | `PIN_{KODE}` | PIN peran event (JSON) |
| Script Properties | `SHEET_ID` | ID Sheet yang dibuat otomatis (bila `SHEET_ID` di kode kosong) |

Format entri log Tarung: `[id, ronde, sudut 'p'|'h', nilai, kode]`. Kode: `hit`, `dmp`, `p1`/`p2`/`p5` (pengurangan Dewan), `kor` (koreksi Dewan).

## Fungsi server (dipanggil dari `Index.html` via `google.script.run`)

| Kelompok | Fungsi |
|---|---|
| Umum | `doGet`, `getState`, `cekPin`, `listEvents`, `createEvent`, `getRiwayat` |
| Juri | `claimSeat`, `addScore`, `undoScore`, `removeHit`, `resetMyRound`, `seniSet`, `seniSend` |
| Time Keeper | `timerAct`, `seniTimer` |
| Dewan | `setDecision`, `dewanAddAll`, `dewanAdd`, `delEntry`, `seniUnlock`, `seniPick`, `seniFix` |
| Admin | `getPartai`, `savePartai`, `delPartai`, `activatePartai`, `resetActive`, `setActiveCfg`, `setEventInfo`, `setEventStatus`, `setPins`, `setOfficials`, `releaseSeat`, `setShow`, `adminDecision`, `adminSeniDecision`, `simpanPartai` |
