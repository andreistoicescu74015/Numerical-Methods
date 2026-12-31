"""Oracolul lui MM_LU (produsul LU al unor matrice triunghiulare) si cazurile lui din tests/fixtures/MM_LU.json."""

import numpy as np

from ._comun import pad, r


def mm_lu(L, U, n):
    """A = L U, cu suma dupa k oprita la min(i, j)."""
    A = np.zeros((n + 1, n + 1))
    for i in r(1, n):
        for j in r(1, i):
            A[i, j] = 0
            for k in r(1, j):
                A[i, j] = A[i, j] + L[i, k] * U[k, j]
        for j in r(i + 1, n):
            A[i, j] = 0
            for k in r(1, i):
                A[i, j] = A[i, j] + L[i, k] * U[k, j]
    return A


def cazuri():
    # exemplul de pornire
    intreg = (np.array([[2.0, 0.0, 0.0], [1.0, 3.0, 0.0], [4.0, 1.0, 2.0]]), np.array([[1.0, 2.0, 1.0], [0.0, 1.0, 3.0], [0.0, 0.0, 2.0]]))
    zecimal = (
        np.array([[0.4, 0.0, 0.0, 0.0], [-0.5, 0.0, 0.0, 0.0], [1.5, -0.6, 2.5, 0.0], [0.1, -0.9, 0.3, -1.7]]),
        np.array([[1.2, -0.7, 0.4, 1.1], [0.0, -2.5, 0.9, -0.3], [0.0, 0.0, 0.0, 0.8], [0.0, 0.0, 0.0, -0.1]]),
    )
    rez = []
    for descriere, (L, U) in (("elemente intregi, n = 3", intreg), ("elemente zecimale, cu zerouri pe diagonale, n = 4", zecimal)):
        A = mm_lu(pad(L), pad(U), len(L))[1:, 1:]
        assert np.allclose(A, L @ U, atol=1e-15)
        rez.append({"descriere": descriere, "intrari": {"L": L, "U": U}, "iesiri": {"A": A}})
    return rez
