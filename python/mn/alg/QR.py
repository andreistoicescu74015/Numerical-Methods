"""Oracolul lui QR (triangularizarea ortogonala cu reflectori) si cazurile lui din tests/fixtures/QR.json."""

import math

import numpy as np

from ._comun import pad, r, sgn


def qr(A, m, n):
    """Algoritmul QR din curs. Intoarce A, cu R in triunghiul superior si partea de sub diagonala
    a vectorilor Householder scalati in locul zerourilor, si beta (beta[k] = u_kk)."""
    A = A.copy()
    s = min(m - 1, n)
    beta = np.zeros(s + 1)
    for k in r(1, s):
        sigma = math.sqrt(sum(A[i, k] ** 2 for i in r(k, m)))
        if sigma != 0:
            sigma = sgn(A[k, k]) * sigma
            for i in r(k, m):
                A[i, k] = A[i, k] / sigma
            beta[k] = 1 + A[k, k]
            # u_kk sta si in A pana la sfarsitul pasului
            A[k, k] = beta[k]
            for j in r(k + 1, n):
                nu = sum(A[i, k] * A[i, j] for i in r(k, m)) / beta[k]
                for i in r(k, m):
                    A[i, j] = A[i, j] - nu * A[i, k]
            A[k, k] = -sigma
    return A, beta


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
    R, beta = qr(pad(A), 6, 4)
    # R, fara partea de sub diagonala, este cel de la NumPy pana la semnul liniilor
    assert np.allclose(np.abs(np.triu(R[1:, 1:])[:4]), np.abs(np.linalg.qr(A)[1]))

    At = np.array([[2.0, 3.0], [-1.0, 1.0], [2.0, -1.0]])
    Rt, bt = qr(pad(At), 3, 2)
    # valorile de pe slide: u_1 = (5/3, -1/3, 2/3), beta_1 = 5/3, R cu diagonala (-3, -sqrt(10))
    assert np.allclose(bt[1:], [5 / 3, 1 + 1.8 / np.sqrt(10)])
    assert np.allclose(Rt[1:, 1:], [[-3, -1], [-1 / 3, -np.sqrt(10)], [2 / 3, -2.6 / np.sqrt(10)]])

    Al = np.array([[0.0, 1.4, 1.2, -0.5, -0.3], [-0.5, 0.6, -0.1, 0.7, -1.8], [1.6, -0.1, 0.7, -0.1, -0.4]])
    Rl, bl = qr(pad(Al), 3, 5)
    return [
        {"descriere": "A 6x4", "intrari": {"A": A}, "iesiri": {"A": R[1:, 1:], "β": beta[1:]}},
        {"descriere": "exemplul din curs, 3x2", "intrari": {"A": At}, "iesiri": {"A": Rt[1:, 1:], "β": bt[1:]}},
        {"descriere": "matrice lata, 3x5", "intrari": {"A": Al}, "iesiri": {"A": Rl[1:, 1:], "β": bl[1:]}},
    ]
