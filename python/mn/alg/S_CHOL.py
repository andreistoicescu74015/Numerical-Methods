"""Oracolul lui S_CHOL (sistem cu matricea simetrica si pozitiv definita) si cazurile lui din tests/fixtures/S_CHOL.json."""

import numpy as np

from ._comun import pad
from .CHOL import chol
from .LTRIS import ltris
from .UTRIS import utris


def s_chol(A, b, n):
    """A = L L^T (CHOL), apoi L y = b si L^T x = y. L ramane in triunghiul inferior al lui A."""
    F = chol(A, n)
    y = ltris(F, b, n)
    return utris(F.T, y, n), F, y


def cazuri():
    # exemplul de pornire, cu solutia (1, 1, 1) si cu factorul intreg
    pornire = (np.array([[4.0, 2.0, 2.0], [2.0, 5.0, 3.0], [2.0, 3.0, 6.0]]), np.array([8.0, 10.0, 11.0]))
    zecimal = (
        np.array(
            [
                [4.2, 0.6, -0.3, 0.9],
                [0.6, 3.1, 0.4, -1.2],
                [-0.3, 0.4, 5.0, 0.7],
                [0.9, -1.2, 0.7, 2.8],
            ]
        ),
        np.array([1.5, -2.0, 0.7, 3.1]),
    )
    rez = []
    for descriere, (A, b) in (("solutia (1, 1, 1), n = 3", pornire), ("elemente zecimale, n = 4", zecimal)):
        x, F, y = s_chol(pad(A), pad(b), len(A))
        assert np.allclose(np.tril(F[1:, 1:]), np.linalg.cholesky(A), atol=1e-14)
        assert np.array_equal(np.triu(F[1:, 1:], 1), np.triu(A, 1))
        assert np.allclose(x[1:], np.linalg.solve(A, b), atol=1e-14)
        rez.append({"descriere": descriere, "intrari": {"A": A, "b": b}, "iesiri": {"A": F[1:, 1:], "y": y[1:], "x": x[1:]}})
    return rez
