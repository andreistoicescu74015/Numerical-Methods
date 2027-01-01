"""Oracolul lui TORT (triangularizarea ortogonala cu vectori Householder nescalati) si cazurile lui din
tests/fixtures/TORT.json."""

import math

import numpy as np

from ._comun import pad, r, sgn


def tort(A, m, n):
    """Algoritmul 4.4 din laborator. Intoarce A, cu R scris peste ea, U, cu vectorii u_k pe coloane, si beta."""
    A = A.copy()
    p = min(m - 1, n)
    U = np.zeros((m + 1, n + 1))
    beta = np.zeros(p + 1)
    for k in r(1, p):
        sigma = sgn(A[k, k]) * math.sqrt(sum(A[i, k] ** 2 for i in r(k, m)))
        if sigma == 0:
            beta[k] = 0
        else:
            U[k, k] = A[k, k] + sigma
            for i in r(k + 1, m):
                U[i, k] = A[i, k]
            beta[k] = sigma * U[k, k]
            A[k, k] = -sigma
            for i in r(k + 1, m):
                A[i, k] = 0
            for j in r(k + 1, n):
                tau = sum(U[i, k] * A[i, j] for i in r(k, m)) / beta[k]
                for i in r(k, m):
                    A[i, j] = A[i, j] - tau * U[i, k]
    return A, U, beta


def cazuri():
    At = np.array([[2.0, 3.0], [-1.0, 1.0], [2.0, -1.0]])
    Rt, Ut, bt = tort(pad(At), 3, 2)
    # u_1 si beta_1 tiparite de rezolvarea laboratorului, R de pe slide
    assert np.allclose(Ut[1:, 1], [5, -1, 2]) and np.isclose(bt[1], 15)
    assert np.allclose(Rt[1:, 1:], [[-3, -1], [0, -np.sqrt(10)], [0, 0]])

    # matricea din laborator, aproape Hessenberg; diagonala lui R este cea din rezolvare
    A = np.array([[9, 7, 6, 3], [4, 1, 1, 1], [0, 9, 7, 10], [0, 0, 10, 8], [0, 0, 0, 10], [0, 0, 0, 0], [7, 7, 8, 2]], dtype=float)
    R, U, beta = tort(pad(A), 7, 4)
    assert np.allclose(np.diag(R[1:, 1:]), [-12.083, 9.3721, 10.1443, -10.7037], atol=5e-5)
    assert np.allclose(np.abs(R[1:5, 1:]), np.abs(np.linalg.qr(A)[1]))

    Al = np.array([[0.0, 1.4, 1.2, -0.5, -0.3], [-0.5, 0.6, -0.1, 0.7, -1.8], [1.6, -0.1, 0.7, -0.1, -0.4]])
    Rl, Ul, bl = tort(pad(Al), 3, 5)
    Q = np.eye(3)
    for k in r(1, 2):
        Q = Q @ (np.eye(3) - np.outer(Ul[1:, k], Ul[1:, k]) / bl[k])
    assert np.allclose(Q @ Rl[1:, 1:], Al)
    return [
        {"descriere": "exemplul din curs, 3x2", "intrari": {"A": At}, "iesiri": {"A": Rt[1:, 1:], "U": Ut[1:, 1:], "β": bt[1:]}},
        {"descriere": "matricea din laborator, 7x4", "intrari": {"A": A}, "iesiri": {"A": R[1:, 1:], "U": U[1:, 1:], "β": beta[1:]}},
        {"descriere": "matrice lata, 3x5", "intrari": {"A": Al}, "iesiri": {"A": Rl[1:, 1:], "U": Ul[1:, 1:], "β": bl[1:]}},
    ]
