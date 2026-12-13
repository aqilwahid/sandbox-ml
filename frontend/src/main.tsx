import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { set, values, del } from "idb-keyval";
import {
  PanelLeft,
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
  Lightbulb,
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
import "@fontsource-variable/dm-sans";
import "./style.css";
const root = createRoot(document.getElementById("root")!);
const titles: Record<string, string> = {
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
  ["Supervised Learning", Workflow, ["linear", "logistic", "knn", "tree"]],
  ["Unsupervised Learning", Boxes, ["means", "pca"]],
  ["Reinforcement Learning", Gamepad2, ["q"]],
  ["Time Series", ChartNoAxesCombined, ["ma"]],
  ["Deep Learning", BrainCircuit, ["mlp"]],
];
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
        select(0);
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
              <h5>{t("Laboratorium|Laboratories")}</h5>
              {groups.map(([name, Icon, keys], i) => (
                <div key={i}>
                  <button
                    className={page === "lab" && active === i ? "parent" : ""}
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
            <label className="row">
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
          {page === "lab" && (
            <div className="workspace">
              <div className="stack">
                <div className="tabs row">
                  {[ChartScatter, Table2, BookOpen].map((Icon, i) =>
                    rl && i === 1 ? null : (
                      <button
                        key={i}
                        className={tab === i ? "chosen" : ""}
                        onClick={() => select(i)}
                      >
                        <Icon />
                        {t(
                          ["Visualisasi|Visualization", "Data", "Teori|Theory"][
                            i
                          ],
                        )}
                      </button>
                    ),
                  )}
                </div>
                {tab === 0 && (
                  <>
                    {r ? (
                      <>
                        <Chart
                          original={versions[0]}
                          data={d}
                          r={r}
                          c={c}
                          edit={edit}
                          update={update}
                        />
                        <Results r={r} />
                      </>
                    ) : (
                      <section className="card pad">
                        {busy
                          ? t("Menghitung model…|Computing model…")
                          : t(
                              "Periksa pengaturan atau pilih contoh yang sesuai.|Check settings or select a suitable sample.",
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
                    <Profile d={d} />
                  </>
                )}
                {(tab === 2 || mode === 2) && (
                  <div className="card pad">
                    <h3>{lab.name}</h3>
                    <p>{t(lab.about)}</p>
                    <pre>{lab.formula}</pre>
                    {Object.values(lab.params).map((s) => (
                      <p key={s.name}>
                        {t(s.name)} · {s.min}–{s.max} ({t("bawaan|default")}{" "}
                        {fmt(s.default)})<small>{t(s.help)}</small>
                      </p>
                    ))}
                    {mode === 2 && (
                      <>
                        <pre>{JSON.stringify(c, null, 2)}</pre>
                        <button disabled={!r} onClick={python}>
                          {t("Unduh Python|Download Python")}
                        </button>
                        <small>
                          {t(
                            "Skrip berisi data eksperimen. Jalankan dari direktori utama proyek dengan dependensi backend.|Includes experiment data. Run from the project root with backend dependencies.",
                          )}
                        </small>
                      </>
                    )}
                  </div>
                )}
                {mode !== 1 && (
                  <div className="card pad">
                    <h3>
                      <Lightbulb />
                      {t("Tantangan|Challenge")}
                    </h3>
                    <p>{t(lab.challenge)}</p>
                  </div>
                )}
              </div>
              <section className="card config">
                <div className="row spread">
                  <h3>
                    <SlidersHorizontal />
                    {t("Konfigurasi|Configuration")}
                  </h3>
                  <button
                    title={t("Reset parameter|Reset parameters")}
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
                        Target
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
                              "Urutkan dari periode terlama dengan selang yang sama.|Use equally spaced periods, oldest first.",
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
                              "Gunakan setidaknya enam periode. Uji memakai bagian terakhir rentang.|Use at least six periods. Testing uses the end of the range.",
                            )}
                          </small>
                        </label>
                      </>
                    ) : (
                      <details open={!!err}>
                        <summary>
                          {t("Fitur|Features")} · {c.features.join(", ") || "—"}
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
                  </label>
                ))}
                {key === "means" && (
                  <label>
                    {t("Inisialisasi centroid|Centroid initialization")}
                    <select
                      value={c.init}
                      onChange={(e) => update({ init: e.target.value })}
                    >
                      <option value="k-means++">K-Means++</option>
                      <option value="random">{t("Acak|Random")}</option>
                    </select>
                    <small>
                      {t(
                        "K-Means++ cenderung memilih pusat awal yang berjauhan.|K-Means++ favors well-separated starting centers.",
                      )}
                    </small>
                  </label>
                )}
                {!rl && !ma && (
                  <details open={mode === 2 || err === "missing"}>
                    <summary>{t("Prapemrosesan|Preprocessing")}</summary>
                    <label>
                      {t("Skala|Scaling")}
                      <select
                        value={c.scale}
                        onChange={(e) => update({ scale: e.target.value })}
                      >
                        <option value="off">{t("Asli|Original")}</option>
                        <option value="standard">StandardScaler</option>
                        <option value="minmax">Min-Max</option>
                        <option value="robust">RobustScaler</option>
                      </select>
                      <small>
                        {t(
                          "Standardisasi memakai simpangan baku, Min-Max memakai rentang, Robust memakai kuartil agar pencilan kurang berpengaruh.|Standard uses standard deviation, Min-Max uses range, Robust uses quartiles to limit outlier effects.",
                        )}
                      </small>
                    </label>
                    <label>
                      {t("Isi nilai kosong|Imputation")}
                      <select
                        value={c.impute}
                        onChange={(e) => update({ impute: e.target.value })}
                      >
                        <option value="off">{t("Tolak|Reject")}</option>
                        <option value="mean">{t("Rerata|Mean")}</option>
                        <option value="median">Median</option>
                        <option value="most_frequent">{t("Modus|Mode")}</option>
                      </select>
                      <small>
                        {t(
                          "Mengganti nilai kosong dengan statistik data latih. Median lebih tahan terhadap pencilan.|Fill missing inputs with training statistics. Median resists outliers.",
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
              <Profile d={d} />
              <div className="card pad">
                <h3>
                  {t(
                    "Apa yang ingin Anda pelajari?|What would you like to learn?",
                  )}
                </h3>
                <p>
                  {t(
                    "Pilih klasifikasi untuk kategori, regresi untuk angka, atau clustering untuk mencari kelompok tanpa target. Untuk data berurutan, coba Moving Average.|Choose classification for categories, regression for numbers, or clustering for unlabeled groups. Try Moving Average for ordered data.",
                  )}
                </p>
                <p>
                  <strong>
                    {t(
                      nums.length === 0
                        ? "Tambahkan kolom numerik untuk memulai.|Add numeric columns to begin."
                        : isCategorical
                          ? "Ada kolom dengan sedikit nilai unik. Pertimbangkan klasifikasi jika itu label kelas.|A column has few unique values. Consider classification if these are labels."
                          : nums.length > 1
                            ? "Beberapa fitur numerik tersedia. Coba clustering untuk melihat kelompok atau regresi untuk memprediksi angka.|Multiple numeric features available. Try clustering for groups or regression to predict a number."
                            : "Jika data diurutkan menurut waktu, coba peramalan.|If rows follow time order, try forecasting.",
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
                    "Perlu fitur numerik. PCA dan regresi perlu dua kolom angka. Klasifikasi perlu 2–12 kelas. Pilihan ini saran awal, periksa target dan jumlah contoh di lab.|Numeric inputs required, two for PCA and regression. Classification needs 2–12 labels. Check target and sample size in the lab.",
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
                  "Eksperimen tersimpan di peramban ini. Hapus salinan melalui riwayat.|Saved experiments stay in this browser. Remove copies in history.",
                )}
              </p>
            </section>
          )}
          {page === "home" && (
            <div className="stack">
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
                    "Data sintetis dibuat oleh Sandbox ML (MIT). Contoh lain berasal dari scikit-learn. Lihat sumber dan lisensi dalam dokumentasi dataset.|Synthetic samples by Sandbox ML (MIT). Other samples from scikit-learn. See dataset documentation for sources and licenses.",
                  )}
                </small>
              </section>
            </div>
          )}
          {page === "history" && (
            <>
              <p>
                {t(
                  "Bandingkan hasil pada data dan pembagian uji yang sama. Memulihkan eksperimen akan menjalankan ulang model.|Compare runs on the same data and test split. Restoring reruns the model.",
                )}
              </p>
              {!runs.length && (
                <p>
                  {t(
                    "Belum ada eksperimen tersimpan.|No saved experiments yet.",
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
                  .filter(([n]) =>
                    n.toLowerCase().includes(query.toLowerCase()),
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
                      "Supervised Learning belajar dari target, Unsupervised Learning mencari pola tanpa target, dan Reinforcement Learning belajar dari imbalan. Time Series dan Deep Learning adalah bidang khusus yang dapat memakai paradigma tersebut.|Supervised learning uses targets, unsupervised learning finds patterns without targets, and reinforcement learning uses rewards. Time series and deep learning are specializations that can use these paradigms.",
                    )}
                  </p>
                  {page === "road" && (
                    <button onClick={() => nav("studio")}>
                      {t(
                        "Mulai dengan mengenal fitur dan target di Studio Dataset|Start with features and targets in Dataset Studio",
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
        {t("Hasil evaluasi|Evaluation results")}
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
          {t("Dua sumbu ini mempertahankan |Together these two axes retain ")}
          {fmt(100 * (r.metrics.PC1 + r.metrics.PC2))}%{" "}
          {t(
            "dari variasi data. Periksa kembali pola yang tampak berimpit pada proyeksi ini.|of the variance. Recheck patterns that overlap in this projection.",
          )}
        </p>
      )}
      {r.paths && (
        <p>
          {t("Agen mencapai tujuan dalam |The agent reached the goal in ")}
          {Math.round(r.metrics.Success * r.paths.length)} / {r.paths.length}{" "}
          {t(
            "episode pelatihan. Putar ulang episode awal dan akhir untuk melihat apakah lintasannya memendek.|training episodes. Replay early and late episodes to see whether paths got shorter.",
          )}
        </p>
      )}
      {r.future && (
        <p>
          {t("Ramalan uji menggunakan |The test forecast uses ")}
          {r.split}{" "}
          {t(
            "periode pertama. Nilai aktual selama pengujian hanya digunakan untuk mengukur kesalahan. Ramalan masa depan memakai seluruh rentang yang dipilih.|initial periods. Held-out values only measure test error. Future forecasts use the entire selected range.",
          )}
        </p>
      )}
      {r.frames && (
        <p>
          {t(
            r.done
              ? "Pusat sudah stabil setelah |Centers stabilized after "
              : "Batas iterasi tercapai pada langkah |Iteration limit reached at step ",
          )}
          {r.frames.length - 1}{" "}
          {t("iterasi. Inertia awal|iterations. Initial inertia")}{" "}
          {fmt(r.frames[0].inertia)}.{" "}
          {t(
            "Pada setiap langkah, titik memilih pusat terdekat. Pusat lalu berpindah ke rata-rata anggota kelompok.|At each step, points choose the nearest center. Centers move to the mean of their assigned points.",
          )}
        </p>
      )}
      {r.train != null && (
        <p>
          {t("Skor latih|Training score")} ({r.classes ? "Accuracy" : "R²"}){" "}
          {fmt(r.train)} · {r.testIds.length}{" "}
          {t(
            "contoh uji. Selisih besar bisa menandakan overfitting.|test cases. A wide gap can indicate overfitting.",
          )}
        </p>
      )}
      {r.limit && (
        <p>
          {t(
            "Batas iterasi tercapai sebelum konvergensi.|Iteration limit reached before convergence.",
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
            {t("prediksi uji benar.|correct test predictions.")}{" "}
            {t(
              "Baris menunjukkan kelas aktual dan kolom menunjukkan prediksi. Diagonal berisi prediksi benar.|Rows are actual classes and columns are predictions. Diagonal counts are correct.",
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
            "Aturan pada skala model, hingga kedalaman 5|Rules on the model scale, up to depth 5",
          )}
          <br />
          {r.tree}
        </pre>
      )}
      {r.distances && (
        <p>
          {t(
            "Jarak ke tetangga untuk titik uji pertama|Neighbor distances for first test point",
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
