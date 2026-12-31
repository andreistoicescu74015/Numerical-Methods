"""Oracolul lui NMF (norma Frobenius a unei matrice) si cazurile lui din tests/fixtures/NMF.json."""

import math

import numpy as np

from ._comun import pad, r


def nmf(A, m, n):
    nu = 0.0
    for i in r(1, m):
        for j in r(1, n):
            nu = nu + A[i, j] ** 2
    return math.sqrt(nu)


def cazuri():
    # exemplul de pornire: suma patratelor este 25
    pornire = np.array([[1.0, -2.0, 2.0], [0.0, -4.0, 0.0]])
    zecimal = np.array([[0.1, -1.2, 0.6], [0.9, 1.1, -1.3], [0.6, -2.0, -0.5], [1.3, 0.7, -0.3]])
    rez = []
    for descriere, A in (("norma 5, 2 x 3", pornire), ("elemente zecimale, 4 x 3", zecimal)):
        nu = nmf(pad(A), *A.shape)
        assert np.isclose(nu, np.linalg.norm(A, "fro"), rtol=1e-15)
        rez.append({"descriere": descriere, "intrari": {"A": A}, "iesiri": {"ν": nu}})
    assert rez[0]["iesiri"]["ν"] == 5
    return rez
