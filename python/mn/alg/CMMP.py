"""Oracolul lui CMMP (cele mai mici patrate, cu TORT si UTRIS) si cazurile lui din tests/fixtures/CMMP.json."""

import numpy as np

from ._comun import pad, r
from .TORT import tort
from .UTRIS import utris


def cmmp(A, b, m, n):
    """Algoritmul 4.6 din laborator. Intoarce x, b transformat (d = U_n ... U_1 b), apoi R, U si beta de la TORT."""
    R, U, beta = tort(A, m, n)
    b = b.copy()
    for k in r(1, n):
        tau = sum(U[i, k] * b[i] for i in r(k, m)) / beta[k]
        for i in r(k, m):
            b[i] = b[i] - tau * U[i, k]
    return utris(R[: n + 1, :], b[: n + 1], n), b, R, U, beta


def cazuri():
    At = np.array([[2.0, 3.0], [-1.0, 1.0], [2.0, -1.0]])
    bt = np.array([1.0, 2.0, 3.0])
    xt, dt, Rt, Ut, betat = cmmp(pad(At), pad(bt), 3, 2)
    assert np.allclose(xt[1:], [2 / 3, 0]) and np.allclose(dt[1:], [-2, 0, np.sqrt(10)])

    # sistemul din laborator: x si norma reziduului sunt cele tiparite de rezolvare
    A = np.array([[9, 7, 6, 3], [4, 1, 1, 1], [0, 9, 7, 10], [0, 0, 10, 8], [0, 0, 0, 10], [0, 0, 0, 0], [7, 7, 8, 2]], dtype=float)
    b = np.array([0.0, 8.0, 0.0, 5.0, 0.0, 2.0, 4.0])
    x, d, R, U, beta = cmmp(pad(A), pad(b), 7, 4)
    assert np.allclose(x[1:], [0.5026913, -0.58716766, 0.44423577, 0.09056978])
    assert np.allclose(x[1:], np.linalg.lstsq(A, b, rcond=None)[0])
    assert np.isclose(np.linalg.norm(d[5:]), 7.411034372531828) and np.isclose(np.linalg.norm(b - A @ x[1:]), np.linalg.norm(d[5:]))
    return [
        {"descriere": "exemplul din curs, 3x2", "intrari": {"A": At, "b": bt}, "iesiri": {"x": xt[1:], "b": dt[1:], "R": Rt[1:, 1:], "U": Ut[1:, 1:], "β": betat[1:]}},
        {"descriere": "sistemul din laborator, 7x4", "intrari": {"A": A, "b": b}, "iesiri": {"x": x[1:], "b": d[1:], "R": R[1:, 1:], "U": U[1:, 1:], "β": beta[1:]}},
    ]
