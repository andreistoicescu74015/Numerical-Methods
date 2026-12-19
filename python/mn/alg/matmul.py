"""Oracolul lui matmul (inmultirea a doua matrice) si cazurile lui din tests/fixtures/matmul.json."""

import numpy as np

from ._comun import pad, r


def mm(A, B, m, l, n):
    C = np.zeros((m + 1, n + 1))
    for j in r(1, n):
        for i in r(1, m):
            for k in r(1, l):
                C[i, j] = C[i, j] + A[i, k] * B[k, j]
    return C


def cazuri():
    A = np.array([[-0.6, 2.0], [0.8, -1.2], [0.1, 0.6]])
    B = np.array([[-0.2, 0.7, -0.1, 0.7], [1.4, -0.7, 0.2, -0.5]])
    C = mm(pad(A), pad(B), 3, 2, 4)
    return [{"descriere": "3x2 ori 2x4", "intrari": {"A": A, "B": B}, "iesiri": {"C": C[1:, 1:]}}]
