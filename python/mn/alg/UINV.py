"""Oracolul lui UINV (inversa unei matrice superior triunghiulare) si cazurile lui din tests/fixtures/UINV.json."""

import numpy as np

from ._comun import pad, r


def uinv(U, n):
    """X = U^-1, scrisa peste triunghiul superior al lui U, cu coloanele de la ultima la prima."""
    U = U.copy()
    for j in r(n, 1, -1):
        U[j, j] = 1 / U[j, j]
        for i in r(j - 1, 1, -1):
            U[i, j] = -sum(U[i, k] * U[k, j] for k in r(i + 1, j)) / U[i, i]
    return U


def cazuri():
    # exemplul de pornire
    intreg = np.array([[2.0, 1.0, -1.0], [0.0, 3.0, 2.0], [0.0, 0.0, 4.0]])
    zecimal = np.array(
        [
            [3.2, -0.7, 0.4, 1.1],
            [0.0, -2.5, 0.9, -0.3],
            [0.0, 0.0, 1.6, 0.8],
            [0.0, 0.0, 0.0, -4.1],
        ]
    )
    rez = []
    for descriere, U in (("elemente intregi, n = 3", intreg), ("elemente zecimale, n = 4", zecimal)):
        X = uinv(pad(U), len(U))[1:, 1:]
        assert np.allclose(X, np.linalg.inv(U), atol=1e-14)
        assert np.array_equal(np.tril(X, -1), np.zeros_like(U))
        rez.append({"descriere": descriere, "intrari": {"U": U}, "iesiri": {"U": X}})
    # elementele de sub diagonala, unde INV_GPP tine multiplicatorii, nu sunt citite si nici schimbate
    compacta = np.array([[2.0, 1.0, -1.0], [0.5, 3.0, 2.0], [-0.25, 0.75, 4.0]])
    X = uinv(pad(compacta), 3)[1:, 1:]
    assert np.array_equal(np.triu(X), uinv(pad(intreg), 3)[1:, 1:])
    assert np.array_equal(np.tril(X, -1), np.tril(compacta, -1))
    return rez
