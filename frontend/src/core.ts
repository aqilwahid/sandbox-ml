export type DataSet = {
  rows: (string | number | null | boolean)[][];
  columns: string[];
};
export type Config = {
  lab: string;
  features: string[];
  target: string;
  time: string;
  start: number;
  stop: number;
  params: Record<string, number>;
  scale: string;
  impute: string;
  init: string;
  walls: number[];
};
export type Param = {
  name: string;
  default: number;
  min: number;
  max: number;
  step: number;
  help: string;
};
export type Lab = {
  name: string;
  task: string;
  sample: string;
  about: string;
  challenge: string;
  formula: string;
  params: Record<string, Param>;
  target: boolean;
};
export type Library = {
  labs: Record<string, Lab>;
  samples: Record<string, number[]>;
  limit: number;
};
export type Run = {
  data: DataSet;
  original: DataSet;
  version: number;
  name: string;
  config: Config;
  result: any;
  date: number;
};
export const terms: Record<string, string> = {
  blobs: "Titik Berkelompok (buatan)|Clustered Dots (synthetic)",
  bank: "Bank Marketing · Deposito|Bank Marketing · Term deposits",
  sulutgo: "Bank SulutGo · QRIS (simulasi)|Bank SulutGo · QRIS (simulation)",
  iris: "Bunga Iris|Iris Flowers",
  wine: "Kandungan Wine|Wine Chemistry",
  houses: "Harga Rumah (buatan)|House Prices (synthetic)",
  sales: "Penjualan Bulanan (buatan)|Monthly Sales (synthetic)",
  diabetes: "Diabetes",
  breast_cancer: "Kanker Payudara|Breast Cancer",
  digits: "Digit Tulisan Tangan|Handwritten Digits",
  classification: "Klasifikasi|Classification",
  regression: "Regresi|Regression",
  clustering: "Pengelompokan|Clustering",
  reduction: "Penyederhanaan Data|Data Simplification",
  deep: "Deep Learning",
  series: "Deret Waktu|Time Series",
  rl: "Belajar dari Hadiah|Reinforcement Learning",
  config:
    "Pengaturan tidak valid. Periksa lagi angka-angkanya, mungkin ada yang di luar batas.|Invalid settings. Check the numbers again, one may be out of range.",
  size: "Berkas terlalu besar atau datanya terlalu banyak. Gunakan 6–3.000 baris dan maksimal 80 kolom.|The file is too large or has too much data. Use 6–3,000 rows and at most 80 columns.",
  data: "Berkas tidak bisa dibaca. Pastikan formatnya benar, nama tiap kolom berbeda, dan setiap baris punya jumlah kolom yang sama.|The file could not be read. Make sure the format is right, every column name is different, and every row has the same number of columns.",
  features:
    "Pilih kolom angka sebagai fitur, dan jangan pilih kolom yang sama dengan target. PCA butuh minimal dua fitur yang nilainya bervariasi.|Pick number columns as features, and not the same column as the target. PCA needs at least two features whose values vary.",
  target:
    "Pilih target yang nilainya bervariasi dan tidak ada yang kosong. Regresi dan deret waktu butuh target berupa angka.|Pick a target whose values vary and none are empty. Regression and time series need a number as the target.",
  classes:
    "Klasifikasi butuh 2–12 kategori, dan tiap kategori minimal punya dua contoh.|Classification needs 2–12 categories, each with at least two examples.",
  split:
    "Naikkan persentase data uji supaya semua kategori ikut terwakili.|Raise the test data percentage so every category is included.",
  window:
    "Jumlah periode yang dirata-rata lebih besar dari data latih. Kecilkan angkanya.|The number of periods averaged is larger than the training data. Make it smaller.",
  clusters:
    "Jumlah kelompok (K) terlalu banyak untuk data ini. Kurangi K atau tambahkan titik yang berbeda.|There are too many groups (K) for this data. Reduce K or add different points.",
  missing:
    "Ada sel yang kosong. Pilih cara mengisinya di bagian Persiapan data. Setiap fitur juga harus punya beberapa nilai yang terisi.|Some cells are empty. Choose how to fill them under Data preparation. Every feature also needs some filled values.",
  neighbors:
    "Jumlah tetangga (K) lebih besar dari jumlah data latih. Kecilkan K.|The number of neighbors (K) is larger than the training data. Reduce K.",
  time: "Gunakan tanggal yang berbeda-beda dan urut dari yang paling lama sampai yang terbaru.|Use distinct dates, ordered from oldest to newest.",
  numeric:
    "Perhitungan gagal. Periksa apakah ada angka yang terlalu besar atau pengaturan yang tidak cocok.|The calculation failed. Check for numbers that are too large or settings that don't fit.",
  network:
    "Tidak bisa terhubung ke server. Pastikan server Sandbox ML masih berjalan, lalu muat ulang halaman.|Cannot reach the server. Make sure the Sandbox ML server is still running, then reload the page.",
  storage:
    "Penyimpanan di peramban (browser) penuh atau tidak bisa dipakai. Hapus eksperimen lama di Riwayat Eksperimen, lalu coba lagi.|Browser storage is full or unavailable. Delete old experiments in Experiment History, then try again.",
  Inertia:
    "Seberapa jauh titik-titik dari pusat kelompoknya. Makin kecil, makin rapat kelompoknya. Menambah jumlah kelompok hampir selalu menurunkannya, jadi jangan dinilai sendirian.|How far points are from their group centers. Smaller means tighter groups. Adding more groups almost always lowers it, so don't judge by it alone.",
  C: "Pada Logistic Regression, C adalah kebalikan dari kekuatan regularisasi. Bobot menunjukkan seberapa besar suatu fitur memengaruhi skor model. Dengan data yang sama, C = 0,1 memberi penalti lebih kuat pada bobot besar daripada C = 1 (bawaan). C = 10 memberi penalti lebih lemah. Jika C terlalu kecil, model bisa melewatkan pola penting. Jika terlalu besar, model bisa terlalu mengikuti data latih (overfitting).|In Logistic Regression, C is the inverse of regularization strength. Weights determine how strongly features affect the model score. With the same data, C = 0.1 penalizes large weights more than C = 1 (default). C = 10 penalizes them less. Too small a C can miss important patterns, while too large a C can lead to overfitting.",
  "Regularisasi|Regularization":
    "Saat melatih model, kita memberi penalti pada bobot yang terlalu besar agar model tidak terlalu bergantung pada pola khusus data latih. Logistic Regression di sini memakai penalti L2 yang dihitung dari jumlah kuadrat bobot.|Training penalizes large weights to reduce dependence on patterns specific to the training sample. This lab uses L2 regularization for Logistic Regression, based on the sum of squared weights.",
  Silhouette:
    "Nilai −1 sampai 1. Makin dekat ke 1, makin jelas kelompok-kelompoknya terpisah.|A value from −1 to 1. The closer to 1, the more clearly the groups are separated.",
  Accuracy:
    "Porsi tebakan yang benar pada data uji (1 = benar semua). Bisa menyesatkan kalau jumlah tiap kategori sangat timpang.|Share of correct guesses on test data (1 = all correct). Can mislead when categories are very uneven in size.",
  F1: "Skor gabungan yang menilai seberapa tepat dan seberapa lengkap tebakan untuk tiap kategori. Makin dekat ke 1, makin baik.|A combined score of how precise and how complete the guesses are for each category. The closer to 1, the better.",
  MAE: "Rata-rata selisih antara tebakan dan nilai sebenarnya pada data uji, dalam satuan yang sama dengan target. Makin kecil, makin baik.|Average gap between the guess and the true value on test data, in the same unit as the target. Smaller is better.",
  RMSE: "Mirip MAE, tetapi kesalahan yang besar dihitung lebih berat. Makin kecil, makin baik.|Similar to MAE, but big mistakes count more. Smaller is better.",
  "R²": "Seberapa baik model menjelaskan data. 1 = sempurna, 0 = sama saja dengan menebak rata-rata, negatif = lebih buruk daripada menebak rata-rata.|How well the model explains the data. 1 = perfect, 0 = no better than guessing the average, negative = worse than guessing the average.",
  PC1: "Seberapa banyak variasi data yang ditangkap sumbu pertama (1 = semuanya).|How much of the data's variation the first axis captures (1 = all of it).",
  PC2: "Seberapa banyak variasi data yang ditangkap sumbu kedua (1 = semuanya).|How much of the data's variation the second axis captures (1 = all of it).",
  Success:
    "Porsi percobaan yang berhasil sampai ke tujuan.|Share of attempts that reached the goal.",
  Steps:
    "Rata-rata jumlah langkah per percobaan, termasuk yang gagal.|Average number of steps per attempt, including failed ones.",
  Reward:
    "Rata-rata total hadiah per percobaan.|Average total reward per attempt.",
  Feature:
    "Fitur: kolom data yang dipakai model sebagai bahan untuk menebak.|Feature: a data column the model uses as input for its guesses.",
  Target:
    "Target: hal yang ingin ditebak model, bisa berupa angka atau kategori.|Target: what you want the model to guess, either a number or a category.",
  Centroid:
    "Titik pusat sebuah kelompok, yaitu rata-rata posisi semua anggotanya.|The center point of a group: the average position of all its members.",
  Overfitting:
    "Model terlalu menghafal data latih sehingga gagal menebak data baru. Tandanya: skor latih tinggi, tetapi skor uji jauh lebih rendah.|The model memorizes the training data and fails on new data. A sign: high training score but a much lower test score.",
  Epoch:
    "Satu kali model melihat seluruh data latih.|One time the model sees all of the training data.",
  Iterasi:
    "Satu putaran pengulangan. Di K-Means: tiap titik memilih pusat terdekat, lalu pusat berpindah ke rata-rata anggotanya.|One round of repetition. In K-Means: each point picks its nearest center, then each center moves to the average of its members.",
  "Data latih":
    "Bagian data yang dipakai model untuk belajar.|The part of the data the model learns from.",
  "Data uji":
    "Bagian data yang disisihkan dan tidak dipakai untuk belajar. Dipakai untuk menguji apakah model bisa menebak data yang belum pernah dilihat.|The part of the data set aside and not used for learning. It checks whether the model can guess data it has never seen.",
  Cluster:
    "Kelompok titik data yang saling berdekatan atau mirip.|A group of data points that are close or similar to each other.",
  Pencilan:
    "Nilai yang jauh berbeda dari kebanyakan data lain. Belum tentu salah, tetapi perlu dicek.|A value far from most of the other data. Not necessarily wrong, but worth checking.",
};
export let lang = localStorage.lang === "en" ? "en" : "id";
export function language(value: string) {
  lang = localStorage.lang = document.documentElement.lang = value;
}
export const t = (s: string) => {
  const pair = (Object.hasOwn(terms, s) ? terms[s] : s).split("|");
  return lang === "id" ? pair[0] : (pair[1] ?? pair[0]);
};
export const fmt = (n: number | null) =>
  n == null ? "—" : n.toLocaleString(lang, { maximumFractionDigits: 3 });
export const blank = (x: unknown) => x == null || String(x).trim() === "";
export const numeric = (d: DataSet) =>
  d.columns.filter(
    (_, i) =>
      d.rows.some((r) => !blank(r[i])) &&
      d.rows.every((r) => blank(r[i]) || Number.isFinite(Number(r[i]))),
  );
export function defaults(key: string, lab: Lab, d: DataSet): Config {
  const nums = numeric(d);
  const target = lab.target ? (d.columns.at(-1) ?? "") : "";
  return {
    start: 0,
    stop: 0,
    lab: key,
    features: nums
      .filter((x) => x !== target)
      .slice(
        0,
        key === "linear"
          ? 1
          : key === "pca"
            ? 10
            : target === "Deposito" || target === "Nonaktif 30 hari ke depan"
              ? 6
              : 2,
      ),
    target,
    time: key === "ma" && d.columns[0] === "Tanggal" ? "Tanggal" : "",
    scale: ["mlp", "pca", "knn", "logistic"].includes(key) ? "standard" : "off",
    impute: "off",
    init: "k-means++",
    walls: [6, 7, 13, 16],
    params: Object.fromEntries(
      Object.entries(lab.params).map(([k, v]) => [k, v.default]),
    ),
  };
}
export async function api(path: string, body?: unknown) {
  const res = await fetch(
    "/api/" + path,
    body
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-sandbox": "local" },
          body: JSON.stringify(body),
        }
      : {},
  );
  if (!res.ok) {
    const e = await res.json();
    throw Error(typeof e.detail === "string" ? e.detail : "config");
  }
  return res.json();
}
