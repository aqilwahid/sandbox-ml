import csv, io, json, os, zipfile
from pathlib import Path
from typing import Literal
import numpy as np
import pandas as pd
from fastapi import FastAPI, UploadFile, Form, HTTPException, Request
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field, ConfigDict, model_validator
from sklearn import datasets
from threadpoolctl import threadpool_limits
from threading import Lock
from .registry import labs
from .engine import train, check
from .sulutgo import qris_merchants

app = FastAPI()
limit = int(os.getenv("MAX_UPLOAD_MB", 3))
lock = Lock()


class Data(BaseModel):
    model_config = ConfigDict(allow_inf_nan=False)
    columns: list[str] = Field(min_length=1, max_length=80)
    rows: list[list[float | str | bool | None]] = Field(max_length=3000)

    @model_validator(mode="after")
    def shape(self):
        if (
            len(set(self.columns)) != len(self.columns)
            or any(not c.strip() or len(c) > 150 for c in self.columns)
            or any(len(row) != len(self.columns) for row in self.rows)
        ):
            raise ValueError("shape")
        return self


class Experiment(Data):
    lab: str
    params: dict[str, float]
    features: list[str] = []
    target: str = ""
    time: str = ""
    start: int = 0
    stop: int = 0
    scale: Literal["standard", "off", "minmax", "robust"] = "off"
    impute: Literal["off", "median", "mean", "most_frequent"] = "off"
    init: Literal["random", "k-means++"] = "k-means++"
    walls: list[int] = Field(default=[], max_length=23)


@app.middleware("http")
async def size_guard(request: Request, call_next):
    if request.method == "POST":
        size = request.headers.get("content-length", "")
        if not size.isdecimal() or int(size) > max(12, limit + 1) * 1048576:
            return JSONResponse({"detail": "size"}, 413)
        if request.headers.get("x-sandbox") != "local":
            return JSONResponse({"detail": "config"}, 403)
    return await call_next(request)


def samples():
    r = np.random.default_rng(42)
    blobs, _ = datasets.make_blobs(
        n_samples=180,
        centers=[[2.4, 3.1], [5.1, 7.2], [7.7, 3.3]],
        cluster_std=[0.85, 0.92, 0.88],
        random_state=13,
    )
    out = {"blobs": pd.DataFrame(blobs.round(2), columns=["X", "Y"])}
    out["sulutgo"] = qris_merchants()
    out["bank"] = pd.read_csv(Path(__file__).with_name("bank.csv"))
    for name in ["iris", "wine", "diabetes", "breast_cancer", "digits"]:
        data = getattr(datasets, "load_" + name)()
        df = pd.DataFrame(data.data, columns=data.feature_names)
        df["Target"] = (
            data.target_names[data.target]
            if name in ["iris", "wine", "breast_cancer"]
            else data.target
        )
        out[name] = df
    area = r.integers(35, 210, 90)
    out["houses"] = pd.DataFrame(
        {
            "Luas (m²)": area,
            "Harga (juta Rp)": (100 + area * 7 + r.normal(0, 100, len(area))).round(),
        }
    )
    t = np.arange(48)
    out["sales"] = pd.DataFrame(
        {
            "Tanggal": pd.date_range("2021-01-01", periods=len(t), freq="MS").strftime(
                "%Y-%m-%d"
            ),
            "Penjualan": (
                130 + t * 3 + 30 * np.sin(t * np.pi / 6) + r.normal(0, 10, len(t))
            ).round(),
        }
    )
    return out


examples = samples()


@app.get("/api/library")
def library():
    return dict(
        labs=labs, limit=limit, samples={k: list(v.shape) for k, v in examples.items()}
    )


@app.get("/api/sample/{name}")
def sample(name: str):
    if name not in examples:
        raise HTTPException(404, "data")
    df = examples[name]
    return dict(columns=list(df.columns), rows=df.values.tolist())


def read_rows(file, ext, delimiter, encoding, sheet):
    sheets = []
    if ext in ["csv", "tsv"]:
        reader = csv.reader(
            io.StringIO(file.decode(encoding), newline=""),
            delimiter="\t" if ext == "tsv" else delimiter,
            strict=True,
        )
    elif ext == "json":
        obj = json.loads(file)
        check(
            isinstance(obj, list)
            and obj
            and all(isinstance(r, dict) and r.keys() == obj[0].keys() for r in obj),
            "data",
        )
        return [list(obj[0])] + [[row[c] for c in obj[0]] for row in obj], []
    elif ext == "xlsx":
        import openpyxl

        with zipfile.ZipFile(io.BytesIO(file)) as archive:
            check(sum(i.file_size for i in archive.infolist()) < 24000000, "size")
        book = openpyxl.load_workbook(
            io.BytesIO(file), read_only=True, keep_links=False
        )
        sheets = book.sheetnames
        ws = book[sheets[sheet]]
        ws.reset_dimensions()
        reader = ws.values
    elif ext == "xls":
        import xlrd

        book = xlrd.open_workbook(file_contents=file, on_demand=True)
        sheets = book.sheet_names()
        ws = book.sheet_by_index(sheet)
        reader = (ws.row_values(i) for i in range(ws.nrows))
    else:
        raise ValueError("data")
    rows = []
    for row in reader:
        check(len(rows) <= 3000 and len(row) <= 80, "size")
        rows.append(list(row))
    return rows, sheets


@app.post("/api/upload")
def upload(
    file: UploadFile,
    delimiter: Literal[",", ";", "|"] = Form(","),
    encoding: Literal["utf-8-sig", "latin1"] = Form("utf-8-sig"),
    sheet: int = Form(0, ge=0),
    header: bool = Form(True),
):
    content = file.file.read(limit * 1048576 + 1)
    if len(content) > limit * 1048576:
        raise HTTPException(413, "size")
    try:
        ext = file.filename.lower().split(".")[-1]
        rows, sheets = read_rows(content, ext, delimiter, encoding, sheet)
        cols = (
            [str(v) if v is not None else "" for v in rows.pop(0)]
            if header or ext == "json"
            else [f"X{i+1}" for i in range(len(rows[0]))]
        )
        (
            check(
                rows and (len(cols) > 1 or not any(s in str(cols[0]) for s in ",;|\t")),
                "data",
            )
            if ext in ["csv", "tsv"]
            else check(rows, "data")
        )
        clean = [
            [
                None if v == "" else v.isoformat() if hasattr(v, "isoformat") else v
                for v in row
            ]
            for row in rows
        ]
        return Data(rows=clean, columns=cols).model_dump() | dict(sheets=sheets)
    except Exception as e:
        raise HTTPException(422, "size" if str(e) == "size" else "data")


@app.post("/api/train")
def fit(req: Experiment):
    try:
        with lock, threadpool_limits(1), np.errstate(over="raise", invalid="raise"):
            return JSONResponse(train(req))
    except (ValueError, TypeError, OverflowError, ArithmeticError) as e:
        raise HTTPException(
            422,
            (
                str(e)
                if str(e)
                in {
                    "size",
                    "features",
                    "config",
                    "target",
                    "classes",
                    "split",
                    "window",
                    "clusters",
                    "missing",
                    "neighbors",
                    "time",
                }
                else "numeric"
            ),
        )


dist = Path(__file__).resolve().parents[1] / "frontend" / "dist"
if dist.exists():
    app.mount("/", StaticFiles(directory=dist, html=True))
