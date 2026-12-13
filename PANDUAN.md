# Panduan Penggunaan

## 1. Alur hari pertandingan

1. **Ketua/Admin** membuka link → **Buat Event**:
   - isi nama, tanggal, tempat;
   - pilih **Jenis**: *Tarung* atau *Seni*. Untuk Seni, pilih form: *Gerak Rasa*, *Markah (A–H, 3 juri)*, atau *Markah 3 form (4 juri)*;
   - isi PIN tiap peran atau kosongkan agar dibuat otomatis. **Catat semua PIN** yang tampil.
2. Bagikan **kode event** (4 angka) dan PIN ke petugas.
3. Setiap perangkat: **Gabung Event** → masukkan kode → pilih peran → masukkan PIN.
4. **Admin** memasukkan daftar partai/peserta, lalu menekan **Aktifkan** untuk partai yang akan tampil.
5. Pertandingan berjalan (Time Keeper, Juri, Dewan, TV).
6. **Admin** menekan **Umumkan**. Hasil tampil di TV dan tersimpan ke Google Sheet.
7. Admin mengaktifkan partai berikutnya. Di akhir event, tekan **Tutup event**.

Tombol **← Pilih peran** kembali ke pilihan peran event yang sama. Tombol **Keluar** kembali ke halaman utama dan menghapus PIN tersimpan di perangkat itu.
**Tarik layar ke bawah** untuk memuat ulang data tanpa keluar dari peran.

---

## 2. Admin

- **Event:** nama, tanggal, tempat. Untuk Tarung juga ada **waktu bawaan** (jumlah ronde, durasi, istirahat). **Tutup event** memindahkan event ke Riwayat.
- **PIN peran event ini:** lihat & ganti PIN Admin, Dewan Hakim, Wasit/Juri, Time Keeper, dan **Koreksi** (diberikan ke Dewan bila perlu koreksi). Setiap perubahan tercatat di tab *Riwayat PIN*.
- **Wasit & juri yang bertugas:** nama wasit dan Juri 1–3 (Juri 4 untuk Markah 3 form). **Perangkat juri:** status posisi juri. Tombol **Lepas** dipakai bila HP juri mati atau perlu ganti perangkat.
- **Tambah partai:**
  - Tarung: No (kosong = otomatis), Kelas, nama & kontingen Putih dan Hitam.
  - Seni: No, Kategori, nama peserta, kontingen.
- **Daftar partai:** **Aktifkan / Ubah / Hapus** (hapus perlu ditekan dua kali, partai aktif tidak bisa dihapus).
- **Waktu partai yang sedang main** (Tarung): ubah ronde/durasi/istirahat khusus untuk partai aktif. **Kembalikan ke bawaan event** membatalkannya.
- **Keputusan (Tarung):** hasil otomatis → **Umumkan ke TV & kunci nilai**, **Batalkan pengumuman**, **Salin hasil**, **Simpan ulang ke Sheet**, dan centang **Tampilkan nilai di TV sebelum diumumkan**.
- **Nilai peserta (Seni):** nilai per juri / per form, waktu peragaan, nilai akhir → **Umumkan ke TV & simpan**. Tombol aktif bila semua juri sudah *Kirim nilai*, Time Keeper sudah menekan *SELESAI*, dan (untuk Markah 3 form) Dewan sudah *menetapkan* nilai.
- **Riwayat & rekap event:** jumlah partai, rekap per kontingen (Tarung: menang/kalah; Seni: perolehan medali), hasil/peringkat per kategori, serta link Google Sheet.

## 3. Wasit / Juri

1. Masukkan PIN, lalu **pilih posisi**: Juri 1/2/3 (atau 1–4). Posisi terkunci untuk perangkat itu dan tidak bisa dipakai perangkat lain.

### Tarung
- **Ketuk** bidang PUTIH/HITAM = **+1**. Tombol bulat **+3** = serangan berdampak (goyah/roboh). **Usap ke atas** = −1 (membatalkan +1 terakhir di ronde berjalan).
- Notifikasi **Batalkan** muncul sebentar setelah setiap input.
- **Input terkunci** mulai 15 detik setelah waktu ronde habis, dan terbuka lagi saat ronde berikutnya disiapkan/dimulai. Sebelum ronde dimulai input tetap bisa.
- **Menu •••** (kanan atas): batalkan input terakhir, reset nilai saya di ronde ini, muat ulang, layar penuh, pilih peran, keluar, dan riwayat input.

### Seni
- Ketuk pilihan nilai pada setiap baris. Baris berpilihan arah boleh dipilih lebih dari satu. Pilihan **"Tidak ada"** menghapus pilihan lain.
- **Semua baris wajib diisi.** Label *"Terisi x/y"* menunjukkan kemajuan. Bila ada yang terlewat, baris kosong ditandai *Wajib diisi*.
- **Kirim nilai** (tekan dua kali). Setelah terkirim, form terkunci. Bila perlu koreksi, Dewan dapat membuka kunci dengan PIN Koreksi.

## 4. Time Keeper

### Tarung
- **TARUNG / TI (STOP)** (keyboard: **Spasi**). Istirahat berjalan otomatis setelah ronde habis, lalu **TARUNG** untuk ronde berikutnya.
- Ronde sebelumnya/berikutnya, ulang waktu ronde, **+ Ronde tambahan** (2 menit, bila seri), **Hitung kuncian 10 dtk** (tampil di TV), gong, dan suara aktif/mati.

### Seni
- **MULAI** setelah peserta memberi kode tangan kanan; **SELESAI** setelah salam penutup (keyboard: **Spasi**). **LANJUTKAN** bila terhenti tidak sengaja, **Reset waktu** perlu ditekan dua kali.
- Warna waktu: hijau = 75–120 detik; merah = di luar batas. Potongan otomatis masuk ke nilai.

## 5. Dewan Hakim

### Tarung
- **Rekap nilai:** total Putih/Hitam (jumlah 3 juri) dengan **persentase keseluruhan & per ronde**, tabel per juri (nilai per ronde, total, %, pilihan).
- **Keputusan khusus:** KO, undur diri, wasit hentikan, diskualifikasi, tidak ada pertarungan. Pengumuman tetap oleh Admin.
- **Pengurangan nilai (pelanggaran):** −1 / −2 / −5 untuk Putih atau Hitam, berlaku ke **ketiga juri** di ronde berjalan.
- **Koreksi input juri:** terkunci, perlu **PIN Koreksi** dari Admin. Bisa menghapus input atau menambah nilai juri tertentu. Semua tercatat di tab *Log Koreksi*.

### Seni
- Rekap nilai per butir untuk setiap juri, sub nilai, potongan, total, status kirim, dan nilai akhir.
- **Buka kunci form juri** dengan PIN Koreksi.
- **Markah 3 form:** nilai tiap form otomatis memakai **juri dengan nilai tertinggi**. Ketuk angka juri lain pada baris *Jumlah Form …* untuk memakai nilai juri tersebut, atau **Kembali ke tertinggi**. Setelah itu tekan **Tetapkan nilai akhir** agar Admin bisa mengumumkan.

## 6. Monitor / TV

- Tidak perlu PIN. Tombol **Aktifkan suara** dan **Layar penuh** ada di pojok kanan bawah (samar, muncul saat disentuh).
- **Tarung:** kelas & event, ronde & waktu, nama dan kontingen tiap sudut, nilai R1–R3 & total (tampil "—" sampai diumumkan atau diizinkan Admin), hitungan kuncian, dan layar pemenang.
- **Seni:** kategori, peserta, stopwatch dengan pita zona 75–120 detik. Setelah diumumkan: nilai akhir, rincian juri/form, dan peringkat sementara kategori.
