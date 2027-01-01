"""Oracolul lui QRE (algoritmul QR cu deplasare explicita) si cazurile lui din tests/fixtures/QRE.json."""

import numpy as np

from ._comun import pad, r
from .HQR import hqr
from .IT_QRE import it_qre


def qre(A, tol, maxiter, n):
    """Algoritmul QR cu deplasare explicita si deflatie, pe tablouri cu indici de la 1. Intoarce (H, Q, iter),
    sau (None, None, iter) cand s-au facut maxiter iteratii fara sa se incheie."""
    H, Q = hqr(A, n)
    it = 0
    m = n
    while m > 1:
        if it >= maxiter:
            return None, None, it
        W, c, s = it_qre(H[: m + 1, : m + 1], m)
        H[1 : m + 1, 1 : m + 1] = W[1:, 1:]
        for k in r(1, m - 1):
            for j in r(m + 1, n):
                tau = H[k, j]
                H[k, j] = c[k] * tau + s[k] * H[k + 1, j]
                H[k + 1, j] = -s[k] * tau + c[k] * H[k + 1, j]
        for k in r(1, m - 1):
            for i in r(1, n):
                tau = Q[i, k]
                Q[i, k] = tau * c[k] + Q[i, k + 1] * s[k]
                Q[i, k + 1] = -tau * s[k] + Q[i, k + 1] * c[k]
        it = it + 1
        if abs(H[m, m - 1]) < tol:
            H[m, m - 1] = 0
            m = m - 1
    return H, Q, it


def cazuri():
    toate = [
        ("simetrica, 3x3", [[1.0, 3.0, 4.0], [3.0, 2.0, 1.0], [4.0, 1.0, 3.0]], 1e-10, 1e-9),
        ("nesimetrica, 4x4", [[1.0, -1.0, -1.0, 2.0], [0.0, 1.0, 2.0, -3.0], [3.0, 1.0, 3.0, -3.0], [4.0, -2.0, 0.0, -1.0]], 1e-10, 1e-9),
        # 2 este dubla, cu un singur vector propriu: eroarea este de ordinul lui sqrt(tol)
        ("matricea B din Problema 4.13 a seminarului, 3x3", [[-4.0, 0.0, 8.0], [-8.0, 3.0, 9.0], [-4.0, -1.0, 9.0]], 1e-10, 1e-4),
        # T U T^-1, cu U superior triunghiulara: valorile proprii sunt 5, 2, 1, -1 si -3
        (
            "nesimetrica, 5x5, tol = 1e-6",
            [[-1.0, 3.0, 2.0, -3.0, 3.0], [1.0, 1.0, 3.0, -2.0, 3.0], [-10.0, 10.0, 7.0, -4.0, 1.0], [-11.0, 11.0, 11.0, -6.0, 5.0], [-2.0, 2.0, 2.0, -2.0, 3.0]],
            1e-6,
            1e-4,
        ),
    ]
    rezultat = []
    for descriere, A, tol, eroare in toate:
        A = np.array(A)
        n = len(A)
        H, Q, it = qre(pad(A), tol, 100, n)
        H, Q = H[1:, 1:], Q[1:, 1:]
        assert np.all(np.tril(H, -1) == 0) and np.allclose(Q.T @ Q, np.eye(n))
        assert np.max(np.abs(Q.T @ A @ Q - H)) < max(1e-9, tol)
        assert np.max(np.abs(np.sort(np.diag(H)) - np.sort(np.linalg.eigvals(A).real))) < eroare
        rezultat.append({"descriere": f"{descriere}, {it} iteratii", "intrari": {"A": A, "tol": tol, "maxiter": 100}, "iesiri": {"H": H, "Q": Q, "iter": it}})
    # sirul nu converge pe [2 1; 1 2], desi valorile proprii sunt reale
    assert qre(pad([[2.0, 1.0], [1.0, 2.0]]), 1e-10, 30, 2) == (None, None, 30)
    return rezultat
