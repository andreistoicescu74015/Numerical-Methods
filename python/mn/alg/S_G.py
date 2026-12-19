"""Oracolul lui S_G (rezolvarea unui sistem cu G) si cazurile lui din tests/fixtures/S_G.json."""

import numpy as np

from ._comun import pad, r
from .G import g
from .UTRIS import utris


def s_g(A, b, n):
    """S_G: eliminarea fara pivotare pe A, aceiasi multiplicatori pe b, apoi UTRIS."""
    F = g(A, n)
    b = b.copy()
    for k in r(1, n - 1):
        for i in r(k + 1, n):
            b[i] = b[i] - F[i, k] * b[k]
    return utris(F, b, n), F, b


def cazuri():
    # exemplul din curs cu pivotul 10^-4, in dubla precizie (solutia corecta)
    A2 = np.array([[0.0001, 1.0], [1.0, 1.0]])
    b2 = np.array([1.0, 2.0])
    x2, F2, d2 = s_g(pad(A2), pad(b2), 2)
    assert np.allclose(A2 @ x2[1:], b2)

    # o matrice cu submatricele lider principale nesingulare
    A = np.array(
        [
            [4.0, 0.3, -0.3, -0.9],
            [-0.5, 3.0, 0.1, 1.3],
            [-0.5, -0.6, 4.5, 0.4],
            [0.1, -0.9, -0.0, 4.7],
        ]
    )
    b = np.array([-1.3, -0.5, -1.9, -1.3])
    x, F, d = s_g(pad(A), pad(b), 4)
    assert np.allclose(A @ x[1:], b)
    return [
        {"descriere": "exemplul din curs cu pivotul 1e-4, dubla precizie", "intrari": {"A": A2, "b": b2}, "iesiri": {"A": F2[1:, 1:], "b": d2[1:], "x": x2[1:]}},
        {"descriere": "n = 4, fara pivotare", "intrari": {"A": A, "b": b}, "iesiri": {"A": F[1:, 1:], "b": d[1:], "x": x[1:]}},
    ]
