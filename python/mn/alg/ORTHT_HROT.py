"""Oracolul lui ORTHT_HROT (triangularizarea cu rotatii a unei matrice superior Hessenberg (n + 1) x n) si cazurile lui
din tests/fixtures/ORTHT_HROT.json."""

import math

import numpy as np

from ._comun import pad, r
from .ORTHT_H import INTREGI, ZECIMALE


def ortht_hrot(H, n):
    """Problema 3.5 din seminar, cu rotatii. Intoarce c, s si H, cu R scris peste ea."""
    H = H.copy()
    c = np.zeros(n + 1)
    s = np.zeros(n + 1)
    for k in r(1, n):
        ro = math.sqrt(H[k, k] ** 2 + H[k + 1, k] ** 2)
        c[k] = H[k, k] / ro
        s[k] = H[k + 1, k] / ro
        H[k, k] = ro
        H[k + 1, k] = 0
        for j in r(k + 1, n):
            tau = c[k] * H[k, j] + s[k] * H[k + 1, j]
            H[k + 1, j] = -s[k] * H[k, j] + c[k] * H[k + 1, j]
            H[k, j] = tau
    return c, s, H


def cazuri():
    c, s, R = ortht_hrot(pad(INTREGI), 3)
    assert np.allclose(R[1:, 1:], [[5, 4, 5], [0, 5, 4], [0, 0, 5], [0, 0, 0]])
    assert np.allclose(c[1:], 0.6) and np.allclose(s[1:], 0.8)
    cz, sz, Rz = ortht_hrot(pad(ZECIMALE), 4)
    assert np.allclose(np.abs(Rz[1:5, 1:]), np.abs(np.linalg.qr(ZECIMALE)[1])) and (np.diag(Rz[1:, 1:]) > 0).all()
    Q = np.eye(5)
    for k in r(1, 4):
        P = np.eye(5)
        P[k - 1 : k + 1, k - 1 : k + 1] = [[cz[k], sz[k]], [-sz[k], cz[k]]]
        Q = Q @ P.T
    assert np.allclose(Q @ Rz[1:, 1:], ZECIMALE)
    return [
        {"descriere": "numere intregi, 4x3", "intrari": {"H": INTREGI}, "iesiri": {"c": c[1:], "s": s[1:], "H": R[1:, 1:]}},
        {"descriere": "H 5x4", "intrari": {"H": ZECIMALE}, "iesiri": {"c": cz[1:], "s": sz[1:], "H": Rz[1:, 1:]}},
    ]
