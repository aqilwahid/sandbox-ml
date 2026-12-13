import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { set, values, del } from "idb-keyval";
import {
  PanelLeft,
  Landmark,
  Home,
  Map,
  Database,
  Workflow,
  Boxes,
  Gamepad2,
  ChartNoAxesCombined,
  BrainCircuit,
  History,
  BookOpen,
  Settings,
  ChevronRight,
  ChevronDown,
  Globe,
  Moon,
  Sun,
  Save,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Undo2,
  Redo2,
  Table2,
  ChartScatter,
  ClipboardCheck,
  GraduationCap,
  FlaskConical,
  Trash2,
  Upload,
  BookOpenText,
  Check,
  ArrowRight,
} from "lucide-react";
import {
  type Config,
  type DataSet,
  type Run,
  type Library,
  t,
  fmt,
  lang,
  language,
  api,
  defaults,
  numeric,
  terms,
} from "./core";
import { Profile, Editor, Upload as ImportData } from "./Studio";
import { Chart } from "./Chart";
import { TheoryDiagram } from "./TheoryDiagram";
import { Summary } from "./Summary";
import { SulutGoCase } from "./SulutGoCase";
import { BankCase, Importance } from "./BankCase";
import "@fontsource-variable/dm-sans";
import "./style.css";
const root = createRoot(document.getElementById("root")!);
const titles: Record<string, string> = {
  classification: "Klasifikasi|Classification",
  home: "Beranda|Home",
  road: "Peta Pembelajaran|Learning Path",
  studio: "Studio Dataset",
  lab: "Laboratorium|Laboratory",
  history: "Riwayat Eksperimen|Experiment History",
  guide: "Ensiklopedia|Encyclopedia",
  terms: "Glosarium|Glossary",
  settings: "Pengaturan|Settings",
};
const groups: [string, typeof Home, string[]][] = [
  [
    "Supervised Learning",
    Workflow,
    ["logistic", "knn", "tree", "forest", "linear"],
  ],
  ["Unsupervised Learning", Boxes, ["means", "pca"]],
  ["Reinforcement Learning", Gamepad2, ["q"]],
  ["Time Series", ChartNoAxesCombined, ["ma"]],
  ["Deep Learning", BrainCircuit, ["mlp"]],
];
const groupHints = [
  "Model belajar dari contoh yang sudah punya jawaban, lalu menebak jawaban untuk data baru.|The model learns from examples that already have answers, then guesses answers for new data.",
  "Model mencari pola atau kelompok sendiri dari data yang belum punya jawaban.|The model finds patterns or groups by itself in data that has no answers.",
  "Agen belajar lewat coba-coba, dengan hadiah untuk pilihan yang bagus.|An agent learns by trial and error, with rewards for good choices.",
  "Data yang dicatat berurutan menurut waktu, misalnya penjualan tiap bulan.|Data recorded in time order, such as monthly sales.",
  "Jaringan saraf tiruan yang bisa mempelajari pola yang rumit.|Artificial neural networks that can learn complicated patterns.",
];
const modeHint =
  "Mode terpandu membantu membaca hasil. Mode eksperimen lebih ringkas. Mode lanjutan menampilkan rumus, pengaturan tambahan, dan unduhan skrip Python.|Guided mode helps interpret results. Playground mode is more compact. Advanced mode shows formulas, extra settings, and a Python script download.";
const modes = [
  "Mode Terpandu|Guided Mode",
  "Mode Eksperimen|Playground Mode",
  "Mode Lanjutan|Advanced Mode",
];
function App({ lib, initial }: { lib: Library; initial: DataSet }) {
  const [locale, setLocale] = useState(lang),
    [dark, theme] = useState(localStorage.theme === "dark");
  const [menu, toggle] = useState(innerWidth > 1100),
    [groupsOpen, open] = useState([1]);
  const [page, show] = useState("lab"),
    [tab, select] = useState(0),
    [mode, setMode] = useState(0);
  const [name, rename] = useState("blobs"),
    [versions, store] = useState([initial]),
    [index, go] = useState(0),
    [base, offset] = useState(0);
  const d = versions[index],
    nums = numeric(d);
  const [c, configure] = useState(() => defaults("means", lib.labs.means, d)),
    [response, result] = useState<any>(),
    [busy, wait] = useState(false),
    [err, fail] = useState(""),
    [runs, history] = useState<Run[]>([]),
    [saved, mark] = useState(false),
    [retry, rerun] = useState(0),
    [query, search] = useState("");
  const key = c.lab,
    lab = lib.labs[key],
    rl = key === "q",
    ma = key === "ma",
    version = index ? index + base : 0;
  const r =
    response?.data === d && response.config === c ? response.output : null;
  const active = groups.findIndex((g) => g[2].includes(key));
  function nav(p: string) {
    show(p);
    search("");
    if (innerWidth <= 1100) toggle(false);
    window.scrollTo(0, 0);
  }
  function replace(data: DataSet, n: string, k = key) {
    rename(n);
    store([data]);
    go(0);
    offset(0);
    configure(defaults(k, lib.labs[k], data));
  }
  async function sample(n: string, k = key) {
    try {
      replace(await api("sample/" + n), n, k);
    } catch {
      fail("network");
    }
  }
  function launch(k: string, current = false) {
    if (
      !current &&
      !(
        ["sulutgo", "bank"].includes(name) &&
        ["classification", "deep"].includes(lib.labs[k].task)
      ) &&
      lib.labs[k].sample &&
      !index &&
      Object.hasOwn(lib.samples, name) &&
      name !== lib.labs[k].sample
    )
      sample(lib.labs[k].sample, k);
    else configure(defaults(k, lib.labs[k], d));
    open([groups.findIndex((g) => g[2].includes(k))]);
    select(0);
    nav("lab");
  }
  async function banking() {
    if (name === "sulutgo") return launch("forest", true);
    await sample("sulutgo", "forest");
    open([0]);
    select(0);
    nav("lab");
  }
  function edit(next: DataSet) {
    if (ma && next.rows.length !== d.rows.length) update({ start: 0, stop: 0 });
    store([...versions.slice(0, index + 1), next]);
    go(index + 1);
    if (d.columns.join() !== next.columns.join())
      configure(defaults(key, lab, next));
  }
  function update(changes: Partial<Config>) {
    configure({ ...c, ...changes });
  }
  useEffect(() => {
    document.documentElement.dataset.theme = localStorage.theme = dark
      ? "dark"
      : "light";
    language(locale);
  }, [dark, locale]);
  useEffect(() => {
    values<Run>()
      .then((a) => history(a.sort((a, b) => b.date - a.date)))
      .catch(() => fail("storage"));
  }, []);
  useEffect(() => {
    let valid = true;
    mark(false);
    fail("");
    wait(true);
    result(null);
    const id = setTimeout(
      () =>
        api("train", { ...c, ...(rl ? { rows: [], columns: ["x"] } : d) })
          .then((data) => {
            if (valid) result({ data: d, config: c, output: data });
          })
          .catch((e) => {
            if (valid)
              fail(Object.hasOwn(terms, e.message) ? e.message : "network");
          })
          .finally(() => {
            if (valid) wait(false);
          }),
      160,
    );
    return () => {
      valid = false;
      clearTimeout(id);
    };
  }, [d, c, retry]);
  async function save() {
    const run = {
      name: rl ? "blobs" : name,
      data: rl ? initial : d,
      original: rl ? initial : versions[0],
      version: rl ? 0 : version,
      config: c,
      result: r,
      date: Date.now(),
    };
    try {
      await set(run.date, run);
      history([run, ...runs]);
      mark(true);
    } catch {
      fail("storage");
    }
  }
  async function python() {
    const payload = { ...c, ...(rl ? { rows: [], columns: ["x"] } : d) };
    const encoded = await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result).split(",")[1]);
      reader.readAsDataURL(new Blob([JSON.stringify(payload)]));
    });
    const script = [
      "# Sandbox ML · " + lab.name,
      "from base64 import b64decode",
      "from backend.main import Experiment",
      "from backend.engine import train",
      "from threadpoolctl import threadpool_limits",
      "request = Experiment.model_validate_json(b64decode('" + encoded + "'))",
      "with threadpool_limits(1):",
      "    print(train(request)['metrics'])",
    ].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([script], { type: "text/plain" }));
    a.download = "sandbox_" + key + ".py";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  function restore(a: Run) {
    store(a.version ? [a.original, a.data] : [a.original]);
    offset(Math.max(0, a.version - 1));
    go(a.version ? 1 : 0);
    rename(a.name);
    configure(a.config);
    select(0);
    nav("lab");
    open([groups.findIndex((g) => g[2].includes(a.config.lab))]);
  }
  const link = (p: string, Icon: typeof Home) => (
    <button className={page === p ? "active" : ""} onClick={() => nav(p)}>
      <Icon />
      {t(titles[p])}
    </button>
  );
  const switchLang = (v: string) => {
    language(v);
    setLocale(v);
  };
  const isCategorical = d.columns.some((_, i) => {
    const n = new Set(d.rows.map((row) => row[i])).size;
    return n > 1 && n <= 12;
  });
  const picker = (
    <select
      aria-label="Dataset"
      value={name}
      onChange={(e) =>
        e.target.value === "upload" ? nav("studio") : sample(e.target.value)
      }
    >
      {!Object.hasOwn(lib.samples, name) && <option>{name}</option>}
      {Object.keys(lib.samples).map((n) => (
        <option key={n} value={n}>
          {t(n)}
        </option>
      ))}
      <option value="upload">{t("Unggah dataset…|Upload dataset…")}</option>
    </select>
  );
  const undo = (
    <div className="row wrap">
      <strong>
        {t(name)} · v{version + 1}
      </strong>
      <button
        title={t("Urungkan|Undo")}
        disabled={!index}
        onClick={() => go(index - 1)}
      >
        <Undo2 />
      </button>
      <button
        title={t("Ulangi|Redo")}
        disabled={index === versions.length - 1}
        onClick={() => go(index + 1)}
      >
        <Redo2 />
      </button>
      <button
        disabled={!index}
        onClick={() => {
          go(0);
          configure(defaults(key, lab, versions[0]));
        }}
      >
        <RotateCcw />
        {t("Data asli|Original data")}
      </button>
    </div>
  );
  const training = (
    <button
      className="primary"
      disabled={busy}
      onClick={() => {
        rerun(retry + 1);
        if (tab !== 3) select(0);
      }}
    >
      <Play fill="currentColor" />
      {t(
        busy
          ? "Menghitung…|Computing…"
          : rl
            ? "Jalankan simulasi|Run simulation"
            : "Jalankan model|Run model",
      )}
    </button>
  );
  const settings = (
    <>
      <button onClick={() => theme(!dark)} title={t("Tema|Theme")}>
        {dark ? <Sun /> : <Moon />}
      </button>
      <button onClick={() => switchLang(locale === "id" ? "en" : "id")}>
        <Globe />
        {locale.toUpperCase()}
      </button>
    </>
  );
  return (
    <div className={menu ? "app menu" : "app"}>
      {menu && (
        <>
          <div className="shade" onClick={() => toggle(false)} />
          <aside>
            <div className="brand">
              <svg width="33" height="36" viewBox="0 0 34 36">
                <path fill="#2766eb" d="M17 1 33 10 17 19 1 10Z" />
                <path fill="#1743bb" d="M1 14 15 22V35L1 27Z" />
                <path fill="#599cff" d="M33 14 19 22V35L33 27Z" />
              </svg>
              Sandbox <em>ML</em>
            </div>
            <nav>
              {link("home", Home)}
              {link("road", Map)}
              {link("studio", Database)}
              <button
                onClick={banking}
                className={
                  page === "lab" && name === "sulutgo" && !rl ? "active" : ""
                }
              >
                <Landmark />
                {t("Kasus Bank SulutGo|Bank SulutGo Case")}
              </button>
              <h5>{t("Laboratorium|Laboratories")}</h5>
              {groups.map(([name, Icon, keys], i) => (
                <div key={i}>
                  <button
                    className={page === "lab" && active === i ? "parent" : ""}
                    title={t(groupHints[i])}
                    onClick={() =>
                      open(
                        groupsOpen.includes(i)
                          ? groupsOpen.filter((j) => j !== i)
                          : [...groupsOpen, i],
                      )
                    }
                  >
                    <Icon />
                    {name}
                    {groupsOpen.includes(i) ? (
                      <ChevronDown />
                    ) : (
                      <ChevronRight />
                    )}
                  </button>
                  {groupsOpen.includes(i) && (
                    <div className="sub">
                      {i === 0 && (
                        <button
                          className={
                            page === "classification" ? "active" : "parent"
                          }
                          onClick={() => nav("classification")}
                        >
                          {t("classification")}
                          <ChevronRight />
                        </button>
                      )}
                      {keys.map((k) => (
                        <button
                          key={k}
                          className={
                            page === "lab" && key === k ? "active" : ""
                          }
                          onClick={() => launch(k)}
                        >
                          {k === "means"
                            ? "K-Means"
                            : k === "linear"
                              ? t("Regresi · Linear|Linear Regression")
                              : k === "pca"
                                ? "PCA"
                                : k === "q"
                                  ? "Grid World"
                                  : lib.labs[k].name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              <h5>{t("Ruang belajar|Learning space")}</h5>
              {link("history", History)}
              {link("guide", BookOpenText)}
              {link("terms", BookOpen)}
            </nav>
            <div className="bottom">{link("settings", Settings)}</div>
          </aside>
        </>
      )}
      <main>
        <header className="row spread">
          <div className="row crumb">
            <button
              title={t("Navigasi|Navigation")}
              onClick={() => toggle(!menu)}
            >
              <PanelLeft />
            </button>
            <span>{t(titles[page])}</span>
            {page === "lab" && (
              <>
                <ChevronRight />
                <span>{groups[active][0]}</span>
                <ChevronRight />
                <strong>{key === "means" ? "K-Means" : t(lab.task)}</strong>
              </>
            )}
          </div>
          <div className="row options">
            <label className="row" title={t(modeHint)}>
              <GraduationCap />
              <select
                aria-label="Mode"
                value={mode}
                onChange={(e) => setMode(+e.target.value)}
              >
                {modes.map((m, i) => (
                  <option value={i} key={i}>
                    {t(m)}
                  </option>
                ))}
              </select>
            </label>
            {settings}
          </div>
        </header>
        <article>
          <div className="row spread title">
            <div>
              <div className="row wrap">
                <h1>{page === "lab" ? lab.name : t(titles[page])}</h1>
                {page === "lab" && <span className="badge">{t(lab.task)}</span>}
              </div>
              {page === "lab" && <p>{t(lab.about)}</p>}
            </div>
            {page === "lab" && (
              <div className="row actions">
                <button disabled={!r || busy || saved} onClick={save}>
                  {saved ? <Check /> : <Save />}
                  {t(saved ? "Tersimpan|Saved" : "Simpan|Save")}
                </button>
                {training}
              </div>
            )}
          </div>
          {err &&
            (page === "lab" || err === "storage" || err === "network") && (
              <p role="alert">{t(err)}</p>
            )}
          {page === "classification" && (
            <div className="stack">
              <p>
                {t(
                  "Klasifikasi memprediksi kategori dari contoh yang sudah berlabel. Pilih model untuk mencoba data bunga Iris atau pilih simulasi QRIS Bank SulutGo untuk membandingkan empat model.|Classification predicts categories from labeled examples. Try an Iris model or use the Bank SulutGo QRIS simulation to compare four models.",
                )}
              </p>
              <SulutGoCase open={banking} />
              <div className="compare">
                {groups[0][2]
                  .filter((k) => lib.labs[k].task === "classification")
                  .map((k) => (
                    <section key={k} className="card pad">
                      <h3>{lib.labs[k].name}</h3>
                      <p>{t(lib.labs[k].about)}</p>
                      <div className="row wrap">
                        <button
                          onClick={async () => {
                            await sample("iris", k);
                            select(0);
                            nav("lab");
                          }}
                        >
                          Iris <ArrowRight />
                        </button>
                        <button
                          onClick={async () => {
                            if (name === "sulutgo") return launch(k, true);
                            await sample("sulutgo", k);
                            select(0);
                            nav("lab");
                          }}
                        >
                          QRIS SulutGo <ArrowRight />
                        </button>
                      </div>
                    </section>
                  ))}
              </div>
            </div>
          )}
          {page === "lab" && (
            <div className="workspace">
              <div className="stack">
                <div className="tabs row">
                  {[ChartScatter, Table2, BookOpen, ClipboardCheck].map(
                    (Icon, i) =>
                      rl && i === 1 ? null : (
                        <button
                          key={i}
                          className={tab === i ? "chosen" : ""}
                          onClick={() => select(i)}
                        >
                          <Icon />
                          {t(
                            [
                              "Visualisasi|Visualization",
                              "Data",
                              "Teori|Theory",
                              "Kesimpulan|Conclusion",
                            ][i],
                          )}
                        </button>
                      ),
                  )}
                </div>
                {(tab === 0 || tab === 3) && (
                  <>
                    {r ? (
                      tab === 3 ? (
                        <Summary c={c} lab={lab} result={r} />
                      ) : (
                        <>
                          {!r.loss &&
                            name === "bank" &&
                            c.target === "Deposito" &&
                            r.classes && <BankCase data={d} result={r} />}
                          {!r.loss &&
                            name === "sulutgo" &&
                            c.target === "Nonaktif 30 hari ke depan" &&
                            r.classes && (
                              <SulutGoCase run={{ data: d, result: r }} />
                            )}
                          {r.importance && (
                            <Importance
                              values={r.importance}
                              names={c.features}
                            />
                          )}
                          {(!r.importance || c.features.length === 2) && (
                            <Chart
                              original={versions[0]}
                              data={d}
                              r={r}
                              c={c}
                              edit={edit}
                              update={update}
                            />
                          )}
                          {r.loss &&
                            name === "bank" &&
                            c.target === "Deposito" && (
                              <BankCase data={d} result={r} />
                            )}
                          {r.loss &&
                            name === "sulutgo" &&
                            c.target === "Nonaktif 30 hari ke depan" && (
                              <SulutGoCase run={{ data: d, result: r }} />
                            )}
                          <Results r={r} />
                          <Summary c={c} lab={lab} result={r} />
                        </>
                      )
                    ) : (
                      <section className="card pad">
                        {busy
                          ? t("Menghitung model…|Computing model…")
                          : t(
                              "Model belum bisa dijalankan. Baca pesan di atas, atau coba dataset contoh yang cocok dengan model ini:|The model can't run yet. Read the message above, or try a sample dataset that suits this model:",
                            )}{" "}
                        {!busy && !rl && (
                          <button onClick={() => sample(lab.sample)}>
                            {t(lab.sample)}
                          </button>
                        )}
                      </section>
                    )}
                  </>
                )}
                {tab === 1 && (
                  <>
                    {undo}
                    <Editor d={d} edit={edit} />
                    <Profile d={d} name={name} />
                  </>
                )}
                {(tab === 2 || mode === 2) && (
                  <div className="card pad">
                    <h3>{lab.name}</h3>
                    <p>{t(lab.about)}</p>
                    {tab === 2 && <TheoryDiagram model={key} />}
                    <pre>{lab.formula}</pre>
                    {Object.values(lab.params).map((s) => (
                      <p key={s.name}>
                        {t(s.name)} · {fmt(s.min)}–{fmt(s.max)} (
                        {t("bawaan|default")} {fmt(s.default)})
                        <small>{t(s.help)}</small>
                      </p>
                    ))}
                    {key === "logistic" && <p>{t("C")}</p>}
                    {mode === 2 && (
                      <>
                        <pre>{JSON.stringify(c, null, 2)}</pre>
                        <button disabled={!r} onClick={python}>
                          {t("Unduh skrip Python|Download Python script")}
                        </button>
                        <small>
                          {t(
                            "Skrip ini sudah berisi data eksperimen kamu. Simpan di folder utama proyek, lalu jalankan dengan Python milik proyek ini.|This script already contains your experiment data. Save it in the project's main folder, then run it with this project's Python.",
                          )}
                        </small>
                      </>
                    )}
                  </div>
                )}
              </div>
              <section className="card config">
                <div className="row spread">
                  <h3>
                    <SlidersHorizontal />
                    {t("Pengaturan model|Model settings")}
                  </h3>
                  <button
                    title={t("Kembalikan pengaturan awal|Reset to defaults")}
                    onClick={() => configure(defaults(key, lab, d))}
                  >
                    <RotateCcw />
                  </button>
                </div>
                {!rl && (
                  <div className="source">
                    <label>Dataset{picker}</label>
                    <small>
                      {d.rows.length} {t("baris|rows")} · {d.columns.length}{" "}
                      {t("kolom|columns")} · v{version + 1}
                    </small>
                    {lab.target && (
                      <label>
                        {t(
                          "Target (yang ingin ditebak)|Target (what to guess)",
                        )}
                        <select
                          value={c.target}
                          onChange={(e) =>
                            update({
                              target: e.target.value,
                              features: c.features.filter(
                                (f) => f !== e.target.value,
                              ),
                            })
                          }
                        >
                          {d.columns.map((n) => (
                            <option key={n}>{n}</option>
                          ))}
                        </select>
                        <small>{t("Target")}</small>
                      </label>
                    )}
                    {ma ? (
                      <>
                        <label>
                          {t("Tanggal|Date")}
                          <select
                            value={c.time}
                            onChange={(e) => update({ time: e.target.value })}
                          >
                            <option value="">
                              {t("Urutan baris|Row order")}
                            </option>
                            {d.columns.map((n) => (
                              <option key={n}>{n}</option>
                            ))}
                          </select>
                          <small>
                            {t(
                              "Pakai data yang urut dari periode paling lama, dengan jarak waktu yang sama (misalnya tiap bulan).|Use data ordered from the oldest period, with equal gaps in time (for example, every month).",
                            )}
                          </small>
                        </label>
                        <label>
                          {t("Awal rentang|Range start")} · {c.start + 1}
                          <input
                            type="range"
                            min={1}
                            max={Math.max(1, (c.stop || d.rows.length) - 5)}
                            value={c.start + 1}
                            onChange={(e) =>
                              update({ start: +e.target.value - 1 })
                            }
                          />
                        </label>
                        <label>
                          {t("Akhir rentang|Range end")} ·{" "}
                          {c.stop || d.rows.length}
                          <input
                            type="range"
                            min={c.start + 6}
                            max={d.rows.length}
                            value={c.stop || d.rows.length}
                            onChange={(e) =>
                              update({
                                stop:
                                  +e.target.value === d.rows.length
                                    ? 0
                                    : +e.target.value,
                              })
                            }
                          />
                          <small>
                            {t(
                              "Pilih minimal enam periode. Bagian paling akhir dari rentang ini dipakai untuk menguji ramalan.|Pick at least six periods. The last part of the range is used to test the forecast.",
                            )}
                          </small>
                        </label>
                      </>
                    ) : (
                      <details open={!!err}>
                        <summary>
                          {t("Fitur (bahan untuk menebak)|Features (inputs)")} ·{" "}
                          {c.features.join(", ") || "—"}
                        </summary>
                        <small>{t("Feature")}</small>
                        {nums
                          .filter((n) => n !== c.target)
                          .map((n) => (
                            <label className="row" key={n}>
                              <input
                                type="checkbox"
                                checked={c.features.includes(n)}
                                onChange={(e) =>
                                  update({
                                    features: e.target.checked
                                      ? [...c.features, n]
                                      : c.features.filter((x) => x !== n),
                                  })
                                }
                              />
                              {n}
                            </label>
                          ))}
                      </details>
                    )}
                  </div>
                )}
                {Object.entries(lab.params).map(([k, s]) => (
                  <label key={k}>
                    <div className="row spread">
                      {t(s.name)}
                      <input
                        type="number"
                        min={s.min}
                        max={s.max}
                        step={s.step}
                        value={c.params[k]}
                        onChange={(e) =>
                          update({
                            params: { ...c.params, [k]: +e.target.value },
                          })
                        }
                      />
                    </div>
                    {k !== "seed" && (
                      <input
                        aria-label={t(s.name)}
                        type="range"
                        min={s.min}
                        max={s.max}
                        step={s.step}
                        value={c.params[k]}
                        onChange={(e) =>
                          update({
                            params: { ...c.params, [k]: +e.target.value },
                          })
                        }
                      />
                    )}
                    <small>{t(s.help)}</small>
                    {k === "C" &&
                      c.params.C >= s.min &&
                      c.params.C <= s.max && (
                        <small className="c-feedback" aria-live="polite">
                          <strong>C = {fmt(c.params.C)}</strong>
                          {" · "}
                          {t(
                            c.params.C < s.default
                              ? "Penalti lebih kuat daripada nilai bawaan. Periksa apakah model mulai melewatkan pola.|Stronger penalty than the default. Check whether the model misses patterns."
                              : c.params.C > s.default
                                ? "Penalti lebih lemah daripada nilai bawaan. Perhatikan risiko overfitting.|Weaker penalty than the default. Watch for overfitting."
                                : "Nilai bawaan. Coba 0,1 dan 10 untuk membandingkan pengaruhnya.|Default value. Try 0.1 and 10 to compare their effects.",
                          )}
                        </small>
                      )}
                  </label>
                ))}
                {key === "means" && (
                  <label>
                    {t(
                      "Cara menentukan pusat awal|How starting centers are chosen",
                    )}
                    <select
                      value={c.init}
                      onChange={(e) => update({ init: e.target.value })}
                    >
                      <option value="k-means++">K-Means++</option>
                      <option value="random">{t("Acak|Random")}</option>
                    </select>
                    <small>
                      {t(
                        "K-Means++ memilih pusat awal yang saling berjauhan, jadi hasilnya biasanya lebih stabil. Acak memilih titik sembarang.|K-Means++ picks starting centers that are far apart, so results are usually steadier. Random picks any points.",
                      )}
                    </small>
                  </label>
                )}
                {!rl && !ma && (
                  <details open={mode === 2 || err === "missing"}>
                    <summary>{t("Persiapan data|Data preparation")}</summary>
                    <label>
                      {t("Samakan skala angka|Even out number scales")}
                      <select
                        value={c.scale}
                        onChange={(e) => update({ scale: e.target.value })}
                      >
                        <option value="off">
                          {t("Tidak diubah|Leave as is")}
                        </option>
                        <option value="standard">StandardScaler</option>
                        <option value="minmax">Min-Max</option>
                        <option value="robust">RobustScaler</option>
                      </select>
                      <small>
                        {t(
                          "Menyamakan rentang angka antar kolom supaya kolom berangka besar tidak mendominasi. Standard: memakai rata-rata dan sebaran. Min-Max: mengubah semua angka ke rentang 0–1. Robust: tidak mudah terganggu nilai yang ekstrem (pencilan).|Evens out the range of numbers across columns so columns with big numbers don't dominate. Standard: uses the average and spread. Min-Max: squeezes every number into 0–1. Robust: not easily thrown off by extreme values (outliers).",
                        )}
                      </small>
                    </label>
                    <label>
                      {t("Isi sel yang kosong|Fill empty cells")}
                      <select
                        value={c.impute}
                        onChange={(e) => update({ impute: e.target.value })}
                      >
                        <option value="off">
                          {t(
                            "Jangan isi (tolak data kosong)|Don't fill (reject empty data)",
                          )}
                        </option>
                        <option value="mean">{t("Rata-rata|Average")}</option>
                        <option value="median">
                          {t("Nilai tengah (median)|Middle value (median)")}
                        </option>
                        <option value="most_frequent">
                          {t(
                            "Nilai yang paling sering muncul|Most frequent value",
                          )}
                        </option>
                      </select>
                      <small>
                        {t(
                          "Sel yang kosong diisi dengan angka yang dihitung dari data latih. Nilai tengah lebih aman kalau ada nilai yang ekstrem.|Empty cells are filled with a number worked out from the training data. The middle value is safer when some values are extreme.",
                        )}
                      </small>
                    </label>
                    {r?.scaled && (
                      <pre>
                        {r.scaled
                          .map(
                            (row: number[], i: number) =>
                              r.raw[i].map(fmt).join(" / ") +
                              " → " +
                              row.map(fmt).join(" / "),
                          )
                          .join("\n")}
                      </pre>
                    )}
                  </details>
                )}
              </section>
            </div>
          )}
          {page === "studio" && (
            <div className="stack">
              <ImportData
                limit={lib.limit}
                load={(data, n) => replace(data, n)}
              />
              <div className="row spread wrap">
                <div>{picker}</div>
                {undo}
              </div>
              <Profile d={d} name={name} />
              <div className="card pad">
                <h3>
                  {t(
                    "Mau mencoba apa dengan data ini?|What would you like to try with this data?",
                  )}
                </h3>
                <p>
                  {t(
                    "Klasifikasi untuk menebak kategori, regresi untuk menebak angka, dan clustering untuk menemukan kelompok dalam data yang belum punya label. Kalau datanya berurutan menurut waktu, coba Moving Average.|Classification guesses categories, regression guesses numbers, and clustering finds groups in data that has no labels. If your data is in time order, try Moving Average.",
                  )}
                </p>
                <p>
                  <strong>
                    {t(
                      nums.length === 0
                        ? "Data ini belum punya kolom angka. Tambahkan minimal satu kolom angka untuk memulai.|This data has no number columns yet. Add at least one number column to begin."
                        : isCategorical
                          ? "Ada kolom yang isinya hanya beberapa macam nilai. Kalau itu adalah kategori, coba klasifikasi.|One column has only a few different values. If those are categories, try classification."
                          : nums.length > 1
                            ? "Ada beberapa kolom angka. Coba clustering untuk melihat kelompok, atau regresi untuk menebak sebuah angka.|There are several number columns. Try clustering to see groups, or regression to guess a number."
                            : "Kalau barisnya berurutan menurut waktu, coba peramalan dengan Moving Average.|If the rows are in time order, try forecasting with Moving Average.",
                    )}
                  </strong>
                </p>
                <div className="row wrap">
                  {Object.entries(lib.labs)
                    .filter(([k]) => k !== "q")
                    .map(([k, a]) => (
                      <button
                        key={k}
                        disabled={
                          nums.length <
                            (k === "pca" || k === "linear" ? 2 : 1) ||
                          (!isCategorical &&
                            ["classification", "deep"].includes(a.task))
                        }
                        onClick={() => launch(k, true)}
                      >
                        {a.name}
                        <ArrowRight />
                      </button>
                    ))}
                </div>
                <small>
                  {t(
                    "Model butuh kolom angka. PCA dan regresi butuh minimal dua kolom angka. Klasifikasi butuh 2–12 kategori. Ini baru saran awal, jadi cek lagi target dan jumlah data di laboratorium.|Models need number columns. PCA and regression need at least two number columns. Classification needs 2–12 categories. This is only a first suggestion, so check the target and the amount of data in the lab.",
                  )}
                </small>
              </div>
              <Editor d={d} edit={edit} />
            </div>
          )}
          {page === "settings" && (
            <section className="card pad">
              <div className="row">
                {settings} {t("Tema dan bahasa|Theme and language")}
              </div>
              <p>
                {t(
                  "Eksperimen yang kamu simpan hanya ada di peramban (browser) ini. Untuk menghapusnya, buka Riwayat Eksperimen.|Experiments you save stay only in this browser. To delete them, open Experiment History.",
                )}
              </p>
            </section>
          )}
          {page === "home" && (
            <div className="stack">
              <SulutGoCase open={banking} />
              <p>
                {t(
                  "Selamat datang! Sandbox ML adalah tempat bermain dengan machine learning, yaitu cara komputer belajar dari data. Pilih satu model di menu kiri, ubah pengaturannya, dan lihat hasilnya berubah langsung. Bingung mulai dari mana? Buka Peta Pembelajaran.|Welcome! Sandbox ML is a place to play with machine learning, which is how computers learn from data. Pick a model in the left menu, change its settings, and watch the results change right away. Not sure where to start? Open the Learning Path.",
                )}
              </p>
              <div className="row wrap">
                <button className="primary" onClick={() => nav("studio")}>
                  <Upload />
                  {t("Unggah dataset|Upload dataset")}
                </button>
                <button onClick={() => nav("lab")}>
                  <FlaskConical />
                  {lab.name}
                </button>
              </div>
              <section className="card pad">
                <h3>{t("Pustaka dataset|Dataset library")}</h3>
                {Object.entries(lib.samples).map(([n, [a, b]]) => (
                  <p key={n}>
                    <button
                      onClick={() => {
                        sample(n);
                        nav("studio");
                      }}
                    >
                      {t(n)} · {a} × {b}
                      <ArrowRight />
                    </button>
                  </p>
                ))}
                <small>
                  {t(
                    "Data buatan dibuat oleh Sandbox ML (lisensi MIT). Contoh lainnya berasal dari scikit-learn. Sumber dan lisensinya ada di dokumentasi dataset.|Synthetic data was made by Sandbox ML (MIT license). The other samples come from scikit-learn. Their sources and licenses are in the dataset documentation.",
                  )}
                </small>
              </section>
            </div>
          )}
          {page === "history" && (
            <>
              <p>
                {t(
                  "Bandingkan hasil eksperimen yang sudah kamu simpan. Supaya adil, bandingkan yang memakai data dan porsi data uji yang sama. Tombol Pulihkan membuka kembali eksperimen itu dan menjalankan ulang modelnya.|Compare the experiments you've saved. To keep it fair, compare ones that use the same data and the same test data share. The Restore button reopens an experiment and runs its model again.",
                )}
              </p>
              {!runs.length && (
                <p>
                  {t(
                    "Belum ada eksperimen tersimpan. Tekan Simpan di laboratorium untuk menyimpan hasil.|No saved experiments yet. Press Save in a lab to keep a result.",
                  )}
                </p>
              )}
              <div className="compare">
                {runs.map((a) => (
                  <section key={a.date} className="card pad">
                    <h3>{lib.labs[a.config.lab].name}</h3>
                    <p>
                      {a.config.lab !== "q" &&
                        t(a.name) + " v" + (a.version + 1)}{" "}
                      · {new Date(a.date).toLocaleString(locale)}
                    </p>
                    {Object.entries(a.result.metrics).map(([k, v]) => (
                      <strong key={k}>
                        {k} {fmt(v as number)}　
                      </strong>
                    ))}
                    <pre>{JSON.stringify(a.config, null, 2)}</pre>
                    <div className="row">
                      <button onClick={() => restore(a)}>
                        {t("Pulihkan|Restore")}
                      </button>
                      <button
                        title={t("Hapus|Delete")}
                        onClick={async () => {
                          try {
                            await del(a.date);
                            history(runs.filter((x) => x !== a));
                          } catch {
                            fail("storage");
                          }
                        }}
                      >
                        <Trash2 />
                      </button>
                    </div>
                  </section>
                ))}
              </div>
            </>
          )}
          {["guide", "terms", "road"].includes(page) && (
            <div className="stack">
              {page !== "road" && (
                <input
                  placeholder={t("Cari…|Search…")}
                  value={query}
                  onChange={(e) => search(e.target.value)}
                />
              )}
              {page === "terms" ? (
                Object.entries(terms)
                  .slice(Object.keys(terms).indexOf("Inertia"))
                  .map(([n, s]) => [
                    n === "C"
                      ? "C · Logistic Regression"
                      : n.includes("|")
                        ? t(n)
                        : n,
                    s,
                  ])
                  .filter(([n, s]) => {
                    const q = query.trim().toLowerCase();
                    return (
                      n.toLowerCase().includes(q) ||
                      (q.length > 1 && t(s).toLowerCase().includes(q))
                    );
                  })
                  .sort(
                    ([a], [b]) =>
                      Number(
                        b.toLowerCase().startsWith(query.trim().toLowerCase()),
                      ) -
                      Number(
                        a.toLowerCase().startsWith(query.trim().toLowerCase()),
                      ),
                  )
                  .map(([n, s]) => (
                    <section key={n} className="card pad">
                      <strong>{n}</strong>
                      <p>{t(s)}</p>
                    </section>
                  ))
              ) : (
                <>
                  <p>
                    {t(
                      "Ada tiga cara dasar mesin belajar. Supervised Learning: belajar dari contoh yang sudah ada jawabannya (target). Unsupervised Learning: mencari pola sendiri dari data tanpa jawaban. Reinforcement Learning: belajar lewat coba-coba dan hadiah. Time Series (data berurutan waktu) dan Deep Learning (jaringan saraf tiruan) adalah bidang khusus yang bisa memakai salah satu cara tersebut.|There are three basic ways a machine learns. Supervised Learning: learning from examples that already have answers (the target). Unsupervised Learning: finding patterns by itself in data without answers. Reinforcement Learning: learning by trial and error with rewards. Time Series (data in time order) and Deep Learning (artificial neural networks) are special areas that can use any of these ways.",
                    )}
                  </p>
                  {page === "road" && (
                    <button onClick={() => nav("studio")}>
                      {t(
                        "Mulai dari sini: kenali fitur dan target di Studio Dataset|Start here: get to know features and targets in Dataset Studio",
                      )}
                    </button>
                  )}
                  {Object.entries(lib.labs)
                    .filter(([, a]) =>
                      a.name.toLowerCase().includes(query.toLowerCase()),
                    )
                    .map(([k, a]) => (
                      <section className="card pad" key={k}>
                        <h3>{a.name}</h3>
                        <p>{t(a.about)}</p>
                        <p>{t(a.challenge)}</p>
                        <button onClick={() => launch(k)}>
                          {t("Buka lab|Open lab")}
                          <ArrowRight />
                        </button>
                      </section>
                    ))}
                </>
              )}
            </div>
          )}
        </article>
      </main>
    </div>
  );
}
function Results({ r }: { r: any }) {
  return (
    <section className="card pad">
      <h3>
        <ChartNoAxesCombined />
        {t("Hasil dan skor model|Model results and scores")}
      </h3>
      <div className="metrics">
        {Object.entries(r.metrics).map(([k, v]) => (
          <div key={k}>
            {k}
            <h2>{fmt(v as number)}</h2>
            <small>{t(k)}</small>
          </div>
        ))}
      </div>
      {r.points && (
        <p>
          {t("Dua sumbu ini menangkap |Together these two axes capture ")}
          {fmt(100 * (r.metrics.PC1 + r.metrics.PC2))}%{" "}
          {t(
            "dari variasi data. Titik yang tampak bertumpuk di gambar ini belum tentu benar-benar berdekatan.|of the variation in the data. Points that look stacked in this picture are not necessarily close in the real data.",
          )}
        </p>
      )}
      {r.paths && (
        <p>
          {t("Agen sampai ke tujuan pada |The agent reached the goal in ")}
          {Math.round(r.metrics.Success * r.paths.length)} / {r.paths.length}{" "}
          {t(
            "percobaan latihan. Putar ulang percobaan awal dan akhir untuk melihat apakah rutenya jadi lebih pendek.|training attempts. Replay an early and a late attempt to see whether the route got shorter.",
          )}
        </p>
      )}
      {r.future && (
        <p>
          {t(
            "Ramalan untuk data uji memakai |The forecast for the test data uses ",
          )}
          {r.split}{" "}
          {t(
            "periode pertama saja. Nilai asli di bagian uji hanya dipakai untuk menghitung kesalahan. Ramalan masa depan memakai seluruh rentang yang dipilih.|first periods only. The real values in the test part are only used to measure the error. The future forecast uses the whole selected range.",
          )}
        </p>
      )}
      {r.frames && (
        <p>
          {t(
            r.done
              ? "Pusat kelompok sudah stabil setelah |Group centers settled after "
              : "Pusat kelompok belum stabil, tetapi proses berhenti di batas maksimum, yaitu |Group centers had not settled, but the process stopped at the maximum of ",
          )}
          {r.frames.length - 1}{" "}
          {t("putaran. Inertia awal|rounds. Starting inertia")}{" "}
          {fmt(r.frames[0].inertia)}.{" "}
          {t(
            "Di setiap putaran, tiap titik memilih pusat yang paling dekat, lalu pusat berpindah ke rata-rata anggotanya.|In every round, each point picks its nearest center, then each center moves to the average of its members.",
          )}
        </p>
      )}
      {r.train != null && (
        <p>
          {t("Skor pada data latih|Score on training data")} (
          {r.classes ? "Accuracy" : "R²"}) {fmt(r.train)} · {r.testIds.length}{" "}
          {t(
            "contoh uji. Kalau skor latih jauh lebih tinggi daripada skor uji, model mungkin terlalu menghafal data latih (overfitting).|test examples. If the training score is much higher than the test score, the model may be memorizing the training data (overfitting).",
          )}
        </p>
      )}
      {r.limit && (
        <p>
          {t(
            "Model berhenti karena batas putaran sudah tercapai, padahal hasilnya belum stabil. Coba naikkan batas putaran.|The model stopped because it hit the round limit before its result settled. Try raising the round limit.",
          )}
        </p>
      )}
      {r.matrix && (
        <>
          <p>
            {r.matrix.reduce(
              (sum: number, row: number[], i: number) => sum + row[i],
              0,
            )}{" "}
            / {r.testIds.length}{" "}
            {t(
              "tebakan pada data uji benar.|guesses on the test data were correct.",
            )}{" "}
            {t(
              "Pada tabel di bawah, baris adalah kategori sebenarnya dan kolom adalah tebakan model. Angka di diagonal (dari kiri atas ke kanan bawah) adalah tebakan yang benar.|In the table below, rows are the real categories and columns are the model's guesses. The numbers on the diagonal (top left to bottom right) are the correct guesses.",
            )}
          </p>
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th />
                  {r.classes.map((n: string) => (
                    <th key={n}>{n}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {r.matrix.map((row: number[], i: number) => (
                  <tr key={i}>
                    <th>{r.classes[i]}</th>
                    {row.map((v, j) => (
                      <td key={j} className={i === j ? "active" : ""}>
                        {v}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
      {r.tree && (
        <pre>
          {t(
            "Aturan yang dipelajari pohon (maksimal 5 tingkat). Angkanya memakai skala model, jadi bisa berbeda dari angka asli.|Rules the tree learned (up to 5 levels). The numbers use the model's scale, so they may differ from the original numbers.",
          )}
          <br />
          {r.tree}
        </pre>
      )}
      {r.distances && (
        <p>
          {t(
            "Jarak titik uji pertama ke tetangga-tetangganya|Distance from the first test point to its neighbors",
          )}{" "}
          · {r.distances.map(fmt).join(" / ")}
        </p>
      )}
      {r.future && (
        <p>
          {t("Ramalan setelah periode terakhir|Forecast after last period")} ·{" "}
          {r.future.map(fmt).join(" / ")}
        </p>
      )}
    </section>
  );
}
Promise.all([api("library"), api("sample/blobs")])
  .then(([lib, initial]) => root.render(<App lib={lib} initial={initial} />))
  .catch(() =>
    root.render(
      <button onClick={() => location.reload()}>{t("network")} ↻</button>,
    ),
  );
