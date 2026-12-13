# Registri algoritma

Definisi berada di `backend/registry.py`. Kunci unik memilih jalur hitung di `backend/engine.py`. Setiap entri mencantumkan tugas, contoh, kebutuhan target, parameter, kemampuan, metrik dan materi. Klien membentuk kontrol dari params dan memvalidasi ulang melalui API.

| Kunci | Komputasi | Hasil khusus |
|---|---|---|
| linear | OLS satu atau banyak fitur | Garis atau aktual dibanding prediksi |
| logistic | Regresi logistik | Wilayah kelas untuk dua fitur |
| knn | Suara tetangga terdekat | Jarak ke sampel uji pertama |
| tree | Pohon Gini | Aturan hingga kedalaman lima |
| means | Lloyd dengan pusat acak atau K-Means++ | Posisi dan penugasan setiap iterasi |
| pca | SVD penuh, dua komponen | Proporsi variasi |
| ma | Rerata bergerak rekursif | Evaluasi temporal dan ramalan lanjutan |
| q | Q-Learning tabular epsilon-greedy | Lintasan episode dan tabel Q akhir |
| mlp | MLPClassifier, ReLU dan Adam | Loss per epoch |

Untuk menambah lab, siapkan validasi kompatibilitas, implementasi, tampilan yang sesuai, navigasi, terjemahan dan uji determinisme. Jangan menambahkan kemampuan putar ulang tanpa menyimpan keadaan aktual.
