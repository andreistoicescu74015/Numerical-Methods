"""Oracolul lui LINV (inversa unei matrice inferior triunghiulare) si cazurile lui din tests/fixtures/LINV.json."""

import numpy as np

from ._comun import pad, r


def linv(L, n):
    """X = L^-1, scrisa peste triunghiul inferior al lui L, coloana cu coloana."""
    L = L.copy()
    for j in r(1, n):
        L[j, j] = 1 / L[j, j]
        for i in r(j + 1, n):
            L[i, j] = -sum(L[i, k] * L[k, j] for k in r(j, i - 1)) / L[i, i]
    return L


def cazuri():
    # exemplul de pornire
    intreg = np.array([[2.0, 0.0, 0.0], [1.0, 3.0, 0.0], [-1.0, 2.0, 4.0]])
    zecimal = np.array(
        [
            [4.0, 0.0, 0.0, 0.0],
            [-0.5, 3.0, 0.0, 0.0],
            [-0.5, -0.6, 4.5, 0.0],
            [0.1, -0.9, -0.0, 4.7],
        ]
    )
    rez = []
    for descriere, L in (("elemente intregi, n = 3", intreg), ("elemente zecimale, n = 4", zecimal)):
        X = linv(pad(L), len(L))[1:, 1:]
        assert np.allclose(X, np.linalg.inv(L), atol=1e-14)
        assert np.array_equal(np.triu(X, 1), np.zeros_like(L))
        rez.append({"descriere": descriere, "intrari": {"L": L}, "iesiri": {"L": X}})
    # elementele de deasupra diagonalei nu sunt citite si nici schimbate
    plina = np.array([[2.0, 5.0, -3.0], [1.0, 3.0, 7.0], [-1.0, 2.0, 4.0]])
    X = linv(pad(plina), 3)[1:, 1:]
    assert np.array_equal(np.tril(X), linv(pad(intreg), 3)[1:, 1:])
    assert np.array_equal(np.triu(X, 1), np.triu(plina, 1))
    return rez
