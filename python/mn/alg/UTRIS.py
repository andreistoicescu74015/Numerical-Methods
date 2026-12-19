"""Oracolul lui UTRIS (substitutia inapoi) si cazurile lui din tests/fixtures/UTRIS.json."""

import numpy as np

from ._comun import pad, r


def utris(U, b, n):
    x = b.copy()
    for i in r(n, 1, -1):
        for j in r(i + 1, n):
            x[i] = x[i] - U[i, j] * x[j]
        x[i] = x[i] / U[i, i]
    return x


def cazuri():
    U = np.array(
        [
            [4.0, 0.3, -0.3, -0.9],
            [0.0, 3.0, 0.1, 1.3],
            [0.0, 0.0, 4.5, 0.4],
            [0.0, 0.0, 0.0, 4.7],
        ]
    )
    b = np.array([-1.3, -0.5, -1.9, -1.3])
    return [{"descriere": "n = 4", "intrari": {"U": U, "b": b}, "iesiri": {"x": utris(pad(U), pad(b), 4)[1:]}}]
