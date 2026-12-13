# Batas versi 0.1

- Platform lokal untuk satu pengguna. Tidak ada akun, enkripsi riwayat aplikasi, pembatalan pekerjaan aktif atau sinkronisasi. Mengganti dataset atau memuat ulang menghilangkan perubahan belum tersimpan. Hapus riwayat pada perangkat bersama.
- Hanya fitur numerik. Target klasifikasi perlu 2–12 kelas, sedikitnya dua contoh per kelas dan porsi uji memadai. Rekomendasi bersifat heuristik. Pemisahan klasifikasi selalu terstratifikasi, regresi acak dan peramalan kronologis. Tidak ada validasi silang.
- Data waktu harus terurut dan berinterval tetap. Kolom waktu opsional memeriksa urutan dan keunikan, bukan frekuensi. Grafik memakai nomor periode relatif. Garis asli hanya tersedia saat panjang dan nama kolom masih sama. Rentang kembali penuh saat jumlah baris berubah.
- Scatter menampilkan maksimal 1.200 titik pertama. Perhitungan tetap memakai seluruh baris yang dipilih. Untuk masukan lebih dari dua fitur, proyeksi dua fitur tidak menunjukkan batas model lengkap. Data baru dari grafik mengosongkan kolom lain.
- Putar ulang memakai hasil yang telah dihitung. Grid World tetap 5 × 5, 80 langkah maksimum per episode. Tidak tersedia pelatihan streaming, penghentian sementara pelatihan atau animasi propagasi bobot.
- Materi, mode terpandu, glosarium dan perbandingan baru tersedia dalam bentuk dasar. Skrip Python bergantung pada kode proyek. Beberapa nama kolom, aturan pohon dan konfigurasi teknis memakai bahasa sumber.
- Detail format dan ketentuan contoh tersedia di [panduan dataset](DATASET_FORMATS.md). Instalasi Linux, Docker, CI, Excel lama dan aksesibilitas menyeluruh belum diverifikasi.
