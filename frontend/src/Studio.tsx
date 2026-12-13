import { useState } from "react";
import { DatasetStory } from "./DatasetStory";
import { UploadCloud, Copy, Trash2, Plus } from "lucide-react";
import { type DataSet, t, fmt, numeric, blank } from "./core";
export function Upload({
  limit,
  load,
}: {
  limit: number;
  load: (d: DataSet, name: string) => void;
}) {
  const [file, setFile] = useState<File>(),
    [sheets, list] = useState<string[]>([]),
    [error, fail] = useState(""),
    [progress, set] = useState(-1);
  function send(f: File, form: HTMLFormElement, index = 0) {
    setFile(f);
    fail("");
    if (f.size > limit * 1048576) {
      fail("size");
      return;
    }
    const body = new FormData(form);
    body.set("file", f);
    body.set("sheet", String(index));
    const req = new XMLHttpRequest();
    req.open("POST", "/api/upload");
    req.setRequestHeader("x-sandbox", "local");
    set(0);
    req.upload.onprogress = (e) => {
      if (e.lengthComputable) set((100 * e.loaded) / e.total);
    };
    req.onerror = () => {
      fail("network");
      set(-1);
    };
    req.onload = () => {
      set(-1);
      if (req.status !== 200) {
        fail(req.status === 413 ? "size" : "data");
        return;
      }
      const { rows, columns, sheets } = JSON.parse(req.responseText);
      list(sheets);
      load({ rows, columns }, f.name);
    };
    req.send(body);
  }
  return (
    <form
      className="card pad"
      onSubmit={(e) => {
        e.preventDefault();
        if (file)
          send(file, e.currentTarget, +e.currentTarget.sheet?.value || 0);
      }}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        const f = e.dataTransfer.files[0];
        if (f) send(f, e.currentTarget);
      }}
    >
      <label className="drop">
        <UploadCloud />
        {t(
          "Tarik berkas ke sini, atau klik untuk memilih berkas|Drag a file here, or click to choose one",
        )}
        <small>CSV · TSV · XLS · XLSX · JSON · {limit} MB</small>
        <input
          hidden
          type="file"
          accept=".csv,.tsv,.xlsx,.xls,.json"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) send(f, e.target.form!);
            e.target.value = "";
          }}
        />
      </label>
      <div className="row wrap">
        <label>
          {t("Pemisah antar kolom|Column separator")}
          <select name="delimiter">
            <option>,</option>
            <option>;</option>
            <option>|</option>
          </select>
        </label>
        <label>
          Encoding
          <select name="encoding">
            <option>utf-8-sig</option>
            <option>latin1</option>
          </select>
        </label>
        <label>
          {t("Baris pertama|First row")}
          <select name="header">
            <option value="true">{t("Nama kolom|Column names")}</option>
            <option value="false">{t("Data biasa|Regular data")}</option>
          </select>
        </label>
        {sheets.length > 1 && (
          <label>
            {t("Lembar|Sheet")}
            <select name="sheet">
              {sheets.map((v, i) => (
                <option key={i} value={i}>
                  {v}
                </option>
              ))}
            </select>
          </label>
        )}
        {file && (
          <button disabled={progress >= 0}>
            {t("Baca ulang berkas|Read again")} {file.name}
          </button>
        )}
      </div>
      {progress >= 0 && <progress max={100} value={progress} />}
      {error && <p role="alert">{t(error)}</p>}
    </form>
  );
}
export function Profile({ d, name }: { d: DataSet; name: string }) {
  const nums = numeric(d);
  return (
    <section className="card pad">
      <h3>{t("Profil dataset|Dataset profile")}</h3>
      <p>
        {d.rows.length} {t("baris|rows")} · {d.columns.length}{" "}
        {t("kolom|columns")} ·{" "}
        {d.rows.length - new Set(d.rows.map((r) => JSON.stringify(r))).size}{" "}
        {t("duplikat|duplicates")}
      </p>
      <DatasetStory name={name} d={d} />
      <div className="scroll">
        <table>
          <thead>
            <tr>
              {[
                "Kolom|Column",
                "Tipe|Type",
                "Kosong|Missing",
                "Nilai berbeda|Distinct values",
                "Min",
                "Q1",
                "Median",
                "Q3",
                "Max",
                "Rata-rata|Mean",
                "σ",
                "Pencilan|Outliers",
              ].map((s) => (
                <th key={s}>{t(s)}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {d.columns.map((c, i) => {
              const v = d.rows.map((r) => r[i]).filter((x) => !blank(x));
              const a = v.map(Number).sort((a, b) => a - b);
              const q = (p: number) => {
                const n = (a.length - 1) * p,
                  j = Math.floor(n);
                return a[j] + (a[Math.ceil(n)] - a[j]) * (n - j);
              };
              const avg = a.reduce((a, b) => a + b, 0) / a.length,
                margin = 1.5 * (q(0.75) - q(0.25));
              const type =
                v.length && v.every((x) => typeof x === "boolean")
                  ? "Boolean"
                  : nums.includes(c)
                    ? "Numerik|Numeric"
                    : v.length &&
                        v.every((x) => /^\d{4}-\d\d-\d\d/.test(String(x)))
                      ? "Tanggal|Date"
                      : "Kategori|Category";
              return (
                <tr key={c}>
                  <td>{c}</td>
                  <td>{t(type)}</td>
                  <td>{d.rows.length - v.length}</td>
                  <td>{new Set(v).size}</td>
                  {nums.includes(c) &&
                    [
                      a[0],
                      q(0.25),
                      q(0.5),
                      q(0.75),
                      a.at(-1)!,
                      avg,
                      Math.sqrt(
                        a.reduce((s, x) => s + (x - avg) ** 2, 0) / a.length,
                      ),
                      a.filter(
                        (n) => n < q(0.25) - margin || n > q(0.75) + margin,
                      ).length,
                    ].map((v, j) => <td key={j}>{fmt(v)}</td>)}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <small>
        {t(
          "Sel yang kosong perlu ditangani sebelum model dilatih. Q1, Median, dan Q3 membagi data yang sudah diurutkan menjadi empat bagian sama banyak. σ menunjukkan seberapa menyebar angka dari rata-ratanya. Pencilan adalah nilai yang jauh di luar kebanyakan data. Belum tentu salah, tetapi perlu dicek.|Empty cells need handling before the model is trained. Q1, Median, and Q3 split the sorted data into four equal parts. σ shows how spread out the numbers are around the average. Outliers are values far outside most of the data. They are not necessarily wrong, but worth checking.",
        )}
      </small>
    </section>
  );
}
export function Editor({
  d,
  edit,
}: {
  d: DataSet;
  edit: (d: DataSet) => void;
}) {
  const [page, go] = useState(0),
    [filter, search] = useState("");
  const ids = d.rows
    .map((_, i) => i)
    .filter((i) =>
      d.rows[i].join(" ").toLowerCase().includes(filter.toLowerCase()),
    );
  const start =
    Math.min(page, Math.max(0, Math.ceil(ids.length / 25) - 1)) * 25;
  function rename(j: number) {
    const name = prompt(
      t("Nama kolom unik|Unique column name"),
      d.columns[j] ?? "",
    )?.trim();
    if (!name || d.columns.includes(name)) return;
    const columns = d.columns.slice();
    columns[j] = name;
    edit({
      columns,
      rows: d.columns[j] ? d.rows : d.rows.map((r) => [...r, null]),
    });
  }
  return (
    <section className="card pad">
      <div className="row wrap">
        <input
          placeholder={t("Cari baris|Find rows")}
          value={filter}
          onChange={(e) => {
            search(e.target.value);
            go(0);
          }}
        />
        <button
          onClick={() => {
            edit({ ...d, rows: [...d.rows, d.columns.map(() => null)] });
            search("");
            go(Math.floor(d.rows.length / 25));
          }}
        >
          <Plus />
          {t("Baris|Row")}
        </button>
        <button onClick={() => rename(d.columns.length)}>
          <Plus />
          {t("Kolom|Column")}
        </button>
        <button
          onClick={() =>
            edit({
              ...d,
              rows: Array.from(
                new Map(d.rows.map((r) => [JSON.stringify(r), r])).values(),
              ),
            })
          }
        >
          {t("Hapus duplikat|Deduplicate")}
        </button>
      </div>
      <small>
        {t(
          "Klik sebuah sel untuk mengubah isinya, lalu tekan Enter. Klik nama kolom untuk menggantinya.|Click a cell to change its content, then press Enter. Click a column name to rename it.",
        )}
      </small>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              <th>#</th>
              {d.columns.map((c, j) => (
                <th key={c}>
                  <div className="row">
                    <button onClick={() => rename(j)}>{c}</button>
                    <button
                      title={t("Hapus kolom|Remove column")}
                      disabled={d.columns.length === 1}
                      onClick={() =>
                        edit({
                          columns: d.columns.filter((a) => a !== c),
                          rows: d.rows.map((r) => r.filter((_, k) => k !== j)),
                        })
                      }
                    >
                      <Trash2 />
                    </button>
                  </div>
                </th>
              ))}
              <th />
            </tr>
          </thead>
          <tbody>
            {ids.slice(start, start + 25).map((i) => (
              <tr key={i}>
                <td>{i + 1}</td>
                {d.rows[i].map((v, j) => (
                  <td key={j}>
                    <input
                      key={String(v)}
                      aria-label={d.columns[j] + " " + (i + 1)}
                      defaultValue={String(v ?? "")}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") e.currentTarget.blur();
                      }}
                      onBlur={(e) => {
                        if (e.target.value !== String(v ?? "")) {
                          const rows = d.rows.slice();
                          rows[i] = rows[i].slice();
                          rows[i][j] = e.target.value || null;
                          edit({ ...d, rows });
                        }
                      }}
                    />
                  </td>
                ))}
                <td>
                  <div className="row">
                    <button
                      title={t("Salin|Copy")}
                      onClick={() =>
                        edit({ ...d, rows: [...d.rows, d.rows[i]] })
                      }
                    >
                      <Copy />
                    </button>
                    <button
                      title={t("Hapus|Delete")}
                      onClick={() =>
                        edit({ ...d, rows: d.rows.filter((_, k) => k !== i) })
                      }
                    >
                      <Trash2 />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="row">
        <button disabled={!start} onClick={() => go(start / 25 - 1)}>
          ←
        </button>
        {ids.length ? start + 1 : 0}–{Math.min(ids.length, start + 25)} /{" "}
        {ids.length}
        <button
          disabled={start + 25 >= ids.length}
          onClick={() => go(start / 25 + 1)}
        >
          →
        </button>
      </div>
    </section>
  );
}
