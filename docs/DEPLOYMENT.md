# Panduan pengajar

## Membuat paket Windows

Buka PowerShell dari akar proyek dengan Python 3.15 dan Node.js 24.

```powershell
npm.cmd --prefix frontend ci
npm.cmd --prefix frontend run build
python scripts/package_windows.py
```

Bagikan **Sandbox-ML-Windows.zip** dari folder utama kepada peserta. Buat ulang paket setiap kali aplikasi berubah. ZIP memakai hasil build lokal, menyertakan lisensi dan contoh, serta tidak memuat lingkungan Python, riwayat atau unggahan. Paket ini terpisah dari unduhan kode sumber GitHub.

## Saat praktikum

Peserta memerlukan Python 3.15 dan internet pada instalasi pertama. Ekstrak seluruh arsip, lalu klik dua kali START.bat. Setelah siap, browser membuka http://127.0.0.1:8000. Jika browser tidak terbuka, masukkan alamat tersebut secara manual. Tutup terminal untuk menghentikan server. Gunakan folder dan alamat yang sama pada sesi berikutnya agar pustaka dan riwayat peramban tetap tersedia.

Jika menggunakan kode sumber GitHub, START.bat memerlukan Node.js untuk membangun antarmuka saat frontend/dist belum tersedia. Ulangi build secara manual bila kode antarmuka berubah.

## Pengaturan opsional

Untuk mengatur batas unggahan, jalankan `$env:MAX_UPLOAD_MB=5` di PowerShell sebelum menjalankan `.\START.bat`. Jika port 8000 digunakan aplikasi lain, atur `$env:SANDBOX_PORT=8010`. Port yang berbeda memiliki riwayat terpisah. Server hanya mendengarkan koneksi lokal.
