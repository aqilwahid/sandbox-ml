# Arsitektur
React menyimpan versi data kerja terpisah dari data asli. FastAPI memproses permintaan secara stateless agar berkas pengguna tidak tersimpan di server. IndexedDB menyimpan salinan eksperimen per profil peramban. SVG memungkinkan koordinat grafik dipetakan kembali ke baris sumber.

## Aliran kerja

1. Klien mengambil registri dan satu contoh. Data contoh berasal dari scikit-learn atau pembangkit deterministik. Tidak ada panggilan ke layanan AI.
2. Studio memvalidasi file melalui FastAPI. Parser menyusun kolom dan baris, lalu pustaka React menghitung profil pada versi aktif. Setiap suntingan menghasilkan salinan baris yang berubah. Urungkan dan ulangi memindahkan indeks versi.
3. Konfigurasi atau data baru menonaktifkan hasil sebelumnya. Klien menunggu 160 ms, mengirim konfigurasi beserta baris aktif, lalu hanya menerima hasil yang masih relevan. Server membatasi komputasi satu pelatihan pada satu waktu per proses. Respons lama diabaikan, meskipun pekerjaan server dapat tetap berjalan.
4. Backend memvalidasi parameter dan membagi data sebelum menghitung imputasi serta skala. Analisis tanpa target menggunakan seluruh sampel. Deret waktu memakai urutan kronologis. Reinforcement learning menggunakan lingkungan internal.
5. Chart.tsx memetakan koordinat layar ke nilai data. Editor tabel menggunakan mekanisme versi yang sama. Simpan menulis konfigurasi, waktu, hasil, data awal dan data aktif ke IndexedDB. Pulihkan menghitung ulang model dari salinan tersebut.

## Pertimbangan

API tanpa basis data menyederhanakan penggunaan pribadi dan penghapusan data. Konsekuensinya adalah pengiriman ulang tabel, batas ukuran dan riwayat yang bergantung pada peramban. SVG memudahkan inspeksi dan penyuntingan titik, tetapi terlalu banyak elemen akan membebani peramban. Jumlah titik dibatasi terpisah dari perhitungan model. MLP memakai scikit-learn agar instalasi CPU tetap sederhana.
