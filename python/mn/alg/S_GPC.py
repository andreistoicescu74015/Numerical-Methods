"""Oracolul lui S_GPC (rezolvarea unui sistem cu GPC) si cazurile lui din tests/fixtures/S_GPC.json."""

import numpy as np

from ._comun import pad, r
from .GPC import gpc
from .UTRIS import utris


def s_gpc(A, b, n):
    """GPC, aceleasi interschimbari de linii si aceiasi multiplicatori pe b, UTRIS, apoi interschimbarile de
    coloane aplicate solutiei in ordine inversa."""
    F, p, q = gpc(A, n)
    b = b.copy()
    for k in r(1, n - 1):
        b[k], b[p[k]] = b[p[k]], b[k]
        for i in r(k + 1, n):
            b[i] = b[i] - F[i, k] * b[k]
    y = utris(F, b, n)
    x = y.copy()
    for k in r(n - 1, 1, -1):
        x[k], x[q[k]] = x[q[k]], x[k]
    return x, F, p, q, b, y


def cazuri():
    # exemplul de pornire, cu solutia (1, 2, 3): UTRIS da (1, 3, 2), iar q_2 = 3 pune necunoscutele la loc
    pornire = (np.array([[3.0, 1.0, 1.0], [2.0, 2.0, 0.0], [1.0, 0.0, 2.0]]), np.array([8.0, 6.0, 7.0]))
    zecimal = (
        np.array(
            [
                [0.1, -1.2, -0.6, -0.2],
                [0.9, 1.1, -1.3, -0.8],
                [0.6, -2.0, -0.5, -0.1],
                [1.3, 0.7, -0.3, -0.4],
            ]
        ),
        np.array([-1.3, -0.5, -1.9, -1.3]),
    )
    rez = []
    for descriere, (A, b) in (("solutia (1, 2, 3), n = 3", pornire), ("elemente zecimale, n = 4", zecimal)):
        x, F, p, q, d, y = s_gpc(pad(A), pad(b), len(A))
        assert np.allclose(x[1:], np.linalg.solve(A, b), atol=1e-13)
        # fara ultima bucla solutia ar fi gresita
        assert not np.allclose(A @ y[1:], b)
        rez.append({"descriere": descriere, "intrari": {"A": A, "b": b}, "iesiri": {"U": F[1:, 1:], "p": p[1:], "q": q[1:], "b": d[1:], "x": x[1:]}})
    assert np.allclose(rez[0]["iesiri"]["b"], [8, 13 / 3, 12 / 5], atol=1e-14)
    return rez
