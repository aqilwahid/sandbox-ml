import { useState } from "react";
import { Landmark } from "lucide-react";
import { t, fmt, type DataSet } from "./core";

type Scores = {
  classes: string[];
  probabilities: number[][];
  testIds: number[];
  metrics: { Accuracy: number };
  baseline: number;
  majority: string;
};
const percent = (v: number) => fmt(Math.round(v * 1000) / 10) + "%";

export function SulutGoCase({
  open,
  run,
}: {
  open?: () => void;
  run?: { data: DataSet; result: Scores };
}) {
  return (
    <section className="card pad bank">
      <h3>
        <Landmark />
        {t(
          "Bank SulutGo · Pendampingan UMKM pengguna QRIS|Bank SulutGo · QRIS merchant outreach",
        )}
      </h3>
      <p>
        {t(
          "Tim pendamping di Sulawesi Utara dan Gorontalo ingin menghubungi pelaku usaha sebelum mereka berhenti menerima pembayaran QRIS. Jika waktu terbatas, siapa yang perlu dihubungi lebih dulu?|An outreach team in North Sulawesi and Gorontalo wants to reach merchants before they stop accepting QRIS payments. With limited time, whom should they contact first?",
        )}
      </p>
      <p>
        <strong>{t("Simulasi pendidikan.|Educational simulation.")}</strong>{" "}
        {t(
          "Seluruh catatan usaha dan transaksi dibuat untuk latihan. Bank SulutGo tidak menyediakan data internal atau menetapkan skenario ini.|All merchants and transactions are fictional. Bank SulutGo supplied no internal data and did not define this scenario.",
        )}
      </p>
      {open && (
        <button className="primary" onClick={open}>
          {t("Coba kasus Bank SulutGo|Try the Bank SulutGo case")}
        </button>
      )}
      {run && <Outreach {...run} />}
      <details>
        <summary>
          {t("Data, asumsi, dan sumber|Data, assumptions and sources")}
        </summary>
        <p>
          {t(
            "Satu baris mewakili satu usaha. Model membandingkan jumlah transaksi dalam dua periode 30 hari, lama terdaftar, hari aktif, jeda transaksi terakhir (maksimal 30 hari), dan total pembayaran QRIS dalam rupiah selama 30 hari terakhir. Label Ya berarti tidak ada transaksi QRIS dalam 30 hari berikutnya. Wilayah dan jenis usaha hanya untuk membaca konteks.|Each row represents one business. Inputs cover two consecutive 30-day transaction counts, months registered, active days, days since the last payment (capped at 30), and 30-day QRIS value in rupiah. Ya means no payments over the next 30 days. Location and sector provide context only.",
          )}
        </p>
        <small>
          {t(
            "Rujukan layanan dan ekonomi daerah, bukan sumber transaksi simulasi|Service and regional context only, not transaction data",
          )}{" "}
          ·{" "}
          <a
            href="https://www.banksulutgo.co.id/product/read/service/35/bsgqris.html"
            target="_blank"
            rel="noreferrer"
          >
            BSGqris
          </a>{" "}
          ·{" "}
          <a
            href="https://www.bi.go.id/id/publikasi/laporan/lpp/Pages/Laporan-Perekonomian-Provinsi-Sulawesi-Utara-November-2025.aspx"
            target="_blank"
            rel="noreferrer"
          >
            BI Sulawesi Utara
          </a>{" "}
          ·{" "}
          <a
            href="https://www.bi.go.id/id/publikasi/laporan/lpp/Documents/Laporan-Perekonomian-Provinsi-Gorontalo-November%202025.pdf#page=89"
            target="_blank"
            rel="noreferrer"
          >
            BI Gorontalo
          </a>
        </small>
      </details>
    </section>
  );
}

function Outreach({ data, result }: { data: DataSet; result: Scores }) {
  const [region, setRegion] = useState("");
  const [quota, setQuota] = useState(30);
  const target = data.columns.indexOf("Nonaktif 30 hari ke depan");
  const province = data.columns.indexOf("Provinsi");
  const yes = result.classes.indexOf("Ya");
  if (
    yes < 0 ||
    !result.classes.includes("Tidak") ||
    result.classes.length !== 2 ||
    province < 0
  )
    return (
      <p>
        {t(
          "Pulihkan data awal untuk menjalankan simulasi wilayah.|Restore the original data to simulate regional outreach.",
        )}
      </p>
    );
  const cases = result.testIds.map((id, i) => ({
    region: String(data.rows[id][province]),
    score: result.probabilities[i][yes],
    inactive: data.rows[id][target] === "Ya",
  }));
  const regions = Array.from(new Set(cases.map((row) => row.region))).sort();
  const selected = regions.includes(region) ? region : "";
  const rows = cases
    .filter((row) => !selected || selected === row.region)
    .sort((a, b) => b.score - a.score);
  const n = Math.min(quota, rows.length);
  const total = rows.filter((row) => row.inactive).length;
  const hits = rows.slice(0, n).filter((row) => row.inactive).length;
  return (
    <>
      <div className="row wrap spread">
        <label>
          {t("Wilayah pendampingan|Outreach area")}
          <select value={selected} onChange={(e) => setRegion(e.target.value)}>
            <option value="">{t("Kedua provinsi|Both provinces")}</option>
            {regions.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        <label>
          {t("Kuota pendampingan|Outreach capacity")} · {n} / {rows.length}
          <input
            type="range"
            min={1}
            max={rows.length}
            value={n}
            onChange={(e) => setQuota(Number(e.target.value))}
          />
        </label>
      </div>
      <small>
        {t(
          "Geser kuota untuk memilih usaha dengan skor risiko tertinggi pada data uji. Nonaktif berarti tidak ada transaksi QRIS selama 30 hari ke depan.|Change capacity to select test merchants with the highest risk scores. Inactive means no QRIS payments over the next 30 days.",
        )}
      </small>
      <div className="metrics" aria-live="polite">
        <div>
          {t("Terjangkau|Reached")}
          <h2>
            {hits} / {total}
          </h2>
        </div>
        <div>
          {t("Terlewat|Missed")}
          <h2>{total - hits}</h2>
        </div>
        <div>
          {t("Cakupan (recall)|Recall")}
          <h2>{total ? percent(hits / total) : "—"}</h2>
        </div>
        <div>
          {t("Ketepatan (precision)|Precision")}
          <h2>{percent(hits / n)}</h2>
        </div>
      </div>
      <p>
        {t("Dari |Of ")}
        {n}
        {t(" usaha terpilih, | selected businesses, ")}
        {hits}
        {t(" ternyata nonaktif dan | became inactive and ")}
        {n - hits}
        {t(
          " tetap bertransaksi. Coba gandakan kuota. Berapa tambahan usaha nonaktif yang terjangkau?| kept transacting. Double the capacity. How many additional inactive merchants are reached?",
        )}
      </p>
      <small>
        {t(
          "Kuota hanya mengubah daftar prioritas, tanpa melatih ulang model. Skor model di bawah memakai semua data uji dengan aturan klasifikasi standar. Simulasi ini tidak mengukur dampak pendampingan.|Capacity only changes the priority list. Model scores below use all test rows and the default classification rule. This exercise does not measure the effect of outreach.",
        )}
      </small>
    </>
  );
}
