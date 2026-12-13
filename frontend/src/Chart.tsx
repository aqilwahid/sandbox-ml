import { useState, useEffect, useRef } from "react";
import {
  X,
  Maximize,
  Minimize,
  MousePointer2,
  Plus,
  Trash2,
  Play,
  Pause,
  SkipForward,
  RotateCcw,
  ChartScatter,
} from "lucide-react";
import { type DataSet, type Config, fmt, t } from "./core";
const palette = [
  "#397cf3",
  "#fa8a38",
  "#10b79a",
  "#d04d83",
  "#9c7414",
  "#5c5ba7",
  "#658734",
  "#aa605c",
  "#007299",
  "#a63824",
  "#698195",
  "#363535",
];
type Props = {
  data: DataSet;
  original: DataSet;
  c: Config;
  r: any;
  edit: (d: DataSet) => void;
  update: (s: Partial<Config>) => void;
};
export function Chart({ data, original, c, r, edit, update }: Props) {
  const [metric, setMetric] = useState("accuracy");
  const accuracy = !!r.trainAccuracy && metric === "accuracy";
  const asPercent = (v: number) => fmt(Math.round(v * 1000) / 10) + "%";
  const validation = accuracy
    ? r.validationAccuracy.map((v: number, i: number) => [i + 1, v * 100])
    : [];
  const [mode, setMode] = useState(0),
    [full, expand] = useState(false),
    [playing, play] = useState(false),
    [episode, choose] = useState((r.paths?.length ?? 1) - 1);
  const path = r.paths?.[episode],
    frames = r.frames;
  const end = (path ?? frames ?? [0]).length - 1;
  const [step, seek] = useState(end);
  const frame = frames?.[step];
  const [drag, setDrag] = useState<number[] | null>(null),
    [width, resize] = useState(600);
  const wrap = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const observer = new ResizeObserver(([e]) => resize(e.contentRect.width));
    observer.observe(wrap.current!);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!playing) return;
    if (step === end) {
      play(false);
      return;
    }
    const timer = setTimeout(() => seek(step + 1), path ? 280 : 850);
    return () => clearTimeout(timer);
  }, [playing, step, end]);
  const series = c.lab === "ma",
    linear = c.lab === "linear",
    multi = linear && c.features.length > 1;
  const target = data.columns.indexOf(c.target);
  const start = series ? c.start : 0;
  const y = data.rows
    .slice(start, series ? c.stop || undefined : undefined)
    .map((row) => row[target]);
  const prior =
    series &&
    original !== data &&
    original.rows.length === data.rows.length &&
    original.columns[target] === c.target
      ? original.rows
          .slice(start, c.stop || undefined)
          .map((row, i) => [i + 1, Number(row[target] ?? NaN)])
      : [];
  const baseline = prior.every((row) => Number.isFinite(row[1])) ? prior : [];
  const [label, setLabel] = useState(r.classes?.[0] ?? "");
  const xy: number[][] = series
    ? y.map((v, i) => [i + 1, Number(v)])
    : multi
      ? r.testIds.map((i: number, j: number) => [y[i], r.pred[j]].map(Number))
      : r.loss
        ? r.loss.map((v: number, i: number) => [
            i + 1,
            accuracy ? r.trainAccuracy[i] * 100 : v,
          ])
        : (r.points ?? r.raw ?? []);
  const editable =
    series ||
    !!(
      r.raw &&
      !multi &&
      !r.points &&
      !r.loss &&
      c.features.length === (linear ? 1 : 2)
    );
  const points = linear && !multi ? xy.map(([x], i) => [x, Number(y[i])]) : xy;
  const forecast = series
    ? [
        r.test.map((v: number, i: number) => [r.split + i + 1, v]),
        r.future.map((v: number, i: number) => [points.length + i + 1, v]),
      ]
    : [];
  const all = [...baseline, ...points, ...forecast.flat(), ...(r.line ?? [])];
  const small = width < 500,
    H = full ? innerHeight * 0.65 : small ? 295 : 365,
    L = small ? 46 : 60,
    R = width - 22,
    T = 18,
    B = H - 49;
  function axis(i: number, count: number, a: number, b: number) {
    const values =
        accuracy && i === 1
          ? [0, 100]
          : all.length
            ? all.map((row) => row[i] ?? 0)
            : [0],
      lo = Math.min(...values),
      hi = Math.max(...values);
    const gap = (hi - lo || 1) / count,
      base = 10 ** Math.floor(Math.log10(gap));
    const unit = ([1, 2, 2.5, 5, 10].find((u) => u * base >= gap) ?? 10) * base;
    const min = Math.floor(lo / unit) * unit,
      max = Math.ceil(hi / unit) * unit + (lo === hi ? unit : 0);
    return {
      ticks: Array.from(
        { length: Math.round((max - min) / unit) + 1 },
        (_, n) => min + n * unit,
      ),
      map: (v: number) => a + ((v - min) / (max - min)) * (b - a),
      inv: (n: number) =>
        Number((min + ((n - a) / (b - a)) * (max - min)).toFixed(4)),
      lo,
      hi,
    };
  }
  const x = axis(0, small ? 5 : 10, L, R),
    z = axis(1, 7, B, T);
  const xName = series
    ? t("Periode dalam rentang|Period in range")
    : multi
      ? t("Aktual|Actual")
      : r.points
        ? "PC1"
        : r.loss
          ? "Epoch"
          : c.features[0];
  const yName =
    series || (linear && !multi)
      ? c.target
      : multi
        ? t("Prediksi|Prediction")
        : r.points
          ? "PC2"
          : r.loss
            ? accuracy
              ? t("Akurasi (%)|Accuracy (%)")
              : "Loss"
            : (c.features[1] ?? "0");
  const names = frame
    ? frame.centers.map((_: unknown, i: number) => "Cluster " + (i + 1))
    : series
      ? [t("Aktual|Actual"), t("Uji|Test"), t("Masa depan|Future")]
      : r.loss
        ? []
        : (r.classes ?? []);
  function coord(e: React.PointerEvent<SVGSVGElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    return [
      x.inv(Math.max(L, Math.min(R, e.clientX - box.left))),
      z.inv(Math.max(T, Math.min(B, e.clientY - box.top))),
    ];
  }
  function change(i: number, [a, b]: number[]) {
    i = mode === 1 && series ? data.rows.length : i + start;
    const rows = data.rows.slice();
    if (mode === 2) rows.splice(i, 1);
    else {
      const row = rows[i]?.slice() ?? data.columns.map(() => null);
      if (series && mode === 1 && c.time) {
        const date = prompt(
          t("Tanggal baru (YYYY-MM-DD)|New date (YYYY-MM-DD)"),
        );
        if (!date) return;
        row[data.columns.indexOf(c.time)] = date;
      }
      if (!series) row[data.columns.indexOf(c.features[0])] = a;
      row[linear || series ? target : data.columns.indexOf(c.features[1])] = b;
      if (r.classes && mode === 1) row[target] = label;
      rows[i] = row;
    }
    edit({ ...data, rows });
  }
  const line = (arr: number[][], color: string) => (
    <polyline
      fill="none"
      stroke={color}
      strokeWidth="2.5"
      points={arr.map(([a, b]) => x.map(a) + "," + z.map(b ?? 0)).join(" ")}
    />
  );
  return (
    <section className={"card plot " + (full ? "full" : "")} ref={wrap}>
      <div className="row spread plotHead">
        <h3>
          <ChartScatter />
          {t(
            path
              ? "Lingkungan agen|Agent environment"
              : frame
                ? "Visualisasi cluster|Cluster visualization"
                : series
                  ? "Hasil peramalan|Forecast"
                  : r.loss
                    ? "Proses belajar|Learning curves"
                    : multi
                      ? "Aktual dan prediksi|Actual vs predicted"
                      : "Sebaran data|Data distribution",
          )}
        </h3>
        <div className="row tools">
          {editable &&
            [MousePointer2, Plus, Trash2].map((Icon, i) => (
              <button
                key={i}
                className={mode === i ? "active" : ""}
                title={t(
                  [
                    "Geser titik|Move point",
                    "Tambah titik|Add point",
                    "Hapus titik|Delete point",
                  ][i],
                )}
                onClick={() => setMode(i)}
              >
                <Icon />
              </button>
            ))}
          <button
            title={t("Perbesar atau perkecil|Toggle full view")}
            onClick={() => expand(!full)}
          >
            {full ? <Minimize /> : <Maximize />}
          </button>
        </div>
      </div>
      {r.loss && (
        <>
          <div className="row wrap">
            <button
              className={accuracy ? "active" : ""}
              aria-pressed={accuracy}
              onClick={() => setMetric("accuracy")}
            >
              {t("Akurasi|Accuracy")}
            </button>
            <button
              className={!accuracy ? "active" : ""}
              aria-pressed={!accuracy}
              onClick={() => setMetric("loss")}
            >
              Loss
            </button>
          </div>
          <div className="row legend" data-testid="accuracy-summary">
            <span>
              {accuracy && <i style={{ background: palette[0] }} />}
              {t("Latih|Train")} ({r.trainCount}){" "}
              <strong>{asPercent(r.train)}</strong>
            </span>
            {r.validationAccuracy.length > 0 && (
              <span>
                {accuracy && <i style={{ background: palette[1] }} />}
                {t("Validasi|Validation")} ({r.validationIds.length}){" "}
                <strong>{asPercent(r.validationAccuracy.at(-1))}</strong>
              </span>
            )}
            <span>
              {t("Uji akhir|Final test")} ({r.testIds.length}){" "}
              <strong>{asPercent(r.metrics.Accuracy)}</strong>
            </span>
          </div>
          <small>
            {t(
              "Persentase menunjukkan prediksi benar setelah putaran terakhir. Data uji hanya dinilai di akhir.|Percentages show correct predictions after the last epoch. Test data is scored only at the end.",
            )}
          </small>
        </>
      )}
      {path ? (
        <>
          <div className="gridworld">
            {r.q.map((q: number[], i: number) => (
              <button
                key={i}
                className={
                  c.walls.includes(i)
                    ? "wall"
                    : path[step] === i
                      ? "primary"
                      : ""
                }
                disabled={i === 0 || i === 24}
                onClick={() =>
                  update({
                    walls: c.walls.includes(i)
                      ? c.walls.filter((j) => j !== i)
                      : [...c.walls, i],
                  })
                }
                title={"↑ → ↓ ←  " + q.map(fmt).join(" / ")}
              >
                {path[step] === i
                  ? "●"
                  : i === 24
                    ? "⚑"
                    : c.walls.includes(i)
                      ? ""
                      : new Set(q).size === 1
                        ? "·"
                        : "↑→↓←"[q.indexOf(Math.max(...q))]}
              </button>
            ))}
          </div>
          <label>
            {t("Percobaan|Attempt")} {episode + 1} · {t("Hadiah|Reward")}{" "}
            {fmt(r.rewards[episode])}
            <input
              type="range"
              min={0}
              max={r.paths.length - 1}
              value={episode}
              onChange={(e) => {
                choose(+e.target.value);
                seek(0);
                play(false);
              }}
            />
          </label>
          <small>
            {t(
              "Klik sebuah petak untuk menaruh atau menghapus tembok. Panah menunjukkan arah yang akhirnya dipilih agen di tiap petak. Titik bulat bergerak mengikuti rute yang direkam.|Click a cell to add or remove a wall. Arrows show the direction the agent finally chose in each cell. The round dot moves along the recorded route.",
            )}
          </small>
        </>
      ) : (
        <>
          <div className="legend row">
            {names.map((n: string, i: number) => (
              <span key={n}>
                <i style={{ background: palette[i] }} />
                {n}
              </span>
            ))}
            {baseline.length > 0 && (
              <span>
                <i style={{ background: "#8993a1" }} />
                {t("Asli|Original")}
              </span>
            )}
            {frame && (
              <span>
                <X size={14} strokeWidth={3} /> Centroid
              </span>
            )}
            {r.line && (
              <span>
                <b style={{ color: palette[1] }}>━</b>{" "}
                {t("Garis regresi|Regression line")}
              </span>
            )}
          </div>
          {mode === 1 && r.classes && (
            <select value={label} onChange={(e) => setLabel(e.target.value)}>
              {r.classes.map((s: string) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          )}
          <svg
            className="graph"
            height={H}
            width="100%"
            aria-label={xName + " / " + yName}
            style={{ cursor: mode === 1 ? "crosshair" : "default" }}
            onPointerDown={(e) => {
              if (mode === 1 && editable) change(points.length, coord(e));
            }}
            onPointerMove={(e) => {
              if (drag) setDrag([drag[0], ...coord(e)]);
            }}
            onPointerUp={(e) => {
              if (drag) {
                if (
                  drag[1] !== points[drag[0]][0] ||
                  drag[2] !== points[drag[0]][1]
                )
                  change(drag[0], coord(e));
                setDrag(null);
              }
            }}
            onPointerCancel={() => setDrag(null)}
          >
            {x.ticks.map((v) => (
              <g key={v}>
                <path d={"M" + x.map(v) + " " + T + "V" + B} />
                <text x={x.map(v)} y={B + 18}>
                  {fmt(v)}
                </text>
              </g>
            ))}
            {z.ticks.map((v) => (
              <g key={v}>
                <path d={"M" + L + " " + z.map(v) + "H" + R} />
                <text x={L - 9} y={z.map(v) + 4} style={{ textAnchor: "end" }}>
                  {fmt(v)}
                </text>
              </g>
            ))}
            <text className="axis" x={(L + R) / 2} y={H - 5}>
              {xName}
            </text>
            <text
              className="axis"
              transform={"translate(14 " + (B + T) / 2 + ") rotate(-90)"}
            >
              {yName}
            </text>

            {!r.loss &&
              r.regions?.map((j: number, i: number) => {
                const w = (x.map(x.hi) - x.map(x.lo)) / 49,
                  h = (z.map(z.lo) - z.map(z.hi)) / 49;
                return (
                  <rect
                    key={i}
                    x={x.map(x.lo) + ((i % 50) - 0.5) * w}
                    y={z.map(z.lo) - (Math.floor(i / 50) + 0.5) * h}
                    width={w + 0.3}
                    height={h + 0.3}
                    fill={palette[j]}
                    opacity=".12"
                  />
                );
              })}
            {baseline.length > 0 && line(baseline, "#8993a1")}
            {(series || r.loss) && line(points, palette[0])}
            {validation.length > 0 && line(validation, palette[1])}
            {r.loss &&
              [points, validation]
                .filter((a) => a.length)
                .map((a, i) => (
                  <circle
                    key={i}
                    cx={x.map(a.at(-1)[0])}
                    cy={z.map(a.at(-1)[1])}
                    r={4}
                    fill={palette[i]}
                  />
                ))}
            {forecast.map((a, i) => (
              <g key={i}>
                {line(
                  [points[i ? points.length - 1 : r.split - 1], ...a],
                  palette[i + 1],
                )}
              </g>
            ))}
            {r.line && line(r.line, palette[1])}
            {r.neighbors?.map((i: number) => (
              <g key={i}>{line([points[i], points[r.testIds[0]]], "#555")}</g>
            ))}
            {points.map(([a, b = 0], i) => {
              if (i >= 1200 || r.loss) return null;
              const color =
                palette[
                  frame?.labels[i] ?? r.classes?.indexOf(String(y[i])) ?? 0
                ];
              return (
                <circle
                  key={i}
                  cx={x.map(drag?.[0] === i && !series ? drag[1] : a)}
                  cy={z.map(drag?.[0] === i ? drag[2] : b)}
                  r={small ? 4 : 5.3}
                  fill={color}
                  stroke={
                    r.testIds?.includes(i) && !multi
                      ? "var(--ink)"
                      : "var(--card)"
                  }
                  strokeWidth={1.2}
                  opacity=".94"
                  style={{
                    cursor: editable
                      ? mode === 0
                        ? "grab"
                        : "pointer"
                      : "default",
                  }}
                  onPointerDown={(e) => {
                    if (!editable || mode === 1) return;
                    e.stopPropagation();
                    if (mode === 2) change(i, []);
                    else {
                      e.currentTarget.setPointerCapture(e.pointerId);
                      setDrag([i, a, b]);
                    }
                  }}
                >
                  <title>
                    {"#" +
                      (i + 1) +
                      " · " +
                      fmt(a) +
                      " / " +
                      fmt(b) +
                      " " +
                      (names[palette.indexOf(color)] ?? "")}
                  </title>
                </circle>
              );
            })}
            {frame?.centers.map(([a, b = 0]: number[], i: number) => (
              <g
                key={i}
                transform={"translate(" + x.map(a) + " " + z.map(b) + ")"}
                pointerEvents="none"
              >
                {[8, 4].map((w) => (
                  <polyline
                    key={w}
                    points="-7,-7 7,7 0,0 7,-7 -7,7"
                    fill="none"
                    stroke={w === 8 ? "white" : "#152035"}
                    strokeWidth={w}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                ))}
              </g>
            ))}
          </svg>
          {series && (
            <small>
              {t("Latih|Train")} 1–{r.split} · {t("Uji|Test")} {r.split + 1}–
              {points.length} · {t("Ramalan|Forecast")} {points.length + 1}–
              {points.length + c.params.horizon}
            </small>
          )}
          {r.classes && !r.loss && (
            <small>
              {t(
                "Warna titik menunjukkan kategori yang sebenarnya, dan titik bertepi gelap adalah data uji. Kalau tepat dua fitur dipilih, warna latar memperlihatkan tebakan model di setiap area.|Point colors show the real category, and dark-outlined points are test data. When exactly two features are chosen, the background color shows the model's guess in each area.",
              )}
            </small>
          )}
          {!r.loss &&
            !r.points &&
            !series &&
            !linear &&
            c.features.length === 1 && (
              <small>
                {t(
                  "Hanya satu fitur yang dipilih, jadi titik berjajar di garis mendatar. Sumbu yang satunya hanya hiasan dan selalu nol.|Only one feature is chosen, so the points line up along a horizontal line. The other axis is only for show and always zero.",
                )}
              </small>
            )}
          <small className="hint">
            {points.length > 1200
              ? t(
                  "Yang ditampilkan hanya 1.200 titik pertama. |Only the first 1,200 points are shown. ",
                )
              : ""}
            {t(
              editable
                ? mode === 1
                  ? "Klik di grafik untuk menambah titik. Kolom lainnya akan dibiarkan kosong.|Click on the chart to add a point. The other columns will be left empty."
                  : mode === 2
                    ? "Klik sebuah titik untuk menghapusnya.|Click a point to delete it."
                    : series
                      ? "Seret titik data ke atas atau ke bawah. Titik baru ditambahkan di bagian akhir.|Drag a data point up or down. New points are added at the end."
                      : "Seret sebuah titik untuk mengubah datanya. Model akan langsung menghitung ulang.|Drag a point to change its data. The model recalculates right away."
                : accuracy
                  ? validation.length
                    ? "Setiap epoch adalah satu putaran latihan. Jika akurasi latih naik tetapi akurasi validasi turun, model mungkin mulai menghafal contoh latih.|Each epoch is a training round. Rising training accuracy with falling validation accuracy may signal overfitting."
                    : "Contoh per kelas terlalu sedikit untuk membuat set validasi terpisah. Grafik hanya menampilkan akurasi latih.|Too few examples per class for separate validation. Only training accuracy is plotted."
                  : r.loss
                    ? "Kurva ini menunjukkan kesalahan model di setiap putaran latihan (loss). Kesalahan yang kecil pada data latih belum menjamin hasil yang bagus pada data uji.|This curve shows the model's error in each training round (loss). A small error on the training data doesn't guarantee a good result on test data."
                    : multi
                      ? "Setiap titik adalah satu tebakan pada data uji.|Each point is one guess on the test data."
                      : "Gambar dua dimensi bisa menyembunyikan pola yang ada di fitur lainnya.|A two-dimensional picture can hide patterns that live in the other features.",
            )}
          </small>
        </>
      )}
      {(frames || path) && (
        <div className="transport row">
          <button
            title={t("Ulangi|Rewind")}
            onClick={() => {
              seek(0);
              play(false);
            }}
          >
            <RotateCcw />
          </button>
          <button
            className="primary"
            title={t("Putar atau jeda|Play or pause")}
            onClick={() => {
              if (step === end) seek(0);
              play(!playing);
            }}
          >
            {playing ? <Pause /> : <Play fill="currentColor" />}
          </button>
          <button
            disabled={step === end}
            title={t("Langkah berikutnya|Next step")}
            onClick={() => seek(step + 1)}
          >
            <SkipForward />
          </button>
          <input
            type="range"
            value={step}
            min={0}
            max={end}
            onChange={(e) => seek(+e.target.value)}
          />
          <strong>
            {t(path ? "Langkah|Step" : "Iterasi|Iteration")} {step} / {end}
          </strong>
        </div>
      )}
    </section>
  );
}
