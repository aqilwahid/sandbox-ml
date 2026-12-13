import { ClipboardCheck, Lightbulb } from "lucide-react";
import { fmt, lang, t, type Config, type Lab } from "./core";

type Outcome = {
  metrics: Record<string, number | null>;
  frames?: { labels: number[]; inertia: number }[];
  done?: boolean;
  paths?: number[][];
  test?: number[];
  future?: number[];
  testIds?: number[];
  matrix?: number[][];
  classes?: string[];
  baseline?: number;
  majority?: string;
  train?: number;
  validationAccuracy?: number[];
  importance?: number[];
};
const pct = (v: number) => fmt(Math.round(v * 1000) / 10) + "%";
const say = (id: string, en: string) => (lang === "id" ? id : en);

function explain(c: Config, lab: Lab, r: Outcome) {
  const m = r.metrics,
    p = c.params;
  let conclusion = "",
    next = t(lab.challenge);
  if (r.frames) {
    const groups = new Set(r.frames[r.frames.length - 1].labels).size;
    const n = r.frames[0].labels.length;
    conclusion = say(
      `K-Means membagi ${fmt(n)} titik menjadi ${groups} kelompok. ${r.done ? "Pusat kelompok sudah stabil" : "Pusat kelompok masih bisa bergeser"} setelah ${r.frames.length - 1} iterasi.`,
      `K-Means assigned ${fmt(n)} points to ${groups} groups. After ${r.frames.length - 1} iterations, the centers ${r.done ? "were stable" : "could still move"}.`,
    );
    if (m.Silhouette != null) {
      conclusion += say(
        ` Skor silhouette ${fmt(m.Silhouette)} menunjukkan seberapa terpisah kelompoknya. Makin dekat ke 1, makin jelas pemisahannya.`,
        ` The silhouette score is ${fmt(m.Silhouette)}. Values closer to 1 indicate more distinct groups.`,
      );
    }
    next = !r.done
      ? t(
          "Naikkan batas iterasi dan periksa apakah pusat kelompok berhenti bergerak. Pertahankan K agar perbandingannya setara.|Raise the iteration limit and check whether centers stop moving. Keep K fixed for a fair comparison.",
        )
      : t(
          "Bandingkan beberapa nilai K dengan data dan skala yang sama. Periksa skor silhouette dan posisi titik di perbatasan kelompok. Inertia saja cenderung turun saat K bertambah.|Compare K values on the same data and scale. Inspect silhouette and points between groups. Inertia alone tends to shrink as K increases.",
        );
  } else if (c.lab === "pca") {
    const retained = Number(m.PC1) + Number(m.PC2);
    conclusion = say(
      `Dua sumbu pertama merangkum ${pct(retained)} variasi dari ${c.features.length} fitur. Sebesar ${pct(Math.max(0, 1 - retained))} variasi tidak terlihat dalam proyeksi ini.`,
      `The first two axes retain ${pct(retained)} of the variation across ${c.features.length} features. This projection leaves out ${pct(Math.max(0, 1 - retained))} of the variation.`,
    );
    if (c.features.length === 2)
      next = t(
        "Dua fitur menjadi dua sumbu baru. Coba tambah fitur ketiga yang bervariasi agar kamu bisa mengamati berapa banyak informasi yang hilang dalam dua dimensi.|Two inputs became two new axes. Add a third varying feature to see how much variation two dimensions leave out.",
      );
  } else if (r.paths) {
    const n = r.paths.length,
      won = r.paths.filter((path) => path.at(-1) === 24).length;
    conclusion = say(
      `Agen mencapai tujuan pada ${won} dari ${n} episode latihan (${pct(won / n)}). Rata-rata satu episode berlangsung ${fmt(m.Steps)} langkah, termasuk percobaan yang gagal. Angka ini menggambarkan latihan, bukan uji pada lingkungan baru.`,
      `The agent reached the goal in ${won} of ${n} training episodes (${pct(won / n)}). Episodes averaged ${fmt(m.Steps)} steps, including failures. This describes training, not performance on a new grid.`,
    );
    if (!won)
      next = t(
        "Periksa dulu apakah ada jalan ke tujuan. Jika jalurnya terbuka, coba tambah episode atau tingkatkan peluang eksplorasi agar agen mencoba rute lain.|Check that the goal is reachable. If a path exists, try more episodes or increase exploration so the agent tries other routes.",
      );
  } else if (r.future && r.test) {
    conclusion = say(
      `Dengan jendela ${p.window} periode, Moving Average memperkirakan ${c.target} pada periode berikutnya sebesar ${fmt(r.future[0])}. Pada ${r.test.length} periode uji, rata-rata selisih absolut ramalan dari nilai aktual adalah ${fmt(m.MAE)} dalam satuan target.`,
      `Using a ${p.window}-period window, Moving Average forecasts ${fmt(r.future[0])} for the next value of ${c.target}. Across ${r.test.length} test periods the mean absolute error was ${fmt(m.MAE)} in target units.`,
    );
    next = t(
      "Bandingkan jendela pendek dan panjang pada rentang waktu yang sama. Perhatikan apakah ramalan terlambat mengikuti kenaikan atau penurunan nilai aktual.|Compare short and long windows over the same dates. Check whether forecasts lag behind rises or falls.",
    );
  } else if (c.lab === "linear") {
    const score = m["R²"];
    conclusion = say(
      `Pada ${r.testIds?.length} data uji, prediksi ${c.target} meleset rata-rata ${fmt(m.MAE)} dalam satuan target jika arah selisih diabaikan.`,
      `The mean absolute error for ${c.target} was ${fmt(m.MAE)} target units across ${r.testIds?.length} test observations.`,
    );
    if (score == null)
      conclusion += t(
        " R² tidak tersedia karena nilai target uji tidak bervariasi.| R² is undefined because the test targets do not vary.",
      );
    else {
      conclusion += say(
        ` Dengan R² = ${fmt(score)}, jumlah kuadrat galat model ${score > 0 ? "lebih kecil daripada" : score < 0 ? "lebih besar daripada" : "sama dengan"} hasil jika semua prediksi memakai rata-rata target uji.`,
        ` With R² = ${fmt(score)}, the sum of squared errors is ${score > 0 ? "lower than" : score < 0 ? "higher than" : "equal to"} that of predicting the test mean for every case.`,
      );
      if (score <= 0)
        next = t(
          "Lihat apakah hubungan antarvariabel membentuk kurva atau ada pencilan. Coba fitur masukan lain dan bandingkan MAE pada pembagian data yang sama.|Check for curved patterns or outliers. Try another input feature and compare MAE on the same split.",
        );
    }
  } else if (r.matrix && r.classes && r.testIds) {
    const n = r.testIds.length,
      correct = r.matrix.reduce((sum, row, i) => sum + row[i], 0);
    conclusion = say(
      `${lab.name} memprediksi label “${c.target}” dengan benar pada ${correct} dari ${n} contoh uji (akurasi ${pct(correct / n)}).`,
      `${lab.name} predicted ${c.target} correctly for ${correct} of ${n} test cases (${pct(correct / n)} accuracy). There were ${n - correct} errors.`,
    );
    if (r.baseline != null)
      conclusion += say(
        ` Jika selalu memilih kelas terbanyak di data latih, yaitu “${r.majority}”, akurasi ujinya ${pct(r.baseline)}.`,
        ` Always choosing the most frequent training class, “${r.majority}”, would give ${pct(r.baseline)} test accuracy.`,
      );
    const positive = r.classes.indexOf("Ya");
    if (c.lab === "forest")
      next = t(
        p.balanced
          ? "Bandingkan dengan hasil saat penyeimbangan kelas dimatikan. Pertahankan jumlah pohon dan pembagian data yang sama.|Compare with class balancing turned off. Keep the tree count and data split fixed."
          : "Aktifkan penyeimbangan kelas agar contoh dari kelas yang jarang muncul mendapat bobot lebih besar. Pertahankan pembagian data yang sama.|Enable class balancing to give minority examples more weight. Keep the data split fixed.",
      );
    if (positive >= 0 && r.classes.length === 2) {
      const row = r.matrix[positive],
        total = row[0] + row[1];
      const cases =
        c.target === "Nonaktif 30 hari ke depan"
          ? t(
              "usaha yang tidak menerima pembayaran QRIS selama 30 hari berikutnya|businesses with no QRIS payments over the next 30 days",
            )
          : c.target === "Deposito"
            ? t(
                "nasabah yang membuka deposito|customers who opened a term deposit",
              )
            : t("kasus berlabel “Ya”|cases labeled “Ya”");
      conclusion += say(
        ` Dari ${total} ${cases}, model mengenali ${row[positive]} dan melewatkan ${total - row[positive]}.`,
        ` Of ${total} ${cases}, the model identified ${row[positive]} and missed ${total - row[positive]}.`,
      );
      if (total > row[positive])
        next += say(
          ` Periksa apakah jumlah kasus yang terlewat turun dari ${total - row[positive]} dan apakah prediksi “Ya” yang keliru bertambah dari ${r.matrix[1 - positive][positive]}.`,
          ` Check if missed cases fall below ${total - row[positive]} and whether false positives rise above ${r.matrix[1 - positive][positive]}.`,
        );
    }
    if (r.validationAccuracy?.length) {
      const last = r.validationAccuracy.at(-1)!;
      conclusion += say(
        ` Akurasi validasi pada epoch terakhir ${pct(last)}, sedangkan akurasi latih ${pct(r.train!)}.`,
        ` Final validation accuracy was ${pct(last)}, versus ${pct(r.train!)} for training.`,
      );
      next = t(
        "Gunakan kurva validasi untuk memilih jumlah epoch. Jika akurasi latih naik sementara validasi turun, coba kurangi epoch. Sisihkan data uji untuk evaluasi akhir.|Choose the epoch count using validation. If training accuracy rises while validation falls, try fewer epochs. Reserve the test set for final evaluation.",
      );
    }
    if (r.importance && Math.max(...r.importance) > 0) {
      const i = r.importance.indexOf(Math.max(...r.importance));
      conclusion += say(
        ` Fitur “${c.features[i]}” menyumbang bagian terbesar dalam pemisahan kelas di pohon (${pct(r.importance[i])}).`,
        ` “${c.features[i]}” contributed the largest share of impurity reduction across trees (${pct(r.importance[i])}).`,
      );
    }
  }
  return { conclusion, next };
}

export function Summary({
  c,
  lab,
  result,
}: {
  c: Config;
  lab: Lab;
  result: Outcome;
}) {
  const { conclusion, next } = explain(c, lab, result);
  if (!conclusion) return null;
  return (
    <div className="stack outcome">
      <section className="card pad">
        <h3>
          <ClipboardCheck />
          {t("Kesimpulan|Conclusion")}
        </h3>
        <p>{conclusion}</p>
      </section>
      <section className="card pad">
        <h3>
          <Lightbulb />
          {t("Rekomendasi|Recommendations")}
        </h3>
        <p>{next}</p>
      </section>
    </div>
  );
}
