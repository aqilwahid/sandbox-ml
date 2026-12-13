# API lokal

Semua rute memakai awalan `/api`. Lihat skema interaktif di `/docs`. POST memerlukan header `x-sandbox: local` dan Content-Length. Header ini membantu membatasi pengiriman formulir lintas situs, tetapi bukan autentikasi.

| Metode dan rute | Masukan dan hasil |
|---|---|
| GET /library | Registri lab, jumlah baris dan kolom tiap contoh, batas unggahan |
| GET /sample/{name} | Nama dari library menghasilkan columns dan rows |
| POST /upload | Multipart file, delimiter, header, encoding, sheet (indeks dari nol). Menghasilkan columns, rows dan sheets |
| POST /train | JSON eksperimen. Menghasilkan metrics dan data visual sesuai algoritma |

Contoh badan untuk K-Means kecil

```json
{"lab":"means","columns":["x","y"],"rows":[[0,1],[1,1],[2,1],[8,8],[9,9],[9,8]],"features":["x","y"],"params":{"k":2,"iterations":100,"seed":42}}
```

Target memakai nama kolom. Untuk Moving Average, start inklusif dan stop eksklusif berbasis nol, stop 0 berarti sampai akhir. Grid World memakai walls sebagai indeks 1–23, columns ["x"] dan rows kosong. Parameter yang tidak terdaftar ditolak. Status 413 menandai ukuran berlebih, 422 menandai data atau konfigurasi gagal validasi. Antarmuka memetakan kode kesalahan menjadi penjelasan lokal.
