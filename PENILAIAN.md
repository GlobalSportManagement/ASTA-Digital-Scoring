# Aturan Penilaian di Aplikasi

Sumber: *Materi Sertifikasi Wasit/Juri Tingkat Provinsi 2026*, *Technical Handbook ASTA FORMASPROV Jabar 2026*, *Form Penilaian Gerak Rasa*, dan *Markah/Sistem Nilai Pencak Silat Tradisional 2026*. Bagian yang merupakan keputusan penyesuaian ditandai **(penyesuaian)**.

## Tarung

| Aksi | Nilai | Diinput oleh |
|---|---|---|
| Serangan masuk (pukulan/tendangan/bantingan/kuncian) | +1 | Juri (ketuk) |
| Serangan berdampak (goyah/roboh) | +3 | Juri (tombol +3) |
| Batalkan +1 terakhir | −1 | Juri (usap ke atas) |
| Pelanggaran | −1 | Dewan, berlaku ke 3 juri |
| Teknik terlarang | −2 | Dewan, berlaku ke 3 juri |
| Teknik terlarang berdampak | −5 | Dewan, berlaku ke 3 juri |

- Waktu bawaan: **3 ronde × 120 detik, istirahat 60 detik** (dapat diubah per event/per partai). Ronde tambahan 120 detik.
- Kuncian bawah: hitungan **10 detik**.
- **Keputusan otomatis (M.A):** tiap juri memilih sudut dengan total lebih tinggi; pemenang = **suara terbanyak** (min. 2 dari 3). Bila belum ada mayoritas → ronde tambahan.
- **Keputusan khusus** oleh Dewan: KO, UD, WHT, MD, TT.
- **Input juri terkunci 15 detik setelah waktu ronde habis** sampai ronde berikutnya disiapkan/dimulai **(penyesuaian, anti-kecurangan)**.

## Seni — potongan waktu (semua form)

Waktu peragaan ideal **75–120 detik** (diukur Time Keeper).

| Waktu | Potongan |
|---|---|
| < 75 detik | −1 |
| > 120 detik | −0,5 |

Mengikuti form Gerak Rasa. *Technical Handbook* menyebut −1 untuk keduanya. Perhitungan dilakukan di `Index.html` (konstanta `SMIN`, `SMAX`, `PK`, `PL`). `Code.gs` menyimpan konstanta yang sama (`SENI_MIN`, `SENI_MAX`, `POT_KURANG`, `POT_LEBIH`) sebagai acuan, jadi ubah keduanya bila aturannya berubah.

## Seni — Form Penilaian Gerak Rasa (3 juri)

| Unsur | Butir | Skala |
|---|---|---|
| Gerak | Menghibur, Atraksi, Variasi gerak | 1–10 |
| Rasa | Iringan/musik, Mimik wajah, Seragam/aksesoris | 1–3 |

Maks per juri **39**. Total juri = sub nilai − potongan. **Nilai akhir = jumlah total 3 juri.**

## Seni — Markah Pencak Silat Tradisional (maks 205)

| Bagian | Maks |
|---|---|
| A. Tata rias kecantikan wajah | 6 |
| B. Tata keindahan busana | 16 |
| C. Tata keindahan musik & lagu | 6 |
| D. Kekayaan peragaan jurus tangan kosong | 42 |
| E. Jenis senjata | 8 |
| F. Senjata 1 (termasuk baris *Arah peragaan senjata 1*, maks 6) | 39 |
| Senjata 2 | 21 |
| Senjata 3 | 21 |
| G. Tata penjiwaan (ekspresi) | 14 |
| H. Tata koreografi entertainment | 32 |
| **Total** | **205** |

**(penyesuaian)** pada butir yang skalanya tidak tertulis jelas di PDF:
- D. Patahan, Elakan, Kuncian, Kuda-kuda (maks 6): Tidak ada 0 / Cukup 2 / Bagus 4 / Istimewa 6.
- D. Tangkisan (maks 4) dan H. Koreografi (maks 4): Tidak ada 0 … Istimewa 3 / Sangat istimewa 4.
- E. Jumlah jenis senjata (maks 4): 0, 1, 2, 3, >3 (=4).
- G. Penjiwaan (maks 2): Tidak ada 0 / Ada 1 / Kuat 2. Butir G.1 tidak ada di PDF.
- Baris arah (pukulan, tendangan, senjata 1): setiap arah bernilai 1 (*Baling* 2), boleh pilih lebih dari satu, atau *Tidak ada*.

Definisi butir ada di `Index.html` (konstanta `SF`) dan daftar butir wajib di `Code.gs` (`seniKeys_`). Bila menambah atau mengubah butir, perbarui keduanya.

### Pilihan A — Markah (A–H, 3 juri)
Setiap juri mengisi seluruh bagian A–H. **Nilai akhir = jumlah total 3 juri** (setiap juri: sub − potongan).

### Pilihan B — Markah 3 form (4 juri)

| Form | Isi | Maks | Juri |
|---|---|---|---|
| A — Fashion | A, B, E | 30 | 1, 2, 3, 4 |
| B — Kekayaan jurus | C, G, H | 52 | 1, 3 |
| C — Entertaint | D, F, Senjata 2, Senjata 3 | 123 | 2, 4 |

- Nilai tiap form = **nilai juri tertinggi** di form itu (otomatis). **Dewan Hakim dapat memilih nilai juri lain.**
- **Nilai akhir = Form A + Form B + Form C − potongan** (maks 205).
- Dewan **menetapkan** nilai akhir, lalu **Admin mengumumkan**.

## Peringkat & medali Seni

Per kategori, diurutkan dari nilai akhir tertinggi: peringkat 1 Emas, 2 Perak, 3 Perunggu. Rekap medali per kontingen dihitung dari peringkat tersebut.
