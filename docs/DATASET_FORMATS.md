# Panduan dataset

Siapkan tabel persegi panjang dengan nama kolom unik. Batas bawaan 3 MB per berkas, 80 kolom dan 3.000 baris. Pelatihan perlu minimal enam baris. Kosongkan sel untuk menandai data hilang. Gunakan titik desimal dan tanggal ISO 8601. Simpan salinan asli di perangkat.

- CSV mendukung koma, titik koma atau garis tegak. TSV memakai tab. Pilih UTF-8 atau Latin-1. Nilai teks dipertahankan hingga konversi angka saat pelatihan.
- XLS dan XLSX membaca lembar pertama. Untuk buku dengan beberapa lembar, pilih lembar lain dan tekan **Baca ulang**. Jika lembar pertama gagal diurai, ekspor lembar yang dibutuhkan secara terpisah. XLS lama dapat menggunakan nomor seri untuk tanggal. XLSX membaca rumus sebagai teks. Jangan gunakan rumus sebagai fitur.
- JSON perlu larik objek datar dengan kunci sama di setiap baris. Kunci menjadi nama kolom.
- Tanpa header, kolom diberi nama X1, X2 dan seterusnya. Tidak ada eksekusi makro. Parquet belum didukung.

## Contoh bawaan

Contoh sintetis berikut dibuat secara deterministik dalam backend/main.py dan disertakan di bawah lisensi MIT proyek.

| Data | Baris | Masukan dan tujuan |
|---|---:|---|
| Blobs | 180 | Koordinat X dan Y untuk K-Means |
| Rumah | 90 | Luas m² untuk memperkirakan harga simulasi dalam juta rupiah |
| Penjualan | 48 | Bulan dan nilai penjualan simulasi untuk Moving Average |

Lima dataset bersumber dari UCI dengan lisensi [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Aplikasi memakai versi kemasan scikit-learn, menyusun nama kolom dan menambahkan Target. Jumlah fitur tidak menghitung target.

- [Iris, R. Fisher, 1936](https://archive.ics.uci.edu/dataset/53/iris). 150 baris dan empat ukuran panjang serta lebar kelopak dan mahkota dalam cm untuk klasifikasi spesies.
- [Wine, S. Aeberhard dan M. Forina, 1992](https://archive.ics.uci.edu/dataset/109/wine). 178 baris dan 13 pengukuran kimia untuk klasifikasi kultivar atau PCA.
- [Breast Cancer Wisconsin, W. Wolberg dkk., 1993](https://archive.ics.uci.edu/dataset/17/breast+cancer+wisconsin+diagnostic). 569 baris dan 30 ringkasan morfologi inti sel untuk latihan klasifikasi biner.
- [Optical Recognition of Handwritten Digits, E. Alpaydin dan C. Kaynak, 1998](https://archive.ics.uci.edu/dataset/80/optical+recognition+of+handwritten+digits). Subset 1.797 baris, 64 intensitas piksel gambar 8 × 8 untuk klasifikasi digit.

[Diabetes, Efron dkk.](https://www4.stat.ncsu.edu/~boos/var.select/diabetes.html) diakses lewat load_diabetes dari scikit-learn. 442 baris, sepuluh variabel dasar termasuk usia, indeks massa tubuh dan hasil serum, dengan target perkembangan setelah setahun. Fitur bawaan sudah diskalakan oleh penyedia. Lisensi terpisah data ini belum terverifikasi. Periksa ketentuan sumber sebelum mendistribusikannya.

Contoh kesehatan hanya untuk pembelajaran statistik.

## Bank SulutGo dan pendampingan UMKM

Kasus utama memakai skenario fiktif yang terinspirasi oleh layanan [BSGqris](https://www.banksulutgo.co.id/product/read/service/35/bsgqris.html). Rujukan konteks daerah tersedia dalam laporan Bank Indonesia untuk [Sulawesi Utara](https://www.bi.go.id/id/publikasi/laporan/lpp/Pages/Laporan-Perekonomian-Provinsi-Sulawesi-Utara-November-2025.aspx) dan [Gorontalo](https://www.bi.go.id/id/publikasi/laporan/lpp/Documents/Laporan-Perekonomian-Provinsi-Gorontalo-November%202025.pdf#page=89). Sumber ini tidak memasok catatan transaksi. Angka simulasi tidak mewakili kinerja Bank SulutGo atau perbedaan ekonomi antardaerah.

Generator backend/sulutgo.py memakai seed 2026 untuk membuat 1.200 usaha sintetis di delapan kabupaten/kota. Enam fitur mencakup lama terdaftar, jumlah transaksi pada dua jendela 30 hari, hari aktif, jeda sejak transaksi terakhir (maksimum 30 hari) dan nilai transaksi 30 hari terakhir dalam rupiah. Label Ya menyimulasikan tidak ada pembayaran QRIS selama 30 hari berikutnya. Peluang label dipengaruhi oleh jeda, hari aktif, penurunan transaksi dan lama terdaftar. Wilayah dan sektor tidak masuk dalam enam fitur model.

Simulasi menyaring baris uji menurut provinsi, mengurutkan skor kelas Ya dari tertinggi dan mengambil sebanyak kuota yang dipilih. Skor seri mengikuti urutan data uji. Precision adalah proporsi usaha terpilih yang benar-benar berlabel Ya. Recall adalah proporsi seluruh usaha berlabel Ya di wilayah uji yang masuk kuota. Menggeser kuota tidak mengubah model maupun mengukur keberhasilan intervensi. Pilihan wilayah dan kuota hanya berlaku pada tampilan aktif.

## Pembanding perbankan dari Portugal

Moro, S., Rita, P., & Cortez, P. (2014). [Bank Marketing](https://doi.org/10.24432/C5K306), UCI Machine Learning Repository, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Data kampanye telepon bank di Portugal. Untuk mereproduksi sampel, baca bank.csv dalam bank.zip dari UCI dengan pemisah titik koma lalu jalankan df.sample(1200, random_state=42) di Pandas. Salinan adaptasi tersedia luring di backend/bank.csv.

Kolom age dan balance menjadi usia (tahun) dan saldo rata-rata tahunan (euro). housing dan loan menjadi indikator KPR dan pinjaman pribadi (1 jika yes). previous menjadi jumlah kontak sebelum kampanye ini. poutcome dikodekan 1 untuk success dan 0 untuk hasil lain termasuk unknown. Target y menjadi Deposito (Ya atau Tidak). Sebanyak 134 baris berlabel Ya. Durasi panggilan dan data kampanye berjalan dikeluarkan karena tujuan latihan adalah prediksi sebelum menelepon.

Kelas positif adalah Ya. Recall mengukur proporsi pembuka deposito yang ditemukan. Precision mengukur proporsi prediksi Ya yang benar. Pembanding menebak kelas mayoritas data latih pada semua contoh uji. Pembagian acak ini hanya latihan dan tidak menguji kinerja pada kampanye di masa depan.
