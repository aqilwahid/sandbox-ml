import { t, fmt } from "./core";
const blue = "#245fe4",
  orange = "#c75818",
  teal = "#008674",
  ink = "#1b3556",
  muted = "#8197b6";
const label = (x: number, y: number, s: string, color = ink) => (
  <text
    x={x}
    y={y}
    textAnchor="middle"
    fill={color}
    fontWeight={600}
    fontSize="16"
  >
    {t(s)}
  </text>
);
const dot = (x: number, y: number, c = blue, r = 7) => (
  <circle cx={x} cy={y} r={r} fill={c} stroke="white" strokeWidth="2" />
);
const edge = (
  x: number,
  y: number,
  a: number,
  b: number,
  c = muted,
  dashed = false,
) => (
  <line
    x1={x}
    y1={y}
    x2={a}
    y2={b}
    stroke={c}
    strokeWidth={2.5}
    strokeDasharray={dashed ? "5 4" : undefined}
  />
);
const box = (x: number, y: number, w: number, text: string, c = blue) => (
  <g>
    <rect x={x - w / 2} y={y - 18} width={w} height={36} rx="8" fill={c} />
    {label(x, y + 5, text, "white")}
  </g>
);

function Forest() {
  return (
    <>
      {label(
        240,
        24,
        "Peluang “Ya” untuk satu contoh|Probability of “Yes” for one example",
      )}
      {[80, 240, 400].map((x, i) => {
        const branch = i === 1 ? 30 : -30;
        return (
          <g key={x}>
            {edge(x, 47, x - 30, 74)}
            {edge(x, 47, x + 30, 74)}
            {edge(x + branch, 74, x + branch - 19, 101)}
            {edge(x + branch, 74, x + branch + 19, 101)}
            {dot(x, 47, ink, 9)}
            {dot(x - 30, 74)}
            {dot(x + 30, 74)}
            {dot(x + branch - 19, 101, teal)}
            {dot(x + branch + 19, 101, orange)}
            {label(
              x,
              132,
              t("Pohon|Tree") + " " + (i + 1) + " · " + [80, 60, 40][i] + "%",
            )}
            {edge(x, 142, 240, 174)}
          </g>
        );
      })}
      {box(240, 178, 286, "(80% + 60% + 40%) ÷ 3 = 60%", ink)}
      {label(
        240,
        226,
        "Prediksi: Ya (60%) > Tidak (40%)|Prediction: Yes (60%) > No (40%)",
        teal,
      )}
    </>
  );
}
function Tree() {
  return (
    <>
      {edge(240, 44, 105, 110)}
      {edge(240, 44, 365, 110)}
      {edge(365, 110, 290, 202)}
      {edge(365, 110, 425, 202)}
      {box(240, 36, 246, "Hari aktif ≤ 3?|Active days ≤ 3?", ink)}
      {label(146, 74, "Ya|Yes")}
      {label(342, 74, "Tidak|No")}
      {box(105, 110, 158, "Nonaktif|Inactive", orange)}
      {box(365, 110, 200, "Transaksi < 10?|Payments < 10?", blue)}
      {label(292, 158, "Ya|Yes")}
      {label(428, 158, "Tidak|No")}
      {box(290, 205, 120, "Nonaktif|Inactive", orange)}
      {box(425, 205, 90, "Aktif|Active", teal)}
    </>
  );
}
function Network() {
  const layers = [
      [70, 120, 170],
      [45, 95, 145, 195],
      [85, 155],
    ],
    xs = [64, 225, 390];
  return (
    <>
      {label(64, 22, "Fitur|Inputs")}
      {label(225, 22, "Neuron|Neurons")}
      {label(390, 22, "Kelas|Class")}
      {layers
        .slice(0, 2)
        .map((layer, i) =>
          layer.map((y) =>
            layers[i + 1].map((z) => (
              <g key={i + "-" + y + "-" + z}>{edge(xs[i], y, xs[i + 1], z)}</g>
            )),
          ),
        )}
      {layers.map((layer, i) =>
        layer.map((y) => (
          <g key={i + "-" + y}>{dot(xs[i], y, [blue, ink, teal][i], 12)}</g>
        )),
      )}
      {label(437, 90, "75%", teal)}
      {label(437, 160, "25%", teal)}
      {label(240, 232, "Prediksi: kelas pertama|Prediction: first class")}
    </>
  );
}
function Nearest() {
  const samples = [
    [180, 85],
    [245, 55],
    [265, 130],
    [105, 50],
    [342, 136],
    [385, 55],
    [138, 158],
    [327, 40],
  ];
  return (
    <>
      {samples.slice(0, 3).map(([x, y]) => (
        <g key={x}>{edge(222, 103, x, y, ink, true)}</g>
      ))}
      {samples.map(([x, y], i) => (
        <g key={x}>{dot(x, y, [2, 4, 5, 7].includes(i) ? orange : blue, 10)}</g>
      ))}
      {dot(222, 103, ink, 14)}
      {label(222, 109, "?", "white")}
      {box(
        240,
        209,
        360,
        "K = 3    ·    2 biru + 1 jingga → Biru|K = 3    ·    2 blue + 1 orange → Blue",
      )}
    </>
  );
}
function Clusters() {
  return (
    <>
      {[
        [105, 105],
        [240, 70],
        [374, 135],
      ].map(([x, y], i) => {
        const c = [blue, orange, teal][i];
        return (
          <g key={i}>
            {[
              [-35, 8],
              [-17, -25],
              [10, 27],
              [39, -6],
              [3, -4],
            ].map(([a, b]) => (
              <g key={a}>
                {edge(x, y, x + a, y + b, c, true)}
                {dot(x + a, y + b, c, 8)}
              </g>
            ))}
            {edge(x - 8, y - 8, x + 8, y + 8, ink)}
            {edge(x - 8, y + 8, x + 8, y - 8, ink)}
          </g>
        );
      })}
      {label(
        240,
        218,
        "K = 3    ·    × = pusat kelompok|K = 3    ·    × = cluster center",
      )}
    </>
  );
}
function Projection() {
  return (
    <>
      {edge(39, 164, 430, 32, ink)}
      {label(446, 35, "PC1")}
      {[80, 120, 160, 200, 240, 280, 320, 360, 400].map((x, i) => {
        const y = 164 - ((x - 39) * 132) / 391,
          offset = [-23, 25, -12, 32, -44, 32, -12, 25, -23][i];
        return (
          <g key={x}>
            {edge(x, y, x + (offset * 132) / 391, y + offset, muted, true)}
            {dot(x, y, teal, 5)}
            {dot(x + (offset * 132) / 391, y + offset, blue)}
          </g>
        );
      })}
      {label(
        240,
        218,
        "Titik biru → proyeksi hijau pada PC1|Blue points → green projections on PC1",
      )}
    </>
  );
}
function Grid() {
  return (
    <>
      {Array.from({ length: 15 }, (_, i) => (
        <rect
          key={i}
          x={80 + (i % 5) * 64}
          y={15 + Math.floor(i / 5) * 55}
          width={60}
          height={51}
          rx={6}
          fill={[2, 6, 8].includes(i) ? ink : "#dde9fb"}
        />
      ))}
      <path
        d="M110 40 V150 H365 V40 M356 50 L365 40 L374 50"
        stroke={teal}
        strokeWidth="4"
        fill="none"
      />
      {dot(110, 40, blue, 12)}
      {label(365, 31, "+10", teal)}
      {label(
        240,
        214,
        "Mulai dari titik biru menuju hadiah|From the blue dot to the reward",
      )}
    </>
  );
}
function Forecast() {
  return (
    <>
      {[90, 120, 150, 120].map((v, i) => {
        const x = 66 + i * 115;
        return (
          <g key={i}>
            <rect
              x={x - 30}
              y={159 - v * 0.75}
              width={60}
              height={v * 0.75}
              rx={4}
              fill={i === 3 ? orange : blue}
            />
            {label(x, 150 - v * 0.75, String(v))}
            {label(
              x,
              180,
              i === 3 ? "Ramalan|Forecast" : t("Bulan|Month") + " " + (i + 1),
            )}
          </g>
        );
      })}
      {label(240, 225, "(90 + 120 + 150) ÷ 3 = 120", orange)}
    </>
  );
}
function Fit({ logistic = false }: { logistic?: boolean }) {
  return (
    <>
      {edge(54, 25, 54, 184)}
      {edge(54, 184, 442, 184)}
      {logistic ? (
        <>
          <path
            d="M55 181 C240 181 240 25 430 25"
            fill="none"
            stroke={blue}
            strokeWidth="4"
          />
          {label(33, 32, "1")}
          {label(33, 110, fmt(0.5))}
          {label(33, 187, "0")}
          {edge(54, 103, 242, 103, orange, true)}
          {edge(242, 103, 242, 184, orange, true)}
          {dot(242, 103, orange)}
          {label(
            240,
            220,
            "Peluang kelas Ya · batas 50%|Probability of Yes · 50% threshold",
          )}
        </>
      ) : (
        <>
          {edge(54, 173, 430, 32, blue)}
          {[
            [81, 147],
            [125, 162],
            [148, 110],
            [193, 123],
            [238, 86],
            [273, 106],
            [360, 69],
            [396, 30],
          ].map(([x, y]) => (
            <g key={x}>{dot(x, y, teal)}</g>
          ))}
          {edge(310, 184, 310, 77, orange, true)}
          {edge(54, 77, 310, 77, orange, true)}
          {dot(310, 77, orange, 9)}
          {label(
            240,
            220,
            "Luas rumah → perkiraan harga|Floor area → estimated price",
          )}
        </>
      )}
    </>
  );
}

const lessons: Record<string, [React.ComponentType, string]> = {
  forest: [
    Forest,
    "Setiap pohon memberi peluang untuk kelas yang sama. Dalam contoh dua kelas ini, rata-rata peluang Ya sebesar 60%, sehingga model memilih Ya. Untuk kasus QRIS, Ya berarti usaha diperkirakan nonaktif.|Each tree estimates the same class probability. Here the mean probability of Yes is 60%, so the model chooses Yes. In the QRIS case, Yes means predicted inactivity.",
  ],
  tree: [
    Tree,
    "Ikuti cabang dari atas. Usaha dengan 5 hari aktif dan 12 transaksi mengikuti dua cabang Tidak hingga mencapai daun Aktif. Batas dalam contoh ini hanya untuk menjelaskan cara membaca pohon.|Follow the branches from the top. A business with 5 active days and 12 payments takes two No branches and reaches the Active leaf. The thresholds illustrate how to read a tree.",
  ],
  mlp: [
    Network,
    "Angka masukan melewati lapisan neuron yang memadukan informasi dengan bobot berbeda. Dua peluang di kanan adalah contoh keluaran untuk satu baris, bukan akurasi seluruh model.|Inputs pass through neurons that combine information with different weights. The two probabilities are example outputs for one row, not overall accuracy.",
  ],
  knn: [
    Nearest,
    "Titik bertanda tanya belum punya kelas. Garis putus-putus menghubungkannya ke tiga tetangga terdekat. Dua tetangga berwarna biru, jadi prediksinya biru.|The question mark has no class yet. Dashed lines connect it to its three nearest neighbors. Two neighbors are blue, so the prediction is blue.",
  ],
  means: [
    Clusters,
    "Model memberi tiap titik nomor kelompok sesuai pusat terdekat. Tanda silang bergeser ke rata-rata posisi anggota sampai kelompok stabil atau batas iterasi tercapai.|The model assigns each point to the nearest center. Crosses move to the mean of each group until assignments stabilize or the iteration limit is reached.",
  ],
  pca: [
    Projection,
    "Bayangkan menjatuhkan setiap titik ke sumbu yang menangkap variasi terbesar. Posisi di sepanjang sumbu itu menjadi nilai PC1. Jarak putus-putus menunjukkan bagian yang hilang jika hanya satu sumbu disimpan.|Project each point onto the axis of greatest variation. Its position along that axis gives its PC1 score. Dashed distances show what is lost when keeping only one axis.",
  ],
  q: [
    Grid,
    "Agen mencoba aksi lalu memperbarui nilai tiap langkah berdasarkan imbalan. Panah menunjukkan satu contoh rute yang menghindari rintangan gelap. Model sebenarnya menyimpan nilai untuk tiap pasangan petak dan aksi.|The agent tries actions and updates action values from rewards. The arrow marks one possible route around dark obstacles. The model stores a value for each cell and action pair.",
  ],
  ma: [
    Forecast,
    "Dengan jendela tiga bulan, model menjumlahkan tiga angka terakhir dan membaginya dengan tiga. Batang jingga adalah perkiraan penjualan berikutnya.|With a three-month window, the model averages the last three values. The orange bar forecasts the next month.",
  ],
  linear: [
    Fit,
    "Tentukan luas rumah di sumbu mendatar. Ikuti garis putus-putus ke garis regresi, lalu baca perkiraan harga di sumbu tegak. Jarak vertikal titik data ke garis menunjukkan galat.|Locate the floor area on the horizontal axis. Follow the dashed line to the regression line and read the predicted price on the vertical axis. Vertical gaps from data points to the line show errors.",
  ],
  logistic: [
    () => <Fit logistic />,
    "Kurva S mengubah skor model menjadi peluang antara 0 dan 1. Dalam contoh dua kelas ini, peluang di atas 50% menghasilkan prediksi Ya, sedangkan di bawah 50% menghasilkan Tidak.|The S-curve maps a score to a probability between 0 and 1. In this binary example probabilities above 50% predict Yes and below 50% predict No.",
  ],
};
export function TheoryDiagram({ model }: { model: string }) {
  const lesson = lessons[model];
  if (!lesson) return null;
  const Diagram = lesson[0];
  return (
    <figure className="theory-diagram">
      <strong>
        {t(
          "Contoh ilustratif · Cara membaca hasil|Illustrative example · Reading the output",
        )}
      </strong>
      <svg role="img" viewBox="0 0 480 248" aria-label={t(lesson[1])}>
        <Diagram />
      </svg>
      <figcaption>{t(lesson[1])}</figcaption>
    </figure>
  );
}
