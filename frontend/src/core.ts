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
  blobs: "Blobs Sintetis|Synthetic Blobs",
  iris: "Bunga Iris|Iris Flowers",
  wine: "Wine",
  houses: "Harga Rumah Sintetis|Synthetic House Prices",
  sales: "Penjualan Bulanan Sintetis|Synthetic Monthly Sales",
  diabetes: "Diabetes",
  breast_cancer: "Breast Cancer",
  digits: "Digit Tulisan Tangan|Handwritten Digits",
  classification: "Klasifikasi|Classification",
  regression: "Regresi|Regression",
  clustering: "Clustering",
  reduction: "Reduksi Dimensi|Dimensionality Reduction",
  deep: "Deep Learning",
  series: "Time Series",
  rl: "Reinforcement Learning",
  config:
    "Konfigurasi tidak valid. Periksa rentang parameter.|Invalid configuration. Check parameter ranges.",
  size: "Periksa ukuran berkas. Gunakan 6–3.000 baris untuk pelatihan dan maksimal 80 kolom.|Check file size. Use 6–3,000 rows for training and up to 80 columns.",
  data: "Berkas tidak terbaca. Periksa format, nama kolom unik, pemisah, dan jumlah sel tiap baris.|Cannot parse file. Check format, unique headers, delimiter, and row lengths.",
  features:
    "Pilih fitur numerik yang berbeda dari target. PCA memerlukan dua fitur dan variasi data.|Choose numeric inputs separate from target. PCA needs two features and variation.",
  target:
    "Pilih target yang bervariasi tanpa nilai kosong. Regresi dan deret waktu perlu angka.|Use a varying target without missing values. Regression and series require numbers.",
  classes:
    "Gunakan 2–12 kelas dengan minimal dua contoh per kelas.|Use 2–12 classes with at least two examples each.",
  split:
    "Perbesar porsi data uji agar setiap kelas terwakili.|Increase the test share to include every class.",
  window:
    "Jendela melebihi panjang data latih.|Window exceeds training length.",
  clusters:
    "Kurangi K atau tambahkan titik berbeda.|Reduce K or add distinct points.",
  missing:
    "Pilih metode pengisian data kosong. Tiap fitur perlu nilai latih yang tersedia.|Select imputation. Each feature needs observed training values.",
  neighbors: "K melebihi jumlah data latih.|K exceeds training size.",
  time: "Gunakan tanggal unik yang berurutan dari awal ke akhir.|Use distinct dates in chronological order.",
  numeric:
    "Periksa tipe angka, skala nilai dan konfigurasi model.|Check numeric types, magnitudes and model settings.",
  network:
    "Server tidak dapat dihubungi. Periksa koneksi API.|Server unavailable. Check API connection.",
  storage:
    "Penyimpanan peramban tidak tersedia atau penuh.|Browser storage unavailable or full.",
  Inertia:
    "Jumlah kuadrat jarak ke pusat. Lebih kecil berarti lebih rapat, tetapi menambah K juga bisa menurunkannya.|Sum of squared distances to centers. Smaller means tighter groups, though increasing K can also reduce it.",
  Silhouette:
    "Skor −1 hingga 1. Mendekati 1 berarti kelompok lebih terpisah.|From −1 to 1. Near 1 indicates better separation.",
  Accuracy:
    "Proporsi prediksi uji yang benar. Bisa menyesatkan jika kelas tidak seimbang.|Fraction correct on test data. Class imbalance can mislead.",
  F1: "Rata-rata F1 tiap kelas, menyeimbangkan ketepatan dan cakupan. Mendekati 1 lebih baik.|Mean class F1, balancing precision and recall. Closer to 1 is better.",
  MAE: "Rata-rata selisih absolut pada data uji dalam satuan target. Lebih kecil lebih baik.|Mean absolute test error in target units. Lower is better.",
  RMSE: "Akar rata-rata kuadrat galat uji. Kesalahan besar lebih berpengaruh.|Root mean squared test error. Large errors weigh more heavily.",
  "R²": "Nilai 1 berarti tepat. Nilai negatif lebih buruk dari rata-rata data uji.|1 is perfect. Negative is worse than the test mean.",
  PC1: "Proporsi variasi pada sumbu pertama.|Variance share on the first axis.",
  PC2: "Proporsi variasi pada sumbu kedua.|Variance share on the second axis.",
  Success:
    "Proporsi episode yang mencapai tujuan.|Fraction of episodes reaching the goal.",
  Steps:
    "Rata-rata langkah per episode, termasuk kegagalan.|Mean steps including failed episodes.",
  Reward: "Rata-rata imbalan total per episode.|Mean total reward per episode.",
  Feature:
    "Variabel masukan yang dipakai untuk mempelajari pola.|Input variable used to learn patterns.",
  Target: "Nilai atau kelas yang ingin diprediksi.|Value or class to predict.",
  Centroid:
    "Rata-rata posisi titik dalam satu kelompok.|Mean position of points in one group.",
  Overfitting:
    "Model menghafal pola khusus data latih sehingga sulit memprediksi data baru.|Model memorizes training patterns and generalizes poorly.",
  Epoch:
    "Satu putaran seluruh data pelatihan.|One pass over all training data.",
  Iterasi:
    "Satu putaran pembaruan pusat kelompok.|One round of center updates.",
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
      .slice(0, key === "linear" ? 1 : key === "pca" ? 10 : 2),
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
