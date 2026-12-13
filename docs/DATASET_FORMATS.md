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

Empat dataset bersumber dari UCI dengan lisensi [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Aplikasi memakai versi kemasan scikit-learn, menyusun nama kolom dan menambahkan Target. Jumlah fitur tidak menghitung target.

- [Iris, R. Fisher, 1936](https://archive.ics.uci.edu/dataset/53/iris). 150 baris dan empat ukuran panjang serta lebar kelopak dan mahkota dalam cm untuk klasifikasi spesies.
- [Wine, S. Aeberhard dan M. Forina, 1992](https://archive.ics.uci.edu/dataset/109/wine). 178 baris dan 13 pengukuran kimia untuk klasifikasi kultivar atau PCA.
- [Breast Cancer Wisconsin, W. Wolberg dkk., 1993](https://archive.ics.uci.edu/dataset/17/breast+cancer+wisconsin+diagnostic). 569 baris dan 30 ringkasan morfologi inti sel untuk latihan klasifikasi biner.
- [Optical Recognition of Handwritten Digits, E. Alpaydin dan C. Kaynak, 1998](https://archive.ics.uci.edu/dataset/80/optical+recognition+of+handwritten+digits). Subset 1.797 baris, 64 intensitas piksel gambar 8 × 8 untuk klasifikasi digit.

[Diabetes, Efron dkk.](https://www4.stat.ncsu.edu/~boos/var.select/diabetes.html) diakses lewat load_diabetes dari scikit-learn. 442 baris, sepuluh variabel dasar termasuk usia, indeks massa tubuh dan hasil serum, dengan target perkembangan setelah setahun. Fitur bawaan sudah diskalakan oleh penyedia. Lisensi terpisah data ini belum terverifikasi. Periksa ketentuan sumber sebelum mendistribusikannya.

Contoh kesehatan hanya untuk pembelajaran statistik.
