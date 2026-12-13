import { t, fmt, type DataSet } from "./core";
import { Landmark } from "lucide-react";
type Classification = {
  classes: string[];
  matrix: number[][];
  baseline: number;
  majority: string;
  metrics: { Accuracy: number };
};
const percent = (v: number) => fmt(Math.round(1000 * v) / 10) + "%";
export function BankCase({
  data,
  result,
  open,
}: {
  data?: DataSet;
  result?: Classification;
  open?: () => void;
}) {
  const column = data?.columns.indexOf("Deposito") ?? -1;
  const yes = data?.rows.filter((row) => row[column] === "Ya").length ?? 0;
  const positive = result?.classes.indexOf("Ya") ?? -1;
  const negative = result?.classes.indexOf("Tidak") ?? -1;
  const valid =
    result && result.classes.length === 2 && positive >= 0 && negative >= 0;
  const found = valid ? result.matrix[positive][positive] : 0;
  const missed = valid ? result.matrix[positive][negative] : 0;
  const extra = valid ? result.matrix[negative][positive] : 0;
  return (
    <section className="card pad bank">
      <h3>
        <Landmark />
        {t(
          "Perbankan · Siapa yang membuka deposito?|Banking · Who subscribes to a term deposit?",
        )}
      </h3>
      <p>
        {t(
          "Sebuah bank di Portugal menawarkan deposito lewat telepon. Bisakah kita memperkirakan siapa yang akan membuka deposito sebelum menelepon?|A Portuguese bank offered term deposits by phone. Can we predict who subscribes before calling?",
        )}
      </p>
      {data && column >= 0 && (
        <p>
          <strong>
            {fmt(yes)} / {fmt(data.rows.length)}
          </strong>{" "}
          {t(
            "baris berlabel Ya. Durasi panggilan dikeluarkan karena baru diketahui setelah telepon selesai.|rows are labeled Ya (yes). Call duration is excluded because it is only known after the call.",
          )}
        </p>
      )}
      {valid && (
        <>
          <div className="metrics">
            <div>
              {t("Akurasi model|Model accuracy")}
              <h2>{percent(result.metrics.Accuracy)}</h2>
            </div>
            <div>
              {t("Selalu jawab|Always predict")} “{result.majority}”
              <h2>{percent(result.baseline)}</h2>
            </div>
            <div>
              {t("Cakupan (recall)|Recall")}
              <h2>
                {found + missed ? percent(found / (found + missed)) : "—"}
              </h2>
            </div>
            <div>
              {t("Ketepatan (precision)|Precision")}
              <h2>{found + extra ? percent(found / (found + extra)) : "—"}</h2>
            </div>
          </div>
          <p>
            {t(
              "Pada data uji, model mengenali |On the test set, the model found ",
            )}
            <strong>
              {found} {t("dari|of")} {found + missed}
            </strong>{" "}
            {t(
              "nasabah yang membuka deposito (recall). Yang terlewat ada |subscribers (recall). Missed subscribers: ",
            )}
            {missed}. {t("Dari |Of ")}
            {found + extra} {t("prediksi Ya, |positive predictions, ")}
            {extra}{" "}
            {t(
              "keliru. Precision mengukur bagian prediksi Ya yang benar. Tanda — berarti tidak ada contoh untuk menghitung rasio.|were wrong. Precision is the share of correct positive predictions. A dash indicates an undefined ratio.",
            )}
          </p>
          <small>
            {t(
              "Pembanding selalu memilih kelas terbanyak di data latih. Keduanya dinilai pada data uji yang sama.|The baseline always chooses the most common training label. Both use the same test set.",
            )}
          </small>
        </>
      )}
      {open && (
        <button className="primary" onClick={open}>
          {t("Coba kasus perbankan|Try the banking case")}
        </button>
      )}
      <details>
        <summary>
          {t("Sumber dan arti fitur|Source and feature definitions")}
        </summary>
        <p>
          {t(
            "Usia dalam tahun dan saldo rata-rata tahunan dalam euro. KPR dan pinjaman pribadi bernilai 1 jika ada, 0 jika tidak. Kontak sebelumnya menghitung panggilan sebelum kampanye ini. Keberhasilan kampanye sebelumnya bernilai 1 jika sukses dan 0 untuk hasil lain atau tidak diketahui.|Age in years and annual average balance in euros. Housing and personal loans use 1 for yes and 0 for no. Previous contacts count calls before this campaign. Previous campaign success is 1 for success and 0 for other or unknown outcomes.",
          )}
        </p>
        <small>
          {t(
            "Sampel acak 1.200 baris dengan enam fitur yang diolah dari |Random sample of 1,200 rows with six features adapted from ",
          )}
          <a
            href="https://archive.ics.uci.edu/dataset/222/bank+marketing"
            target="_blank"
            rel="noreferrer"
          >
            UCI Bank Marketing
          </a>{" "}
          · Moro, Rita & Cortez (2014) ·{" "}
          <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>
        </small>
      </details>
    </section>
  );
}
export function Importance({
  names,
  values,
}: {
  names: string[];
  values: number[];
}) {
  return (
    <section className="card pad">
      <h3>
        {t("Fitur yang dipakai Random Forest|Random Forest feature importance")}
      </h3>
      <p>
        {t(
          "Panjang batang menunjukkan kontribusi fitur saat pohon memisahkan kelas. Fitur dengan banyak nilai unik bisa mendapat skor lebih tinggi. Ini tidak membuktikan sebab akibat.|Bars show each feature’s contribution to reducing class impurity. Many distinct values can inflate importance. This does not establish causation.",
        )}
      </p>
      {names
        .map((n, i) => ({ n, v: values[i] }))
        .sort((a, b) => b.v - a.v)
        .map(({ n, v }) => (
          <div key={n} className="importance">
            <span>{n}</span>
            <progress value={v} max={1} />
            <strong>{percent(v)}</strong>
          </div>
        ))}
    </section>
  );
}
