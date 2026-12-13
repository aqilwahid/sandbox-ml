# Sandbox ML

**Learn. Experiment. Visualize. Understand.**

Laboratorium machine learning lokal untuk mempelajari bagaimana data, pemilihan fitur dan parameter memengaruhi hasil. Antarmuka dibuka dalam Bahasa Indonesia dengan pilihan bahasa Inggris.

## Percobaan pertama

1. Buka K-Means dan catat inertia serta silhouette. Tombol putar memperlihatkan kembali posisi pusat setiap iterasi.
2. Simpan hasil, lalu geser satu titik atau ubah jumlah cluster. Bandingkan hasil di Riwayat Eksperimen.
3. Pilih Studio Dataset untuk mengimpor data sendiri. Periksa profil, pilih tujuan lalu atur fitur dan target. Simpan sebelum mengganti dataset.

## Fitur versi 0.1

- Linear Regression, Logistic Regression, K-Nearest Neighbors, Decision Tree, K-Means, PCA, Moving Average, Grid World dengan Q-Learning dan Multilayer Perceptron.
- Delapan dataset bawaan, tabel yang dapat diedit, profil statistik, imputasi, penskalaan dan pembagian latih–uji sesuai tugas.
- Grafik SVG interaktif, metrik, penjelasan parameter, tantangan singkat, tiga mode belajar dan dua tema.
- Penyimpanan eksperimen di IndexedDB. Mode Lanjutan menyediakan skrip Python yang berisi data kerja. Simpan skrip di akar proyek lalu jalankan dengan lingkungan Python proyek. Jangan bagikan skrip jika datanya pribadi.

## Instalasi lokal

Gunakan Python 3.15, Node.js 24 dan npm. Perintah PowerShell berikut dijalankan dari akar repositori pada cabang `Main`.

```powershell
python -m venv .venv
.venv/Scripts/python -m pip install -r backend/requirements.txt
npm.cmd --prefix frontend ci
npm.cmd --prefix frontend run build
.venv/Scripts/python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
```

Buka [Sandbox ML](http://127.0.0.1:8000). Di Linux atau macOS, ganti `.venv/Scripts/python` dengan `.venv/bin/python` dan `npm.cmd` dengan `npm`. API memakai FastAPI, Pandas, NumPy dan scikit-learn. React dan TypeScript dibangun memakai Vite. Aplikasi tidak membutuhkan kunci API.

## Pengembangan dan pengujian

Jalankan backend seperti di atas, tambahkan `--reload` saat mengembangkan. Buka terminal kedua untuk menjalankan `npm.cmd --prefix frontend run dev` lalu kunjungi [Vite](http://localhost:5173). Riwayat bersifat lokal per alamat dan port.

```powershell
.venv/Scripts/python -m pytest -q backend
npm.cmd --prefix frontend test
npm.cmd --prefix frontend run build
```

Playwright lokal memerlukan Google Chrome, server Vite pada port 5173 dan API pada port 8000. [Panduan pengujian](docs/TESTING.md) merinci cakupannya.

## Docker dan konfigurasi

Jalankan `docker compose up --build` lalu buka port 8000. Hentikan dengan `docker compose down`. Konfigurasi ini belum diuji lokal. Compose membaca `.env` seperti contoh di `.env.example`. Untuk PowerShell langsung, tetapkan `$env:MAX_UPLOAD_MB=3` sebelum menjalankan backend.

## Data dan batasan

Unggah CSV, TSV, XLS, XLSX atau JSON dengan nama kolom unik. Batas bawaan 3 MB dan 80 kolom. Gunakan 6–3.000 baris, fitur numerik dan target tanpa sel kosong. Waktu harus terurut. [Format dan atribusi dataset](docs/DATASET_FORMATS.md) memuat rincian.

Gunakan secara lokal. Tidak ada autentikasi multiuser. Server memproses data per permintaan. Salinan yang disimpan tetap berada di profil peramban hingga dihapus. Parquet, perluasan algoritma dan modul lanjutan masih dalam [daftar pekerjaan](docs/IMPLEMENTATION_CHECKLIST.md). Baca juga [batasan](docs/KNOWN_LIMITATIONS.md) dan [arsitektur](docs/ARCHITECTURE.md).

## Kontribusi

Buat cabang dari Main, tambahkan uji untuk setiap perubahan, perbarui materi Indonesia dan Inggris, jalankan pengujian dan build, lalu ajukan pull request. Jangan sertakan dataset pribadi. Kode proyek menggunakan [lisensi MIT](LICENSE).
