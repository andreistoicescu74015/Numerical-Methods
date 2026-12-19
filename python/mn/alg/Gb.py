"""Oracolul lui Gb (eliminarea gaussiana pe o matrice banda) si cazurile lui din tests/fixtures/Gb.json."""

import numpy as np

from ._comun import pad, r


def gb(A, n, rb, qb):
    """Gb (cartea, algoritmul 2.14): eliminarea pe o matrice banda cu rb diagonale sub si qb peste."""
    A = A.copy()
    for k in r(1, n - 1):
        for i in r(k + 1, min(k + rb, n)):
            A[i, k] = A[i, k] / A[k, k]
        for i in r(k + 1, min(k + rb, n)):
            for j in r(k + 1, min(k + qb, n)):
                A[i, j] = A[i, j] - A[i, k] * A[k, j]
    return A


def cazuri():
    # exemplul din biblioteca: tridiagonala, r = q = 1
    A5 = np.array(
        [
            [2.0, 1.0, 0.0, 0.0, 0.0],
            [4.0, 3.0, 1.0, 0.0, 0.0],
            [0.0, 3.0, 4.0, 1.0, 0.0],
            [0.0, 0.0, 2.0, 3.0, 1.0],
            [0.0, 0.0, 0.0, 1.0, 2.0],
        ]
    )
    F5 = gb(pad(A5), 5, 1, 1)
    assert np.allclose((np.tril(F5[1:, 1:], -1) + np.eye(5)) @ np.triu(F5[1:, 1:]), A5)

    # banda cu r = 2, q = 1, diagonal dominanta, ca eliminarea fara pivotare sa aiba pivoti nenuli
    A6 = np.array(
        [
            [6.0, -0.4, 0.0, 0.0, 0.0, 0.0],
            [-0.7, 4.9, 0.3, 0.0, 0.0, 0.0],
            [-0.6, -1.8, 6.7, 0.0, 0.0, 0.0],
            [0.0, -0.5, -0.1, 4.9, -1.2, 0.0],
            [0.0, 0.0, 0.0, -0.4, 5.5, 0.6],
            [0.0, 0.0, 0.0, 1.2, 0.7, 6.4],
        ]
    )
    F6 = gb(pad(A6), 6, 2, 1)
    assert np.allclose((np.tril(F6[1:, 1:], -1) + np.eye(6)) @ np.triu(F6[1:, 1:]), A6)
    return [
        {"descriere": "tridiagonala 5x5 din biblioteca", "intrari": {"A": A5, "r": 1, "q": 1}, "iesiri": {"A": F5[1:, 1:]}},
        {"descriere": "banda 6x6 cu r = 2, q = 1", "intrari": {"A": A6, "r": 2, "q": 1}, "iesiri": {"A": F6[1:, 1:]}},
    ]
