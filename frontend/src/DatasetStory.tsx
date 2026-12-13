import { type DataSet, fmt, t, blank } from "./core";
import sulutgo from "./assets/qris-sulutgo.png";
import bank from "./assets/bank.jpg";
import blobs from "./assets/blobs.jpg";
import breast_cancer from "./assets/breast_cancer.jpg";
import diabetes from "./assets/diabetes.jpg";
import digits from "./assets/digits.jpg";
import houses from "./assets/houses.jpg";
import iris from "./assets/iris.jpg";
import sales from "./assets/sales.jpg";
import wine from "./assets/wine.jpg";

// The caption stays on the image and follows the language of the lab.
const artwork: Record<string, [string, string]> = {
  diabetes: [
    diabetes,
    "Memperkirakan skor perkembangan diabetes satu tahun setelah pemeriksaan awal|Estimating diabetes progression one year after the initial exam",
  ],
  breast_cancer: [
    breast_cancer,
    "Membedakan sampel benjolan payudara jinak dan ganas dari ciri inti sel|Classifying breast mass samples as benign or malignant from cell nuclei",
  ],
  sulutgo: [
    sulutgo,
    "Menentukan prioritas pendampingan UMKM dari aktivitas QRIS|Prioritizing small businesses for outreach using QRIS activity",
  ],
  bank: [
    bank,
    "Memprediksi respons nasabah terhadap tawaran deposito lewat telepon|Predicting customer responses to a term deposit offer by phone",
  ],
  iris: [
    iris,
    "Mengenali spesies Iris dari ukuran kelopak dan mahkota bunga|Identifying Iris species from sepal and petal measurements",
  ],
  wine: [
    wine,
    "Mengenali varietas anggur dari hasil uji kimia wine|Identifying grape varieties from wine chemistry",
  ],
  digits: [
    digits,
    "Membaca angka tulisan tangan dari pola terang dan gelap piksel|Reading handwritten digits from patterns of light and dark pixels",
  ],
  houses: [
    houses,
    "Memperkirakan harga rumah berdasarkan luas bangunan|Estimating house prices from floor area",
  ],
  sales: [
    sales,
    "Meramalkan penjualan bulan depan dari penjualan sebelumnya|Forecasting next month’s sales from past sales",
  ],
  blobs: [
    blobs,
    "Menemukan kelompok titik berdasarkan jarak antartitik|Finding groups of points from the distances between them",
  ],
};

const stories: Record<string, [string, string, string]> = {
  sulutgo: [
    "UMKM mana yang perlu dihubungi lebih dulu?|Which businesses should the team contact first?",
    "Satu baris mewakili satu usaha di Sulawesi Utara atau Gorontalo. Tim pendamping membandingkan aktivitas QRIS selama dua periode 30 hari untuk memperkirakan usaha mana yang akan berhenti menerima pembayaran QRIS.|Each row represents one business in North Sulawesi or Gorontalo. An outreach team compares two 30-day periods of QRIS activity to predict which businesses will stop receiving QRIS payments.",
    "Label “Ya” berarti tidak ada transaksi QRIS selama 30 hari berikutnya. Semua catatan usaha dan transaksi adalah simulasi untuk latihan.|“Ya” means no QRIS payments in the following 30 days. All business and transaction records are simulated for practice.",
  ],
  bank: [
    "Siapa yang membuka deposito?|Who subscribes to a term deposit?",
    "Setiap baris berasal dari kampanye telepon sebuah bank di Portugal. Gunakan saldo dan riwayat kontak yang tersedia sebelum panggilan untuk memprediksi jawaban nasabah.|Each record comes from a bank phone campaign in Portugal. Predict responses from balance and contact history available before the call.",
    "Bandingkan jumlah jawaban Ya dan Tidak. Apakah menebak kelas terbanyak saja sudah menghasilkan akurasi tinggi?|Compare Ya and Tidak counts. Would predicting the majority class alone yield high accuracy?",
  ],
  iris: [
    "Bisakah ukuran bunga membedakan spesies Iris?|Can flower measurements identify an Iris species?",
    "Satu baris berisi panjang dan lebar kelopak serta mahkota satu bunga dalam sentimeter. Target menyimpan nama spesiesnya.|One row gives the sepal and petal lengths and widths of a flower in centimeters. Target holds its species.",
    "Coba bandingkan prediksi dari ukuran kelopak saja dengan ukuran mahkota saja.|Compare predictions using only sepals with predictions using only petals.",
  ],
  wine: [
    "Dari kelompok anggur mana sampel ini berasal?|Which grape cultivar produced this sample?",
    "Setiap baris merangkum hasil uji kimia satu sampel wine. Model mencari ciri yang membedakan tiga kultivar anggur.|Each row contains chemical measurements for one wine sample. A model looks for features that distinguish three cultivars.",
    "Coba PCA untuk melihat apakah dua sumbu cukup untuk merangkum variasi hasil uji.|Try PCA to see how much variation two axes capture.",
  ],
  breast_cancer: [
    "Apa arti kedua label sampel?|What do the two sample labels mean?",
    "Setiap baris berisi 30 pengukuran dari gambar inti sel pada satu sampel benjolan payudara. Model belajar mengenali pola ukuran, bentuk, dan tekstur yang membedakan label benign (jinak) dan malignant (ganas).|Each row contains 30 measurements from images of cell nuclei in a breast mass sample. The model learns how patterns of size, shape and texture distinguish benign and malignant labels.",
    "Latihan klasifikasi ini menggunakan label yang sudah tersedia dalam dataset. Hasilnya tidak digunakan untuk diagnosis.|This classification exercise uses existing dataset labels. Its results are not for diagnosis.",
  ],
  digits: [
    "Bagaimana komputer membaca angka tulisan tangan?|How can a computer read handwritten digits?",
    "Satu baris menyimpan 64 tingkat kecerahan. Susun kembali sebagai gambar 8 × 8 untuk melihat angka yang akan dikenali model.|Each row stores 64 brightness values. Arrange them in an 8 × 8 image to see the digit the model will identify.",
    "Kolom Target adalah angka yang ditulis. Setiap piksel menjadi satu fitur.|Target is the written digit. Each pixel is one feature.",
  ],
  houses: [
    "Berapa perkiraan harga rumah dari luasnya?|How does floor area predict house price?",
    "Setiap titik mewakili satu rumah simulasi. Luas dalam meter persegi menjadi masukan, dan harga dalam juta rupiah menjadi target.|Each point represents one simulated home. Area in square meters is the input and price in millions of rupiah is the target.",
    "Cari dua rumah dengan luas hampir sama. Mengapa satu garis bisa meleset untuk keduanya?|Find two homes with nearly identical areas. Why might a line miss both prices?",
  ],
  diabetes: [
    "Mengapa kasus ini memakai regresi?|Why is this a regression task?",
    "Satu baris mewakili satu pasien. Sepuluh fitur awal mencakup indeks massa tubuh (BMI), tekanan darah, dan hasil pemeriksaan darah. Nilainya sudah disesuaikan skalanya. Kolom Target berisi skor perkembangan diabetes setahun kemudian.|Each row represents one patient. The ten scaled baseline features include body mass index (BMI), blood pressure and blood test results. Target is a diabetes progression score measured one year later.",
    "Model memperkirakan angka. Tugasnya berbeda dari menentukan apakah seseorang memiliki diabetes. Gunakan hanya untuk latihan statistik.|The model estimates a number. It does not determine whether a person has diabetes. Use it for statistics practice only.",
  ],
  sales: [
    "Berapa penjualan bulan depan?|What will next month’s sales be?",
    "Satu baris mencatat penjualan simulasi selama satu bulan. Urutan bulan penting karena ramalan harus memakai data masa lalu.|Each row records one month of simulated sales. Order matters because forecasts must use past data.",
    "Bandingkan rata-rata tiga bulan dan enam bulan. Mana yang lebih cepat mengikuti perubahan?|Compare three- and six-month averages. Which reacts faster to change?",
  ],
  blobs: [
    "Berapa kelompok yang terlihat?|How many groups can you see?",
    "Setiap titik adalah satu baris dengan koordinat X dan Y. Data buatan ini tidak memiliki label kelompok.|Each dot represents one row with X and Y coordinates. This synthetic dataset has no group labels.",
    "Perkirakan jumlah kelompok sebelum menjalankan K-Means, lalu bandingkan dengan hasil model.|Estimate the number of groups before running K-Means, then compare with the model.",
  ],
};

function Preview({ name, d }: { name: string; d: DataSet }) {
  const row = d.rows[0];
  if (!row) return null;
  if (name === "sulutgo") {
    const target = d.columns.indexOf("Nonaktif 30 hari ke depan");
    if (target < 0) return null;
    const inactive = d.rows.filter((r) => r[target] === "Ya").length;
    return (
      <p>
        {t("Usaha berlabel nonaktif|Businesses labeled inactive")} ·{" "}
        <strong>
          {fmt(inactive)} / {fmt(d.rows.length)}
        </strong>
      </p>
    );
  }
  if (name === "digits") {
    if (
      row.length !== 65 ||
      row.slice(0, 64).some((v) => blank(v) || !Number.isFinite(Number(v)))
    )
      return null;
    return (
      <figure>
        <svg
          viewBox="0 0 320 155"
          role="img"
          aria-label={t(
            "Susunan piksel pada baris pertama|First row pixel grid",
          )}
        >
          {row.slice(0, 64).map((v, i) => (
            <rect
              key={i}
              x={92 + (i % 8) * 17}
              y={10 + Math.floor(i / 8) * 17}
              width="16"
              height="16"
              rx="2"
              fill="currentColor"
              opacity={0.06 + (0.94 * Number(v)) / 16}
            />
          ))}
        </svg>
        <figcaption>
          {t("Baris pertama|First row")} · Target {String(row[64])}
        </figcaption>
      </figure>
    );
  }
  if (["bank", "wine", "iris", "breast_cancer"].includes(name)) {
    const counts = new Map<string, number>();
    d.rows.forEach((r) => {
      const label = String(r.at(-1) ?? "—");
      counts.set(label, (counts.get(label) ?? 0) + 1);
    });
    return (
      <figure>
        {[...counts]
          .sort((a, b) => b[1] - a[1])
          .slice(0, 4)
          .map(([label, count]) => (
            <div key={label} className="importance">
              <span>{label}</span>
              <progress value={count} max={d.rows.length} />
              <strong>{fmt(count)}</strong>
            </div>
          ))}
        <figcaption>
          {t("Jumlah baris per kelas|Rows by class")}{" "}
          {counts.size > 4 ? t("(empat terbanyak)|(top four)") : ""}
        </figcaption>
      </figure>
    );
  }
  const series = name === "sales",
    xIndex = name === "diabetes" ? 2 : 0;
  if (d.columns.length <= xIndex + 1) return null;
  const points = d.rows
    .map((r, i) => [series ? i + 1 : r[xIndex], r.at(-1)])
    .filter((pair) =>
      pair.every((v) => !blank(v) && Number.isFinite(Number(v))),
    )
    .map((pair) => pair.map(Number));
  if (!points.length) return null;
  const scale = (i: number) => {
    const values = points.map((p) => p[i]),
      min = Math.min(...values),
      max = Math.max(...values);
    return (v: number) => (max === min ? 0.5 : (v - min) / (max - min));
  };
  const x = scale(0),
    y = scale(1);
  const coords = points.map(([a, b]) => [14 + x(a) * 292, 140 - y(b) * 126]);
  return (
    <figure>
      <svg viewBox="0 0 320 155" role="img" aria-label={t(stories[name][0])}>
        {series ? (
          <polyline
            points={coords.map((p) => p.join(",")).join(" ")}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
          />
        ) : (
          coords.map(([a, b], i) => (
            <circle
              key={i}
              cx={a}
              cy={b}
              r={3}
              opacity=".65"
              fill="currentColor"
            />
          ))
        )}
      </svg>
      <figcaption>
        {series ? t("Urutan bulan|Month order") : d.columns[xIndex]} →{" "}
        {d.columns.at(-1)}
      </figcaption>
    </figure>
  );
}
export function DatasetStory({ name, d }: { name: string; d: DataSet }) {
  if (!Object.hasOwn(stories, name)) return null;
  const [title, description, idea] = stories[name];
  const [src, summary] = artwork[name];
  return (
    <div className="dataset-story">
      <figure className="case-art">
        <img key={src} src={src} alt="" width={1672} height={936} />
        <figcaption>
          <span>{t(name)}</span>
          <strong>{t(summary)}</strong>
        </figcaption>
      </figure>
      <div>
        <h3>{t(title)}</h3>
        <p>{t(description)}</p>
        <small>{t(idea)}</small>
        <Preview name={name} d={d} />
      </div>
    </div>
  );
}
