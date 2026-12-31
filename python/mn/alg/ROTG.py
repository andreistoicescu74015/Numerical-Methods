"""Oracolul lui ROTG (rotatia Givens care anuleaza x_2) si cazurile lui din tests/fixtures/ROTG.json."""

import math

import numpy as np

from ._comun import pad, sgn


def rotg(x):
    """Intoarce (x, c, s), cu x_1 = r si x_2 = z."""
    x = x.copy()
    r = math.sqrt(x[1] ** 2 + x[2] ** 2)
    if r == 0:
        return x, 1.0, 0.0
    r = sgn(x[2]) * r if abs(x[2]) >= abs(x[1]) else sgn(x[1]) * r
    c = x[1] / r
    s = x[2] / r
    if c == 0:
        z = 1.0
    elif abs(x[2]) >= abs(x[1]):
        z = 1 / c
    else:
        z = s
    x[1] = r
    x[2] = z
    return x, c, s


def cazuri():
    rez = []
    for descriere, x in (
        ("z = 1/c, cu r pozitiv", [3.0, 4.0]),
        ("z = s", [-2.5, 0.7]),
        ("semne opuse, r negativ", [0.3, -1.1]),
        ("egale in modul, cu semne opuse", [1.0, -1.0]),
        ("c = 0", [0.0, 2.0]),
        ("vectorul nul", [0.0, 0.0]),
    ):
        x = np.array(x)
        y, c, s = rotg(pad(x))
        r = np.copysign(np.hypot(x[0], x[1]), x[1] if abs(x[1]) >= abs(x[0]) else x[0])
        assert np.allclose(np.array([[c, s], [-s, c]]) @ x, [r, 0], atol=1e-14)
        rez.append({"descriere": descriere, "intrari": {"x": x}, "iesiri": {"x": y[1:], "c": c, "s": s}})
    return rez
