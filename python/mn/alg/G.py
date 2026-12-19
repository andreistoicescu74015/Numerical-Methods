"""Oracolul lui G (eliminarea gaussiana fara pivotare) si cazurile lui din tests/fixtures/G.json."""

import numpy as np

from ._comun import pad, r


def g(A, n):
    A = A.copy()
    for k in r(1, n - 1):
        for i in r(k + 1, n):
            A[i, k] = A[i, k] / A[k, k]
        for j in r(k + 1, n):
            for i in r(k + 1, n):
                A[i, j] = A[i, j] - A[i, k] * A[k, j]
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
    # exemplul din curs
    A3 = np.array([[1.0, 2.0, 1.0], [2.0, 1.0, 2.0], [1.0, 1.0, 2.0]])
    return [
        {"descriere": "n = 4", "intrari": {"A": A}, "iesiri": {"A": g(pad(A), 4)[1:, 1:]}},
        {"descriere": "exemplul din curs", "intrari": {"A": A3}, "iesiri": {"A": g(pad(A3), 3)[1:, 1:]}},
    ]
