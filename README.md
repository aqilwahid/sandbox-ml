# Sandbox ML

**Learn. Experiment. Visualize. Understand.**

Laboratorium machine learning lokal untuk mempelajari bagaimana data, pemilihan fitur dan parameter memengaruhi hasil. Antarmuka dibuka dalam Bahasa Indonesia dengan pilihan bahasa Inggris.

## Mulai di Windows

1. Pasang [Python 3.15](https://www.python.org/downloads/).
2. Ekstrak **Sandbox-ML-Windows.zip** yang dibagikan pengajar. Jika mengunduh kode sumber langsung dari GitHub, pasang juga [Node.js 24](https://nodejs.org/).
3. Klik dua kali **START.bat**. Internet diperlukan untuk mengunduh pustaka saat pertama kali dijalankan.
4. Browser akan membuka [Sandbox ML](http://127.0.0.1:8000). Biarkan terminal terbuka selama praktikum. Untuk berhenti, tutup terminal.

Untuk sesi berikutnya, cukup klik **START.bat** dari folder yang sama. Peserta yang menggunakan paket pengajar tidak perlu memasang Node.js. [Panduan pengajar](docs/DEPLOYMENT.md) menjelaskan cara membuat paket.

## Percobaan pertama

1. Buka K-Means dan catat inertia serta silhouette. Tombol putar memperlihatkan kembali posisi pusat setiap iterasi.
2. Simpan hasil, lalu geser satu titik atau ubah jumlah cluster. Bandingkan hasil di Riwayat Eksperimen.
3. Pilih Studio Dataset untuk mengimpor data sendiri. Periksa profil, pilih tujuan lalu atur fitur dan target. Simpan sebelum mengganti dataset.

## Fitur versi 0.1

- Linear Regression, Logistic Regression, K-Nearest Neighbors, Decision Tree, Random Forest, K-Means, PCA, Moving Average, Grid World dengan Q-Learning dan Multilayer Perceptron.
- Sepuluh dataset bawaan, tabel yang dapat diedit, profil statistik, imputasi, penskalaan dan pembagian latih–uji sesuai tugas.
- Grafik SVG interaktif, metrik, penjelasan parameter, ilustrasi profil dataset, diagram teori serta kesimpulan dan rekomendasi untuk setiap hasil, tiga mode belajar dan dua tema.
- Penyimpanan eksperimen di IndexedDB. Mode Lanjutan menyediakan skrip Python yang berisi data kerja. Simpan skrip di akar proyek lalu jalankan dengan lingkungan Python proyek. Jangan bagikan skrip jika datanya pribadi.

## Membaca hasil

Buka tab **Kesimpulan** atau gulir ke bawah hasil evaluasi. Bagian **Kesimpulan** merangkum hasil eksperimen saat ini. **Rekomendasi** memberi langkah percobaan berikutnya. Untuk Logistic Regression, cari **C** di Glosarium atau buka tab Teori untuk memahami regularisasi.

## Praktikum klasifikasi

Pilih **Kasus Bank SulutGo** untuk menyimulasikan pendampingan UMKM pengguna QRIS. Dataset berisi 1.200 usaha fiktif di Sulawesi Utara dan Gorontalo. Tentukan provinsi, lalu ubah kuota dari 30 menjadi 60. Berapa usaha tambahan yang teridentifikasi akan berhenti bertransaksi? Bandingkan precision dan recall pada kedua kuota. Semua transaksi dan hasil hanya untuk latihan.

Di **Supervised Learning → Klasifikasi**, pilih **QRIS SulutGo** untuk membandingkan empat algoritma dengan data yang sama. Contoh awal dari Portugal masih tersedia lewat pilihan dataset **Bank Marketing · Deposito**.

Buka **Deep Learning → Multilayer Perceptron**. Klik **Akurasi** atau **Loss** untuk mengubah grafik. Setelah pembagian uji, model menyisihkan sekitar 20% dari sisa data untuk validasi terstratifikasi bila jumlah contoh mencukupi. Kurva validasi membantu memilih jumlah epoch tanpa memakai data uji. Gunakan skor uji hanya untuk evaluasi akhir.

## Instalasi manual untuk pengembang

Gunakan Python 3.15 dan Node.js 24. Jalankan dari akar repositori.

```powershell
python -m venv .venv
.venv/Scripts/python -m pip install -r backend/requirements.txt
npm.cmd --prefix frontend ci
npm.cmd --prefix frontend run build
.venv/Scripts/python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
```

Di Linux atau macOS, jalankan `python3 start_lab.py` untuk penyiapan otomatis dengan Python dan Node.js terpasang. Untuk instalasi manual ganti `.venv/Scripts/python` dengan `.venv/bin/python` dan `npm.cmd` dengan `npm`.

## Pengembangan dan pengujian

Jalankan backend seperti di atas, tambahkan `--reload` saat mengembangkan. Buka terminal kedua untuk menjalankan `npm.cmd --prefix frontend run dev` lalu kunjungi [Vite](http://localhost:5173). Riwayat bersifat lokal per alamat dan port.

```powershell
.venv/Scripts/python -m pytest -q backend
npm.cmd --prefix frontend test
npm.cmd --prefix frontend run build
```

Playwright lokal memerlukan Google Chrome, server Vite pada port 5173 dan API pada port 8000. [Panduan pengujian](docs/TESTING.md) merinci cakupannya.

## Data dan batasan

Unggah CSV, TSV, XLS, XLSX atau JSON dengan nama kolom unik. Batas bawaan 3 MB dan 80 kolom. Gunakan 6–3.000 baris, fitur numerik dan target tanpa sel kosong. Waktu harus terurut. [Format dan atribusi dataset](docs/DATASET_FORMATS.md) memuat rincian.

Gunakan secara lokal. Tidak ada autentikasi multiuser. Server memproses data per permintaan. Salinan yang disimpan tetap berada di profil peramban hingga dihapus. Parquet, perluasan algoritma dan modul lanjutan masih dalam [daftar pekerjaan](docs/IMPLEMENTATION_CHECKLIST.md). Baca juga [batasan](docs/KNOWN_LIMITATIONS.md) dan [arsitektur](docs/ARCHITECTURE.md).

## Kontribusi

Buat cabang dari Main, tambahkan uji untuk setiap perubahan, perbarui materi Indonesia dan Inggris, jalankan pengujian dan build, lalu ajukan pull request. Jangan sertakan dataset pribadi. Kode proyek menggunakan [lisensi MIT](LICENSE).
