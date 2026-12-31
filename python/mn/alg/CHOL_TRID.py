"""Oracolul lui CHOL_TRID (factorizarea Cholesky a unei matrice tridiagonale) si cazurile lui din tests/fixtures/CHOL_TRID.json."""

import math

import numpy as np

from ._comun import pad, r


def chol_trid(T, n):
    """T = L L^T, cu L inferior bidiagonala scrisa peste diagonala si subdiagonala lui T."""
    T = T.copy()
    T[1, 1] = math.sqrt(T[1, 1])
    T[2, 1] = T[2, 1] / T[1, 1]
    for k in r(2, n):
        T[k, k] = math.sqrt(T[k, k] - T[k, k - 1] ** 2)
        if k < n:
            T[k + 1, k] = T[k + 1, k] / T[k, k]
    return T


def cazuri():
    # exemplul de pornire: L are diagonala 2, 3, 1, 2 si subdiagonala 1, -2, 3
    intreg = np.array(
        [
            [4.0, 2.0, 0.0, 0.0],
            [2.0, 10.0, -6.0, 0.0],
            [0.0, -6.0, 5.0, 3.0],
            [0.0, 0.0, 3.0, 13.0],
        ]
    )
    # matricea celei de-a doua diferente
    diferente = 2 * np.eye(5) - np.eye(5, k=1) - np.eye(5, k=-1)
    zecimal = np.array([[2.5, -0.7, 0.0], [-0.7, 1.9, 1.1], [0.0, 1.1, 3.2]])
    rez = []
    for descriere, T in (("factor cu numere intregi, n = 4", intreg), ("2 pe diagonala si -1 langa ea, n = 5", diferente), ("elemente zecimale, n = 3", zecimal)):
        F = chol_trid(pad(T), len(T))[1:, 1:]
        assert np.allclose(np.tril(F), np.linalg.cholesky(T), atol=1e-14)
        assert np.array_equal(np.triu(F, 1), np.triu(T, 1))
        rez.append({"descriere": descriere, "intrari": {"T": T}, "iesiri": {"T": F}})
    return rez
