"""Oracolul lui ORTHT_H (triangularizarea cu reflectori a unei matrice superior Hessenberg (n + 1) x n) si cazurile lui
din tests/fixtures/ORTHT_H.json."""

import math

import numpy as np

from ._comun import pad, r, sgn


def ortht_h(H, n):
    """Problema 3.5 din seminar, cu reflectori. Intoarce U, cu vectorii u_k pe coloane, beta si H, cu R scris peste ea."""
    H = H.copy()
    U = np.zeros((n + 2, n + 1))
    beta = np.zeros(n + 1)
    for k in r(1, n):
        sigma = sgn(H[k, k]) * math.sqrt(H[k, k] ** 2 + H[k + 1, k] ** 2)
        U[k, k] = H[k, k] + sigma
        U[k + 1, k] = H[k + 1, k]
        beta[k] = U[k, k] * sigma
        H[k, k] = -sigma
        H[k + 1, k] = 0
        for j in r(k + 1, n):
            tau = (U[k, k] * H[k, j] + U[k + 1, k] * H[k + 1, j]) / beta[k]
            H[k, j] = H[k, j] - tau * U[k, k]
            H[k + 1, j] = H[k + 1, j] - tau * U[k + 1, k]
    return U, beta, H


# matrice superior Hessenberg cu n + 1 linii; pe prima, sigma = 5 la fiecare pas
INTREGI = np.array([[3.0, 0.0, 3.0], [4.0, 5.0, 4.0], [0.0, 4.0, 5.0], [0.0, 0.0, 4.0]])
ZECIMALE = np.array(
    [
        [-0.7, 1.3, 0.2, 0.9],
        [1.1, 0.4, -1.6, 0.3],
        [0.0, -0.8, 0.5, 2.1],
        [0.0, 0.0, 1.4, -0.6],
        [0.0, 0.0, 0.0, 0.9],
    ]
)


def cazuri():
    U, beta, R = ortht_h(pad(INTREGI), 3)
    assert np.allclose(R[1:, 1:], [[-5, -4, -5], [0, -5, -4], [0, 0, -5], [0, 0, 0]]) and np.allclose(beta[1:], 40)
    Uz, bz, Rz = ortht_h(pad(ZECIMALE), 4)
    assert np.allclose(np.abs(Rz[1:5, 1:]), np.abs(np.linalg.qr(ZECIMALE)[1]))
    Q = np.eye(5)
    for k in r(1, 4):
        Q = Q @ (np.eye(5) - np.outer(Uz[1:, k], Uz[1:, k]) / bz[k])
    assert np.allclose(Q @ Rz[1:, 1:], ZECIMALE)
    return [
        {"descriere": "numere intregi, 4x3", "intrari": {"H": INTREGI}, "iesiri": {"U": U[1:, 1:], "β": beta[1:], "H": R[1:, 1:]}},
        {"descriere": "H 5x4", "intrari": {"H": ZECIMALE}, "iesiri": {"U": Uz[1:, 1:], "β": bz[1:], "H": Rz[1:, 1:]}},
    ]
