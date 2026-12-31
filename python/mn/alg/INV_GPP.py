"""Oracolul lui INV_GPP (inversa unei matrice nesingulare) si cazurile lui din tests/fixtures/INV_GPP.json."""

import numpy as np

from ._comun import pad, r
from .GPP import gpp
from .UINV import uinv


def inv_gpp(A, n):
    """A^-1 peste A: GPP, inversa lui U, apoi M_k si P_k la dreapta, pentru k = n-1 : -1 : 1."""
    A, p = gpp(A, n)
    A = uinv(A, n)
    g = np.zeros(n + 1)
    for k in r(n - 1, 1, -1):
        for i in r(k + 1, n):
            g[i] = A[i, k]
        for i in r(1, k):
            A[i, k] = A[i, k] - sum(A[i, t] * g[t] for t in r(k + 1, n))
        for i in r(k + 1, n):
            A[i, k] = -sum(A[i, t] * g[t] for t in r(k + 1, n))
        if p[k] != k:
            for i in r(1, n):
                A[i, k], A[i, p[k]] = A[i, p[k]], A[i, k]
    return A, p


def cazuri():
    # exemplul de pornire: rezultatul iese exact
    exact = np.array([[0.0, 1.0, 2.0], [1.0, 0.0, 3.0], [4.0, -3.0, 8.0]])
    zecimal = np.array(
        [
            [0.1, -1.2, -0.6, -0.2],
            [0.9, 1.1, -1.3, -0.8],
            [0.6, -2.0, -0.5, -0.1],
            [1.3, 0.7, -0.3, -0.4],
        ]
    )
    # pivotii sunt deja pe diagonala, deci nicio interschimbare
    fara_schimb = np.array([[4.0, 1.0, 0.0], [1.0, 3.0, -1.0], [2.0, 0.5, 5.0]])
    rez = []
    for descriere, A, schimburi in (("rezultat exact, n = 3, doua interschimbari", exact, 2), ("elemente zecimale, n = 4", zecimal, 2), ("fara interschimbari, n = 3", fara_schimb, 0)):
        n = len(A)
        X, p = inv_gpp(pad(A), n)
        X = X[1:, 1:]
        assert sum(p[k] != k for k in r(1, n - 1)) == schimburi, descriere
        assert np.allclose(X, np.linalg.inv(A), atol=1e-13)
        assert np.allclose(A @ X, np.eye(n), atol=1e-13) and np.allclose(X @ A, np.eye(n), atol=1e-13)
        rez.append({"descriere": descriere, "intrari": {"A": A}, "iesiri": {"A": X}})
    return rez
