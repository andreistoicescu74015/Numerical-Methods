"""Oracolul lui STRASSEN (produsul cu 7 inmultiri de blocuri, un nivel) si cazurile lui din tests/fixtures/STRASSEN.json."""

import numpy as np

from ._comun import pad
from .matmul import mm


def strassen(A, B, n):
    k = n // 2

    def bloc(M, i, j):
        return pad(M[1 + i * k : 1 + (i + 1) * k, 1 + j * k : 1 + (j + 1) * k])

    A11, A12, A21, A22 = bloc(A, 0, 0), bloc(A, 0, 1), bloc(A, 1, 0), bloc(A, 1, 1)
    B11, B12, B21, B22 = bloc(B, 0, 0), bloc(B, 0, 1), bloc(B, 1, 0), bloc(B, 1, 1)
    M1 = mm(A11 + A22, B11 + B22, k, k, k)
    M2 = mm(A12 - A22, B21 + B22, k, k, k)
    M3 = mm(A22, B21 - B11, k, k, k)
    M4 = mm(A11 + A12, B22, k, k, k)
    M5 = mm(A21 + A22, B11, k, k, k)
    M6 = mm(A11, B12 - B22, k, k, k)
    M7 = mm(A21 - A11, B11 + B12, k, k, k)
    C = np.zeros((n + 1, n + 1))
    C[1 : k + 1, 1 : k + 1] = (M1 + M2 + M3 - M4)[1:, 1:]
    C[1 : k + 1, k + 1 : n + 1] = (M4 + M6)[1:, 1:]
    C[k + 1 : n + 1, 1 : k + 1] = (M3 + M5)[1:, 1:]
    C[k + 1 : n + 1, k + 1 : n + 1] = (M1 - M5 + M6 + M7)[1:, 1:]
    return C


def cazuri():
    rez = []
    for descriere, A, B in (
        (
            "exemplul de pornire, n = 4",
            [[1.0, 2.0, 0.0, 1.0], [3.0, 1.0, 1.0, 0.0], [0.0, 1.0, 2.0, 1.0], [1.0, 0.0, 1.0, 3.0]],
            [[2.0, 0.0, 1.0, 1.0], [1.0, 1.0, 0.0, 2.0], [0.0, 3.0, 1.0, 0.0], [1.0, 0.0, 2.0, 1.0]],
        ),
        ("n = 2, blocuri de un element", [[1.0, 2.0], [3.0, 4.0]], [[5.0, 6.0], [7.0, 8.0]]),
        (
            "n = 4, cu zecimale",
            [[0.3, -1.2, 0.7, 2.1], [-0.4, 0.9, 1.6, -0.8], [1.1, 0.2, -0.5, 0.6], [-1.7, 0.4, 0.3, 1.3]],
            [[-0.6, 0.8, 0.1, -1.4], [1.9, -0.3, 0.7, 0.2], [0.5, 1.2, -0.9, 0.4], [-0.1, 0.6, 1.5, -0.7]],
        ),
    ):
        A, B = np.array(A), np.array(B)
        C = strassen(pad(A), pad(B), len(A))[1:, 1:]
        assert np.allclose(C, A @ B, atol=1e-14)
        rez.append({"descriere": descriere, "intrari": {"A": A, "B": B}, "iesiri": {"C": C}})
    return rez
