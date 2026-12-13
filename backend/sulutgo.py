"""Fictional QRIS merchant histories for a regional classroom exercise."""

import numpy as np
import pandas as pd


def qris_merchants():
    rng = np.random.default_rng(2026)
    places = {
        "Sulawesi Utara": [
            "Kota Manado",
            "Kota Bitung",
            "Kota Tomohon",
            "Kab. Minahasa",
        ],
        "Gorontalo": [
            "Kota Gorontalo",
            "Kab. Gorontalo",
            "Kab. Bone Bolango",
            "Kab. Pohuwato",
        ],
    }
    areas = [(province, place) for province, names in places.items() for place in names]
    n = 1200
    area = rng.integers(len(areas), size=n)
    sector = rng.integers(4, size=n)
    tenure = rng.integers(2, 49, size=n)
    previous = rng.poisson(rng.lognormal(3, 1, n)) + 1
    # Activity can slow down, stay steady or grow over the observation window.
    trend = rng.choice([0.18, 0.65, 1, 1.4], size=n, p=[0.2, 0.25, 0.4, 0.15])
    current = rng.poisson(previous * trend)
    active = np.array([len(np.unique(rng.integers(30, size=k))) for k in current])
    gap = np.array([rng.integers(0, 31 - days) if days else 30 for days in active])
    ticket = np.array([23000, 48000, 85000, 125000])[sector]
    turnover = (
        np.round(current * ticket * rng.lognormal(0, 0.35, n) / 1000) * 1000
    ).astype(int)
    # No geographic risk coefficient. The simulated future is never an input.
    logit = (
        -1.7
        + 0.074 * gap
        - 0.054 * active
        + 1.1 * (current < previous * 0.5)
        + 0.55 * (tenure < 6)
    )
    dormant = rng.random(n) < 1 / (1 + np.exp(-logit))
    return pd.DataFrame(
        {
            "Provinsi": [areas[i][0] for i in area],
            "Kabupaten/Kota": [areas[i][1] for i in area],
            "Usaha": np.array(["Kuliner", "Warung", "Jasa", "Oleh-oleh"])[sector],
            "Bulan sejak daftar": tenure,
            "Transaksi 31–60 hari lalu": previous,
            "Transaksi 30 hari terakhir": current,
            "Hari aktif": active,
            "Hari tanpa transaksi terakhir": gap,
            "Nilai QRIS (Rp)": turnover,
            "Nonaktif 30 hari ke depan": np.where(dormant, "Ya", "Tidak"),
        }
    )
