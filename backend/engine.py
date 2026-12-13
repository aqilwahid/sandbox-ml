import random, warnings
import numpy as np
import pandas as pd
from sklearn import metrics, __version__
from sklearn.cluster import kmeans_plusplus
from sklearn.decomposition import PCA
from sklearn.ensemble import RandomForestClassifier
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LinearRegression, LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsClassifier
from sklearn.neural_network import MLPClassifier
from sklearn.preprocessing import (
    StandardScaler,
    MinMaxScaler,
    RobustScaler,
    FunctionTransformer,
)
from sklearn.tree import DecisionTreeClassifier, export_text
from sklearn.exceptions import ConvergenceWarning

from .registry import labs


def check(ok, msg):
    if not ok:
        raise ValueError(msg)


def simulate(p, walls):
    rng = random.Random(p["seed"])
    q = np.zeros((25, 4))
    paths = []
    rewards = []
    for _ in range(p["episodes"]):
        s = 0
        path = [0]
        total = 0
        for _ in range(80):
            a = (
                rng.randrange(4)
                if rng.random() < p["epsilon"]
                else rng.choice(np.flatnonzero(q[s] == q[s].max()).tolist())
            )
            t = s + [-5, 1, 5, -1][a]
            if t in walls or not 0 <= t < 25 or abs(s % 5 - t % 5) > 1:
                t = s
            r = p["reward"] if t == 24 else -p["cost"]
            q[s, a] += p["alpha"] * (r + p["gamma"] * q[t].max() - q[s, a])
            total += r
            s = t
            path.append(s)
            if s == 24:
                break
        paths.append(path)
        rewards.append(total)
    return dict(
        paths=paths,
        q=q.tolist(),
        rewards=rewards,
        metrics=dict(
            Success=sum(x[-1] == 24 for x in paths) / len(paths),
            Reward=float(np.mean(rewards)),
            Steps=float(np.mean([len(x) - 1 for x in paths])),
        ),
    )


def errors(y, hat):
    return dict(
        MAE=metrics.mean_absolute_error(y, hat),
        RMSE=metrics.root_mean_squared_error(y, hat),
    )


def forecast(y, p):
    split = len(y) - int(np.ceil(len(y) * p["test"] / 100))
    w = p["window"]
    check(w <= split, "window")

    def predict(data, n):
        values = list(data)
        for _ in range(n):
            values.append(float(np.mean(values[-w:])))
        return values[-n:]

    test = predict(y[:split], len(y) - split)
    return dict(
        split=split,
        test=test,
        future=predict(y, p["horizon"]),
        metrics=errors(y[split:], test),
    )


def clusters(x, scale, p, init):
    k = p["k"]
    unique = np.unique(x, axis=0)
    check(k <= len(unique) and k < len(x), "clusters")
    centers = (
        kmeans_plusplus(x, k, random_state=p["seed"])[0]
        if init == "k-means++"
        else unique[
            np.random.default_rng(p["seed"]).choice(len(unique), k, replace=False)
        ]
    )
    frames = []
    for i in range(p["iterations"] + 1):
        d = ((x[:, None] - centers) ** 2).sum(axis=2)
        labels = d.argmin(axis=1)
        frames.append(
            dict(
                centers=scale.inverse_transform(centers).tolist(),
                labels=labels.tolist(),
                inertia=float(d.min(axis=1).sum()),
            )
        )
        new = np.array(
            [
                x[labels == j].mean(axis=0) if j in labels else c
                for j, c in enumerate(centers)
            ]
        )
        done = np.allclose(new, centers, rtol=0, atol=1e-10)
        if done:
            break
        centers = new
    score = metrics.silhouette_score(x, labels) if len(set(labels)) > 1 else None
    return dict(
        frames=frames,
        done=bool(done),
        metrics=dict(Inertia=frames[-1]["inertia"], Silhouette=score),
    )


def train(req):
    key = req.lab
    check(key in labs, "config")
    lab = labs[key]
    p = req.params
    check(set(p) == set(lab["params"]), "config")
    for k, v in p.items():
        spec = lab["params"][k]
        check(
            spec["min"] <= v <= spec["max"]
            and abs(round(v / spec["step"]) - v / spec["step"]) < 1e-6,
            "config",
        )
        if isinstance(spec["step"], int):
            p[k] = int(v)
    if key == "q":
        check(all(0 < cell < 24 for cell in req.walls), "config")
        return simulate(p, req.walls)
    df = pd.DataFrame(req.rows, columns=req.columns)
    check(len(df) >= 6, "size")
    f = req.features
    if lab["target"]:
        check(req.target in df and not df[req.target].isna().any(), "target")
        y = df[req.target]
        if key in ("ma", "linear"):
            y = pd.to_numeric(y, errors="coerce")
        else:
            y = y.map(
                lambda v: (
                    str(int(v)) if isinstance(v, float) and v.is_integer() else str(v)
                )
            )
            check(y.str.strip().ne("").all(), "target")
        check(not y.isna().any() and y.nunique() > 1, "target")
        if key == "ma":
            if req.time:
                check(req.time in df and req.time != req.target, "time")
                t = pd.to_datetime(df[req.time], errors="coerce")
                check(
                    not t.isna().any() and t.is_monotonic_increasing and t.is_unique,
                    "time",
                )
            check(0 <= req.start < (req.stop or len(y)) <= len(y), "size")
            values = y.iloc[req.start : req.stop or None].to_numpy()
            check(len(values) >= 6, "size")
            return forecast(values, p)
    check(
        len(f) > 0
        and len(set(f)) == len(f)
        and all(c in df for c in f)
        and (not lab["target"] or req.target not in f),
        "features",
    )
    raw = df[f].astype(float).to_numpy()
    ids = np.arange(len(df))
    supervised = lab["target"]
    if supervised:
        strat = None
        if key != "linear":
            check(2 <= y.nunique() <= 12 and y.value_counts().min() >= 2, "classes")
            strat = y
        try:
            ids, test = train_test_split(
                ids, test_size=p["test"] / 100, random_state=p["seed"], stratify=strat
            )
        except ValueError:
            raise ValueError("split")
    validation = np.array([], dtype=int)
    if key == "mlp":
        # Reserve validation before estimating imputation and scaling statistics.
        counts = y.iloc[ids].value_counts()
        size = max(len(counts), int(np.ceil(0.2 * len(ids))))
        if counts.min() >= 2 and len(ids) - size >= len(counts):
            ids, validation = train_test_split(
                ids, test_size=size, random_state=p["seed"], stratify=y.iloc[ids]
            )
    check(not np.isnan(raw[ids]).all(axis=0).any(), "missing")
    if np.isnan(raw).any():
        check(req.impute != "off", "missing")
        raw = SimpleImputer(strategy=req.impute).fit(raw[ids]).transform(raw)
    scale = {
        "standard": StandardScaler,
        "minmax": MinMaxScaler,
        "robust": RobustScaler,
        "off": FunctionTransformer,
    }[req.scale]().fit(raw[ids])
    x = scale.transform(raw)
    result = dict(raw=raw.tolist(), scaled=x[:5].tolist(), version=__version__)
    if key == "means":
        return result | clusters(x, scale, p, req.init)
    if key == "pca":
        check(x.shape[1] >= 2 and x.var(axis=0).sum() > 0, "features")
        model = PCA(n_components=2, svd_solver="full")
        points = model.fit_transform(x)
        return result | dict(
            points=points.tolist(),
            metrics=dict(zip(["PC1", "PC2"], model.explained_variance_ratio_.tolist())),
        )
    if key == "linear":
        model = LinearRegression()
    elif key == "logistic":
        model = LogisticRegression(C=p["C"], max_iter=500)
    elif key == "knn":
        check(p["k"] <= len(ids), "neighbors")
        model = KNeighborsClassifier(n_neighbors=p["k"], p=p["p"], algorithm="kd_tree")
    elif key == "tree":
        model = DecisionTreeClassifier(
            max_depth=p["depth"], min_samples_leaf=p["leaf"], random_state=p["seed"]
        )
    elif key == "forest":
        model = RandomForestClassifier(
            n_estimators=p["trees"],
            max_depth=p["depth"],
            class_weight="balanced" if p["balanced"] else None,
            random_state=p["seed"],
            n_jobs=1,
        )
    else:
        model = MLPClassifier(
            hidden_layer_sizes=(p["units"],),
            learning_rate_init=p["lr"],
            max_iter=p["epochs"],
            random_state=np.random.RandomState(p["seed"]),
        )
    with warnings.catch_warnings(record=True) as caught:
        warnings.simplefilter("always", ConvergenceWarning)
        if key == "mlp":
            train_accuracy, validation_accuracy = [], []
            classes = np.unique(y.iloc[ids])
            for _ in range(p["epochs"]):
                model.partial_fit(x[ids], y.iloc[ids], classes=classes)
                train_accuracy.append(model.score(x[ids], y.iloc[ids]))
                if len(validation):
                    validation_accuracy.append(
                        model.score(x[validation], y.iloc[validation])
                    )
            result.update(
                trainAccuracy=train_accuracy,
                validationAccuracy=validation_accuracy,
                validationIds=validation.tolist(),
                trainCount=len(ids),
            )
        else:
            model.fit(x[ids], y.iloc[ids])
        result["limit"] = any(
            issubclass(w.category, ConvergenceWarning) for w in caught
        )
    hat = model.predict(x[test])
    result.update(
        testIds=test.tolist(), pred=hat.tolist(), train=model.score(x[ids], y.iloc[ids])
    )
    if key == "linear":
        result["metrics"] = errors(y.iloc[test], hat) | {
            "R²": (
                metrics.r2_score(y.iloc[test], hat)
                if y.iloc[test].nunique() > 1
                else None
            )
        }
        if len(f) == 1:
            xx = np.array([raw.min(), raw.max()])[:, None]
            result["line"] = np.column_stack(
                [xx, model.predict(scale.transform(xx))]
            ).tolist()
    else:
        result.update(
            metrics=dict(
                Accuracy=metrics.accuracy_score(y.iloc[test], hat),
                F1=metrics.f1_score(
                    y.iloc[test], hat, average="macro", zero_division=0
                ),
            ),
            classes=model.classes_.tolist(),
            probabilities=model.predict_proba(x[test]).tolist(),
            matrix=metrics.confusion_matrix(
                y.iloc[test], hat, labels=model.classes_
            ).tolist(),
        )
        if key == "mlp":
            result["loss"] = model.loss_curve_
        if key == "forest":
            result["importance"] = model.feature_importances_.tolist()
        majority = y.iloc[ids].value_counts().idxmax()
        result["majority"] = majority
        result["baseline"] = float((y.iloc[test] == majority).mean())
        if key == "tree":
            result["tree"] = export_text(model, feature_names=f, max_depth=5)
        if key == "knn":
            distance, index = model.kneighbors(x[test[:1]])
            result.update(
                neighbors=ids[index[0]].tolist(), distances=distance[0].tolist()
            )
        if len(f) == 2 and key != "mlp":
            lo = raw.min(axis=0)
            hi = raw.max(axis=0)
            mesh = np.array(np.meshgrid(*np.linspace(lo, hi, 50).T)).reshape(2, -1).T
            result["regions"] = np.searchsorted(
                model.classes_, model.predict(scale.transform(mesh))
            ).tolist()
    return result
