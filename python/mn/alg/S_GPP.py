"""Oracolul lui S_GPP (rezolvarea unui sistem cu GPP) si cazurile lui din tests/fixtures/S_GPP.json."""

import numpy as np

from ._comun import pad, r
from .GPP import gpp
from .UTRIS import utris


def s_gpp(A, b, n):
    F, p = gpp(A, n)
    b = b.copy()
    for k in r(1, n - 1):
        b[k], b[p[k]] = b[p[k]], b[k]
        for i in r(k + 1, n):
            b[i] = b[i] - F[i, k] * b[k]
    return utris(F, b, n), F, p, b


def cazuri():
    A = np.array(
        [
            [0.1, -1.2, -0.6, -0.2],
            [0.9, 1.1, -1.3, -0.8],
            [0.6, -2.0, -0.5, -0.1],
            [1.3, 0.7, -0.3, -0.4],
        ]
    )
    b = np.array([-1.3, -0.5, -1.9, -1.3])
    x, F, p, d = s_gpp(pad(A), pad(b), 4)
    assert np.allclose(A @ x[1:], b)
    return [{"descriere": "n = 4", "intrari": {"A": A, "b": b}, "iesiri": {"A": F[1:, 1:], "p": p[1:], "b": d[1:], "x": x[1:]}}]
