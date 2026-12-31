"""Oracolul lui ROT (aplicarea unei rotatii Givens) si cazurile lui din tests/fixtures/ROT.json."""

import math

import numpy as np

from ._comun import pad
from .ROTG import rotg


def rot(z, y):
    """Reface (c, s) din z si aplica y <- P y. Intoarce (y, c, s)."""
    y = y.copy()
    if z == 1:
        c, s = 0.0, 1.0
    elif abs(z) > 1:
        c = 1 / z
        s = math.sqrt(1 - c**2)
    else:
        s = z
        c = math.sqrt(1 - s**2)
    t = y[1]
    y[1] = c * t + s * y[2]
    y[2] = c * y[2] - s * t
    return y, c, s


def cazuri():
    rez = []
    # x: vectorul din care ROTG construieste rotatia; y: cel pe care se aplica
    for descriere, x, y in (
        ("z = 1/c, pe vectorul din care vine rotatia", [3.0, 4.0], [3.0, 4.0]),
        ("z = s", [-2.5, 0.7], [0.3, -0.7]),
        ("z = 1/c negativ", [0.3, -1.1], [1.2, 0.5]),
        ("z = 1", [0.0, 2.0], [0.3, -0.7]),
        ("z = 0", [5.0, 0.0], [0.3, -0.7]),
    ):
        g, c0, s0 = rotg(pad(x))
        z, y = float(g[2]), np.array(y)
        w, c, s = rot(z, pad(y))
        # ROT reface perechea generata de ROTG, iar rezultatul este produsul cu matricea ei
        assert np.allclose([c, s], [c0, s0], atol=1e-15)
        assert np.allclose(w[1:], np.array([[c0, s0], [-s0, c0]]) @ y, atol=1e-15)
        rez.append({"descriere": descriere, "intrari": {"z": z, "y": y}, "iesiri": {"y": w[1:], "c": c, "s": s}})
    return rez
