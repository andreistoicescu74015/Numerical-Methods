"""Oracolul lui IT_QR2 (un pas dublu QR cu deplasare implicita) si cazurile lui din tests/fixtures/IT_QR2.json."""

import numpy as np

from ._comun import pad, r
from .RFG import rfg
from .VD2 import vd2


def aplica(H, x, beta, k, cate, coloane, linii):
    """Reflectorul I - x x^T / beta, pe liniile si coloanele k + 1 : k + cate ale lui H, la stanga pe `coloane` si la
    dreapta pe `linii`. Schimba H pe loc."""
    for j in coloane:
        nu = sum(x[t] * H[k + t, j] for t in r(1, cate)) / beta
        for t in r(1, cate):
            H[k + t, j] = H[k + t, j] - nu * x[t]
    for i in linii:
        nu = sum(H[i, k + t] * x[t] for t in r(1, cate)) / beta
        for t in r(1, cate):
            H[i, k + t] = H[i, k + t] - nu * x[t]


def it_qr2(H, w, n):
    """Pasul dublu QR cu deplasare implicita, pe tablouri cu indici de la 1. Intoarce (H, V, b)."""
    H = H.copy()
    V = np.zeros((4, n))
    b = np.zeros(n)
    w, beta = rfg(w, 1, 3)
    w[1] = beta
    V[1:, 1] = w[1:]
    b[1] = beta
    if beta != 0:
        aplica(H, w, beta, 0, 3, r(1, n), r(1, min(4, n)))
    for i in r(2, n - 2):
        k = i - 1
        x, beta = rfg(pad(H[i : i + 3, k]), 1, 3)
        H[i, k] = x[1]
        H[i + 1 : i + 3, k] = 0
        x[1] = beta
        V[1:, i] = x[1:]
        b[i] = beta
        if beta != 0:
            aplica(H, x, beta, k, 3, r(i, n), r(1, min(i + 3, n)))
    k = n - 2
    x, beta = rfg(pad(H[n - 1 : n + 1, k]), 1, 2)
    H[n - 1, k] = x[1]
    H[n, k] = 0
    x[1] = beta
    V[1:3, n - 1] = x[1:]
    b[n - 1] = beta
    if beta != 0:
        aplica(H, x, beta, k, 2, r(n - 1, n), r(1, n))
    return H, V, b


def pas_explicit(H):
    """Q^T H Q, cu Q din factorizarea QR a lui H^2 - sH + pI data de NumPy."""
    s = H[-2, -2] + H[-1, -1]
    p = H[-2, -2] * H[-1, -1] - H[-2, -1] * H[-1, -2]
    Q = np.linalg.qr(H @ H - s * H + p * np.eye(len(H)))[0]
    return Q.T @ H @ Q


def cazuri():
    toate = [
        ("matricea companion din curs, cu valorile proprii 3, 1 si -1 +- i", [[2.0, 3.0, 2.0, -6.0], [1.0, 0.0, 0.0, 0.0], [0.0, 1.0, 0.0, 0.0], [0.0, 0.0, 1.0, 0.0]]),
        ("de ordin 3, fara niciun pas in bucla, cu deplasarile 1 +- i", [[4.0, 1.0, 2.0], [3.0, 1.0, -1.0], [0.0, 1.0, 1.0]]),
        (
            "superior Hessenberg, 6x6",
            [
                [0.4, -1.2, 0.7, 2.1, -0.3, 0.8],
                [1.5, 0.2, -0.9, 0.6, 1.1, -0.5],
                [0.0, 1.3, 0.5, -1.7, 0.9, 1.2],
                [0.0, 0.0, 1.6, 0.3, -1.0, 0.1],
                [0.0, 0.0, 0.0, 1.4, 0.6, -0.7],
                [0.0, 0.0, 0.0, 0.0, -0.9, 1.8],
            ],
        ),
    ]
    rezultat = []
    for descriere, H in toate:
        H = np.array(H)
        n = len(H)
        w = vd2(pad(H), n)
        nou, V, b = it_qr2(pad(H), w, n)
        nou, V, b = nou[1:, 1:], V[1:, 1:], b[1:]
        # superior Hessenberg, cu zerouri scrise, si, pana la semne, rezultatul pasului explicit
        assert np.all(np.tril(nou, -2) == 0)
        assert np.allclose(np.abs(nou), np.abs(pas_explicit(H)))
        assert np.allclose(np.sort_complex(np.linalg.eigvals(nou)), np.sort_complex(np.linalg.eigvals(H)))
        rezultat.append({"descriere": descriere, "intrari": {"H": H, "w": w[1:]}, "iesiri": {"H": nou, "V": V, "b": b}})
    return rezultat
