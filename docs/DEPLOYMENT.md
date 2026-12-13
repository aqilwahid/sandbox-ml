# Menjalankan aplikasi

Ikuti README dari akar proyek. Jalankan build sebelum memulai FastAPI agar folder frontend/dist terpasang. Ulangi build jika sumber antarmuka berubah. Vite memproksi /api ke 127.0.0.1 port 8000 saat pengembangan.

Docker Compose mengikat layanan ke loopback. Salin .env.example ke .env bila perlu mengatur MAX_UPLOAD_MB. Perintah docker compose down menghentikan kontainer. Penyimpanan IndexedDB mengikuti asal situs termasuk host dan port, sehingga localhost, 127.0.0.1 dan port lain mempunyai riwayat terpisah.

Untuk ruang kelas gunakan satu instans lokal per perangkat. Sebelum publikasi jaringan diperlukan autentikasi, pembatasan permintaan, isolasi pekerja, TLS, kebijakan retensi dan peninjauan keamanan pengurai berkas.
