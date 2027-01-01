"""Oracolul lui IT_QR2E (un pas dublu QR cu deplasare explicita) si cazurile lui din tests/fixtures/IT_QR2E.json."""

import numpy as np

from ._comun import pad, r
from .QR import qr


def it_qr2e(H, n):
    """Pasul dublu QR cu deplasare explicita, pe tablouri cu indici de la 1. Intoarce H' = Q^T H Q, cu Q din
    H^2 - sH + pI = QR, aplicat reflector cu reflector."""
    H = H.copy()
    if n <= 2:
        return H
    s = H[n - 1, n - 1] + H[n, n]
    p = H[n - 1, n - 1] * H[n, n] - H[n - 1, n] * H[n, n - 1]
    M = pad(H[1:, 1:] @ H[1:, 1:] - s * H[1:, 1:])
    for i in r(1, n):
        M[i, i] = M[i, i] + p
    M, beta = qr(M, n, n)
    for k in r(1, n - 1):
        if beta[k] != 0:
            u = M[:, k].copy()
            u[k] = beta[k]
            for j in r(1, n):
                nu = sum(u[i] * H[i, j] for i in r(k, n)) / beta[k]
                for i in r(k, n):
                    H[i, j] = H[i, j] - nu * u[i]
            for i in r(1, n):
                nu = sum(H[i, j] * u[j] for j in r(k, n)) / beta[k]
                for j in r(k, n):
                    H[i, j] = H[i, j] - nu * u[j]
    return H


def doi_pasi_simpli(H):
    """Doi pasi QR simpli, cu deplasarile valorile proprii ale blocului 2 x 2 din coltul din dreapta jos, facuti cu
    numere complexe."""
    K = H.astype(complex)
    unu = np.eye(len(H))
    for mu in np.linalg.eigvals(H[-2:, -2:]):
        Q, R = np.linalg.qr(K - mu * unu)
        K = R @ Q + mu * unu
    return K


def cazuri():
    toate = [
        ("matricea companion din curs, cu valorile proprii 3, 1 si -1 +- i", [[2.0, 3.0, 2.0, -6.0], [1.0, 0.0, 0.0, 0.0], [0.0, 1.0, 0.0, 0.0], [0.0, 0.0, 1.0, 0.0]]),
        ("deplasari complexe, 1 +- i", [[4.0, 1.0, 2.0], [3.0, 1.0, -1.0], [0.0, 1.0, 1.0]]),
        (
            "superior Hessenberg, 5x5",
            [[0.4, -1.2, 0.7, 2.1, -0.3], [1.5, 0.2, -0.9, 0.6, 1.1], [0.0, 1.3, 0.5, -1.7, 0.9], [0.0, 0.0, 1.6, 0.3, -1.0], [0.0, 0.0, 0.0, 1.4, 0.6]],
        ),
        ("de ordin 2: ramane neschimbata", [[1.0, 2.0], [3.0, 4.0]]),
    ]
    rezultat = []
    for descriere, H in toate:
        H = np.array(H)
        n = len(H)
        nou = it_qr2e(pad(H), n)[1:, 1:]
        # tot superior Hessenberg, cu aceleasi valori proprii
        assert np.allclose(np.tril(nou, -2), 0)
        assert np.allclose(np.sort_complex(np.linalg.eigvals(nou)), np.sort_complex(np.linalg.eigvals(H)))
        # cel mult o deplasare este valoare proprie, deci iese rezultatul a doi pasi simpli, pana la factori de modul 1
        if n > 2:
            assert np.allclose(np.abs(nou), np.abs(doi_pasi_simpli(H)))
        rezultat.append({"descriere": descriere, "intrari": {"H": H}, "iesiri": {"H": nou}})
    assert np.array_equal(rezultat[-1]["iesiri"]["H"], rezultat[-1]["intrari"]["H"])
    return rezultat
