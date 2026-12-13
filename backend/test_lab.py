from fastapi.testclient import TestClient
from .main import app, examples, labs
import pytest, io
import pandas as pd

client = TestClient(app, headers={"x-sandbox": "local"})


def setup(key):
    spec = labs[key]
    data = client.get("/api/sample/" + (spec["sample"] or "iris")).json()
    return dict(
        **data,
        lab=key,
        features=(
            data["columns"][3:-1]
            if key == "forest"
            else data["columns"][: 1 if key == "linear" else 2]
        ),
        target=data["columns"][-1],
        params={k: v["default"] for k, v in spec["params"].items()}
    )


def run(data):
    return client.post("/api/train", json=data)


@pytest.mark.parametrize("key", labs)
def test_models(key):
    data = setup(key)
    result = run(data)
    assert result.status_code == 200, result.text[:300]
    assert set(result.json()["metrics"]) == set(labs[key]["metrics"])
    assert result.json() == run(data).json()


def test_linear():
    data = setup("linear")
    data["rows"] = [[x, 3 * x + 1] for x in range(30)]
    assert run(data).json()["metrics"]["RMSE"] < 1e-10
    data["rows"][4][1] += 100
    assert run(data).json()["metrics"]["RMSE"] > 1


def test_forecast():
    data = setup("ma")
    a = run(data).json()
    data["rows"][-1][1] += 100
    b = run(data).json()
    assert a["test"] == b["test"] and a["future"] != b["future"]


def test_invalid():
    data = setup("means")
    data["params"]["k"] = 0
    assert run(data).status_code == 422
    data = setup("tree")
    data["features"] = [data["target"]]
    assert run(data).status_code == 422


def test_files():
    buff = io.BytesIO()
    pd.DataFrame({"A": [1, 2], "B": [3, 4]}).to_excel(buff, index=False)
    for name, body, status in [
        ("a.csv", b"A,B\n1,3\n2,4", 200),
        ("a.xlsx", buff.getvalue(), 200),
        ("a.xls", b"bad", 422),
        ("a.exe", b"bad", 422),
    ]:
        result = client.post("/api/upload", files={"file": (name, body)})
        assert result.status_code == status
        if status == 200:
            assert result.json()["columns"] == ["A", "B"]


def test_range_and_scaling():
    data = setup("ma")
    data.update(start=4, stop=24, time="Tanggal")
    assert run(data).json()["split"] == 16
    data["rows"].reverse()
    assert run(data).json()["detail"] == "time"
    data = setup("linear")
    data.update(scale="standard", impute="median")
    original = run(data).json()
    held = original["testIds"][0]
    data["rows"][held][0] = 1e6
    changed = run(data).json()
    assert all(
        a == b
        for i, (a, b) in enumerate(zip(original["scaled"], changed["scaled"]))
        if i != held
    )
    data["rows"][held][0] = None
    train_x = [r[0] for i, r in enumerate(data["rows"]) if i not in original["testIds"]]
    assert run(data).json()["raw"][held][0] == pd.Series(train_x).median()


def test_kmeans_frames():
    import numpy as np

    result = run(setup("means")).json()
    x = np.array(result["raw"])
    for frame in result["frames"]:
        centers = np.array(frame["centers"])
        d = ((x[:, None] - centers) ** 2).sum(axis=2)
        assert np.array_equal(d.argmin(axis=1), frame["labels"])
        assert d.min(axis=1).sum() == pytest.approx(frame["inertia"])
    assert result["done"]


def test_file_formats_and_rejection():
    for name, content in [
        ("a.json", b'[{"x":1,"y":2}]'),
        ("a.tsv", b"x\ty\n1\t2"),
        ("a.csv", b"temperature\n12"),
    ]:
        assert client.post("/api/upload", files={"file": (name, content)}).is_success
    assert (
        client.post("/api/upload", files={"file": ("a.csv", b"a,a\n1,2")}).status_code
        == 422
    )
    assert (
        client.post(
            "/api/upload", files={"file": ("a.csv", b"x" * 3200000)}
        ).status_code
        == 413
    )


def test_mlp_curves_and_holdout():
    d = setup("mlp")
    d["params"]["epochs"] = 8
    a = run(d).json()
    assert (
        len(a["trainAccuracy"]) == len(a["validationAccuracy"]) == len(a["loss"]) == 8
    )
    assert a["trainAccuracy"][-1] == a["train"]
    assert set(a["testIds"]).isdisjoint(a["validationIds"])
    assert a["trainCount"] + len(a["validationIds"]) + len(a["testIds"]) == len(
        d["rows"]
    )
    for i in a["testIds"]:
        d["rows"][i][0] = 100
    b = run(d).json()
    assert (
        a["trainAccuracy"] == b["trainAccuracy"]
        and a["validationAccuracy"] == b["validationAccuracy"]
    )
    for i in a["validationIds"]:
        d["rows"][i][0] = 100
    assert run(d).json()["loss"] == a["loss"]


def test_banking_classification():
    d = setup("forest")
    d.update(client.get("/api/sample/bank").json())
    d["target"] = d["columns"][-1]
    assert len(d["rows"]) == 1200 and sum(row[-1] == "Ya" for row in d["rows"]) == 134
    d["features"] = d["columns"][:-1]
    assert d["target"] == "Deposito" and "duration" not in d["features"]
    for balanced in [0, 1]:
        d["params"]["balanced"] = balanced
        r = run(d).json()
        assert r["classes"] == ["Tidak", "Ya"]
        assert len(r["importance"]) == 6 and sum(r["importance"]) == pytest.approx(1)
        assert r["baseline"] == pytest.approx(sum(r["matrix"][0]) / len(r["testIds"]))
        assert sum(map(sum, r["matrix"])) == 240


def test_qris_outreach():
    d = setup("forest")
    assert d["target"] == "Nonaktif 30 hari ke depan"
    assert len(d["rows"]) == 1200
    assert len(d["features"]) == 6 and "Provinsi" not in d["features"]
    assert {row[0] for row in d["rows"]} == {"Sulawesi Utara", "Gorontalo"}
    assert all(
        0 <= row[6] <= min(row[5], 30) and row[6] + row[7] <= 30 for row in d["rows"]
    )
    for key in ("forest", "logistic", "tree", "knn", "mlp"):
        d["lab"] = key
        d["params"] = {k: p["default"] for k, p in labs[key]["params"].items()}
        r = run(d).json()
        assert len(r["probabilities"]) == len(r["testIds"]) == 240
        assert all(sum(p) == pytest.approx(1) for p in r["probabilities"])
        assert all(
            r["classes"][p.index(max(p))] == pred
            for p, pred in zip(r["probabilities"], r["pred"])
        )
