"""Oracolul lui SM_LU (sisteme cu parte dreapta multipla, AX = B) si cazurile lui din tests/fixtures/SM_LU.json."""

import numpy as np

from ._comun import pad, r
from .LTRIS import ltris
from .LU import crout
from .UTRIS import utris


def sm_lu(A, B, n, p):
    """O singura factorizare A = LU (Crout), apoi L y = b_j si U x_j = y pentru fiecare coloana a lui B."""
    F = crout(A, n)
    L = np.zeros_like(F)
    U = np.zeros_like(F)
    X = np.zeros((n + 1, p + 1))
    for k in r(1, n):
        for i in r(k, n):
            L[i, k] = F[i, k]
        U[k, k] = 1
        for j in r(k + 1, n):
            U[k, j] = F[k, j]
    for j in r(1, p):
        y = ltris(L, B[:, j], n)
        x = utris(U, y, n)
        for i in r(1, n):
            X[i, j] = x[i]
    return X, F, L, U, y, x


def cazuri():
    # exemplul de pornire, cu coloanele lui X egale cu (1, 1, 1) si (0, 1, -1)
    pornire = (np.array([[1.0, 2.0, 1.0], [2.0, 1.0, 2.0], [1.0, 1.0, 2.0]]), np.array([[4.0, 1.0], [5.0, -1.0], [4.0, -1.0]]))
    zecimal = (
        np.array(
            [
                [4.0, 0.3, -0.3, -0.9],
                [-0.5, 3.0, 0.1, 1.3],
                [-0.5, -0.6, 4.5, 0.4],
                [0.1, -0.9, -0.2, 4.7],
            ]
        ),
        np.array([[1.5, 0.0, 2.2], [-2.0, 1.0, 0.3], [0.7, -0.4, -1.1], [3.1, 2.5, 0.6]]),
    )
    # o singura coloana: solutia lui S_LU
    una = (pornire[0], np.array([[4.0], [5.0], [4.0]]))
    rez = []
    for descriere, (A, B) in (("doua coloane, n = 3", pornire), ("elemente zecimale, trei coloane, n = 4", zecimal), ("o singura coloana, n = 3", una)):
        n, p = B.shape
        X, F, L, U, y, x = sm_lu(pad(A), pad(B), n, p)
        assert np.allclose(L[1:, 1:] @ U[1:, 1:], A, atol=1e-14)
        assert np.allclose(X[1:, 1:], np.linalg.solve(A, B), atol=1e-14)
        rez.append({"descriere": descriere, "intrari": {"A": A, "B": B}, "iesiri": {"A": F[1:, 1:], "L": L[1:, 1:], "U": U[1:, 1:], "y": y[1:], "x": x[1:], "X": X[1:, 1:]}})
    return rez
