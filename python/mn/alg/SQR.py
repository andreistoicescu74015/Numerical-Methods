"""Oracolul lui SQR (solutia in sensul celor mai mici patrate, cu QR) si cazurile lui din tests/fixtures/SQR.json."""

import math

import numpy as np

from ._comun import pad, r
from .QR import qr


def sqr(A, b, m, n):
    """Algoritmul SQR din curs, pornit de la iesirea lui QR: solutia in sensul celor mai mici
    patrate. Intoarce x, A si beta de la QR, b transformat (d = Q^T b) si norma reziduului."""
    A, beta = qr(A, m, n)
    b = b.copy()
    for k in r(1, n):
        t = A[k, k]
        A[k, k] = beta[k]
        nu = sum(A[i, k] * b[i] for i in r(k, m)) / beta[k]
        for i in r(k, m):
            b[i] = b[i] - nu * A[i, k]
        A[k, k] = t
    x = np.zeros(n + 1)
    for k in r(n, 1, -1):
        x[k] = (b[k] - sum(A[k, j] * x[j] for j in r(k + 1, n))) / A[k, k]
    rez = math.sqrt(sum(b[i] ** 2 for i in r(n + 1, m)))
    return x, A, beta, b, rez


def cazuri():
    A = np.array(
        [
            [0.2, -0.2, -2.5, -0.5],
            [-0.0, 0.1, -1.5, -0.5],
            [-1.0, -0.8, 1.1, -0.8],
            [-0.0, 0.9, -0.6, -0.1],
            [0.1, 0.1, -1.2, 0.1],
            [1.4, -1.5, 0.9, 0.1],
        ]
    )
    b = np.array([-0.3, 1.5, -0.4, -0.3, 0.4, -0.1])
    x, R, beta, d, rez = sqr(pad(A), pad(b), 6, 4)
    assert np.allclose(x[1:], np.linalg.lstsq(A, b, rcond=None)[0])

    At = np.array([[2.0, 3.0], [-1.0, 1.0], [2.0, -1.0]])
    bt = np.array([1.0, 2.0, 3.0])
    xt, Rt, betat, dt, rezt = sqr(pad(At), pad(bt), 3, 2)
    # exemplul din curs: x = (2/3, 0), reziduul minim sqrt(10)
    assert np.allclose(xt[1:], [2 / 3, 0]) and np.isclose(rezt, np.sqrt(10))
    return [
        {"descriere": "A 6x4, b 6", "intrari": {"A": A, "b": b}, "iesiri": {"A": R[1:, 1:], "β": beta[1:], "b": d[1:], "x": x[1:], "r": rez}},
        {"descriere": "exemplul din curs, 3x2", "intrari": {"A": At, "b": bt}, "iesiri": {"A": Rt[1:, 1:], "β": betat[1:], "b": dt[1:], "x": xt[1:], "r": rezt}},
    ]
