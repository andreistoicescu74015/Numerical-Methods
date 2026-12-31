"""Oracolul lui S_LU (rezolvarea unui sistem cu factorizarea LU) si cazurile lui din tests/fixtures/S_LU.json."""

import numpy as np

from ._comun import pad, r
from .LTRIS import ltris
from .LU import crout
from .UTRIS import utris


def s_lu(A, b, n):
    """A = LU (Crout), L y = b, U x = y, cu L si U scoase din matricea compacta."""
    F = crout(A, n)
    L = np.zeros_like(F)
    U = np.zeros_like(F)
    for k in r(1, n):
        for i in r(k, n):
            L[i, k] = F[i, k]
        U[k, k] = 1
        for j in r(k + 1, n):
            U[k, j] = F[k, j]
    y = ltris(L, b, n)
    return utris(U, y, n), F, L, U, y


def cazuri():
    # exemplul de pornire, cu solutia (1, 1, 1)
    pornire = (np.array([[1.0, 2.0, 1.0], [2.0, 1.0, 2.0], [1.0, 1.0, 2.0]]), np.array([4.0, 5.0, 4.0]))
    zecimal = (
        np.array(
            [
                [4.0, 0.3, -0.3, -0.9],
                [-0.5, 3.0, 0.1, 1.3],
                [-0.5, -0.6, 4.5, 0.4],
                [0.1, -0.9, -0.2, 4.7],
            ]
        ),
        np.array([1.5, -2.0, 0.7, 3.1]),
    )
    rez = []
    for descriere, (A, b) in (("solutia (1, 1, 1), n = 3", pornire), ("elemente zecimale, n = 4", zecimal)):
        x, F, L, U, y = s_lu(pad(A), pad(b), len(A))
        assert np.allclose(L[1:, 1:] @ U[1:, 1:], A, atol=1e-14)
        assert np.allclose(x[1:], np.linalg.solve(A, b), atol=1e-14)
        rez.append({"descriere": descriere, "intrari": {"A": A, "b": b}, "iesiri": {"A": F[1:, 1:], "L": L[1:, 1:], "U": U[1:, 1:], "y": y[1:], "x": x[1:]}})
    # UTRIS pe matricea compacta imparte la diagonala lui L si da alt vector, fara nicio eroare
    A, b = pornire
    F = crout(pad(A), 3)
    assert np.allclose(utris(F, ltris(F, pad(b), 3), 3)[1:], [11 / 3, -1 / 3, 1])
    return rez
