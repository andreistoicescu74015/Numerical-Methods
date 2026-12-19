"""Oracolul lui LU (factorizarea LU, algoritmul Crout) si cazurile lui din tests/fixtures/LU.json."""

import numpy as np

from ._comun import pad, r


def crout(A, n):
    A = A.copy()
    for k in r(1, n):
        for i in r(k, n):
            A[i, k] = A[i, k] - sum(A[i, s] * A[s, k] for s in r(1, k - 1))
        for j in r(k + 1, n):
            A[k, j] = (A[k, j] - sum(A[k, s] * A[s, j] for s in r(1, k - 1))) / A[k, k]
    return A


def cazuri():
    A = np.array(
        [
            [4.0, 0.3, -0.3, -0.9],
            [-0.5, 3.0, 0.1, 1.3],
            [-0.5, -0.6, 4.5, 0.4],
            [0.1, -0.9, -0.0, 4.7],
        ]
    )
    return [{"descriere": "Crout, n = 4", "intrari": {"A": A}, "iesiri": {"A": crout(pad(A), 4)[1:, 1:]}}]
