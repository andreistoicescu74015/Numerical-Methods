"""Oracolul lui LTRIS (substitutia inainte) si cazurile lui din tests/fixtures/LTRIS.json."""

import numpy as np

from ._comun import pad, r


def ltris(L, b, n):
    x = b.copy()
    for i in r(1, n):
        for j in r(1, i - 1):
            x[i] = x[i] - L[i, j] * x[j]
        x[i] = x[i] / L[i, i]
    return x


def cazuri():
    L = np.array(
        [
            [4.0, 0.0, 0.0, 0.0],
            [-0.5, 3.0, 0.0, 0.0],
            [-0.5, -0.6, 4.5, 0.0],
            [0.1, -0.9, -0.0, 4.7],
        ]
    )
    b = np.array([-1.3, -0.5, -1.9, -1.3])
    return [{"descriere": "n = 4", "intrari": {"L": L, "b": b}, "iesiri": {"x": ltris(pad(L), pad(b), 4)[1:]}}]
