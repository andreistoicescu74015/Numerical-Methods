"""Oracolul lui IT_QRE (un pas QR cu deplasare explicita pe o matrice Hessenberg) si cazurile lui din tests/fixtures/IT_QRE.json."""

import math

import numpy as np

from ._comun import pad, r


def it_qre(H, n):
    """Un pas QR cu deplasarea h_nn, cu rotatii, pe tablouri cu indici de la 1. Intoarce (H, c, s)."""
    H = H.copy()
    c = np.zeros(n)
    s = np.zeros(n)
    mu = H[n, n]
    for i in r(1, n):
        H[i, i] = H[i, i] - mu
    for k in r(1, n - 1):
        ro = math.sqrt(H[k, k] ** 2 + H[k + 1, k] ** 2)
        if ro == 0:
            c[k] = 1
            s[k] = 0
        else:
            c[k] = H[k, k] / ro
            s[k] = H[k + 1, k] / ro
        H[k, k] = ro
        H[k + 1, k] = 0
        for j in r(k + 1, n):
            tau = H[k, j]
            H[k, j] = c[k] * tau + s[k] * H[k + 1, j]
            H[k + 1, j] = -s[k] * tau + c[k] * H[k + 1, j]
    for k in r(1, n - 1):
        for i in r(1, k + 1):
            tau = H[i, k]
            H[i, k] = tau * c[k] + H[i, k + 1] * s[k]
            H[i, k + 1] = -tau * s[k] + H[i, k + 1] * c[k]
    for i in r(1, n):
        H[i, i] = H[i, i] + mu
    return H, c, s


def cazuri():
    toate = [
        ("forma Hessenberg data de HQR, 3x3", [[1.0, -5.0, 0.0], [-5.0, 3.6, -0.2], [0.0, -0.2, 1.4]]),
        ("matricea companion din curs, 4x4", [[2.0, 3.0, 2.0, -6.0], [1.0, 0.0, 0.0, 0.0], [0.0, 1.0, 0.0, 0.0], [0.0, 0.0, 1.0, 0.0]]),
        (
            "nesimetrica, 5x5",
            [[0.7, -1.1, 0.4, 2.3, -0.6], [1.9, 0.3, -0.8, 1.2, 0.5], [0.0, -1.4, 0.9, -0.2, 1.6], [0.0, 0.0, 0.8, -1.3, 0.1], [0.0, 0.0, 0.0, 2.1, 0.6]],
        ),
        ("matricea unitate, rho = 0", [[1.0, 0.0], [0.0, 1.0]]),
    ]
    rezultat = []
    for descriere, H in toate:
        H = np.array(H)
        n = len(H)
        nou, c, s = it_qre(pad(H), n)
        nou, c, s = nou[1:, 1:], c[1:], s[1:]
        # acelasi pas cu factorizarea din NumPy: semnele din afara diagonalei pot diferi
        mu = H[n - 1, n - 1]
        Q, R = np.linalg.qr(H - mu * np.eye(n))
        assert np.allclose(np.abs(nou), np.abs(R @ Q + mu * np.eye(n)))
        assert np.all(np.tril(nou, -2) == 0) and np.allclose(c**2 + s**2, 1)
        assert np.allclose(np.sort_complex(np.linalg.eigvals(nou)), np.sort_complex(np.linalg.eigvals(H)))
        rezultat.append({"descriere": descriere, "intrari": {"H": H}, "iesiri": {"H": nou, "c": c, "s": s}})
    return rezultat
