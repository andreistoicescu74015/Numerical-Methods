"""Oracolul lui matvec (inmultirea matrice-vector, pe linii) si cazurile lui din tests/fixtures/matvec.json."""

import numpy as np

from ._comun import pad, r


def matvec_linii(A, x, m, n):
    y = np.zeros(m + 1)
    for i in r(1, m):
        y[i] = 0
        for j in r(1, n):
            y[i] = y[i] + A[i, j] * x[j]
    return y


def cazuri():
    A = np.array(
        [
            [0.2, -0.2, -2.5, -0.5],
            [-0.0, 0.1, -1.5, -0.5],
            [-1.0, -0.8, 1.1, -0.8],
            [-0.0, 0.9, -0.6, -0.1],
            [0.1, 0.1, -1.2, 0.1],
            [1.4, -1.5, 0.9, 0.1],
        ]
    )
    x = np.array([-1.8, -0.2, -1.3, 0.3])
    y = matvec_linii(pad(A), pad(x), 6, 4)
    return [{"descriere": "A 6x4", "intrari": {"A": A, "x": x}, "iesiri": {"y": y[1:]}}]
