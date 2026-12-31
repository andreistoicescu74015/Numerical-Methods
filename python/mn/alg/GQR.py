"""Oracolul lui GQR (formarea lui Q′ din reflectorii lui QR) si cazurile lui din tests/fixtures/GQR.json."""

import numpy as np

from ._comun import pad, r
from .QR import qr


def gqr(A, beta, m, n):
    """Primele n coloane ale lui Q = U_1 ... U_s, scrise peste A, din iesirea lui qr(A, m, n). beta are s
    componente, de la beta[1]."""
    A = A.copy()
    for j in r(2, n):
        for i in r(1, j - 1):
            A[i, j] = 0
    s = len(beta) - 1
    for k in r(n, 1, -1):
        if k <= s and beta[k] != 0:
            A[k, k] = beta[k]
            for j in r(k + 1, n):
                nu = sum(A[i, k] * A[i, j] for i in r(k, m)) / beta[k]
                for i in r(k, m):
                    A[i, j] = A[i, j] - nu * A[i, k]
            for i in r(k, m):
                A[i, k] = -A[i, k]
            A[k, k] = 1 + A[k, k]
        else:
            for i in r(k + 1, m):
                A[i, k] = 0
            A[k, k] = 1
    return A


def cazuri():
    rez = []
    for descriere, A0 in (
        ("iesirea lui QR pe exemplul din curs, 3x2", [[2.0, 3.0], [-1.0, 1.0], [2.0, -1.0]]),
        ("matrice patrata, cu un reflector mai putin", [[2.0, -1.0, 1.0], [-1.0, 3.0, 0.0], [2.0, 4.0, 0.0]]),
        ("prima coloana nula, beta_1 = 0", [[0.0, 1.0], [0.0, 3.0], [0.0, 4.0]]),
        ("5x3", [[0.4, -1.2, 0.7], [1.1, 0.3, -0.5], [-0.6, 0.9, 1.3], [0.2, -0.8, 0.1], [-1.5, 0.6, -0.9]]),
    ):
        A0 = np.array(A0)
        m, n = A0.shape
        F, beta = qr(pad(A0), m, n)
        Q = gqr(F, beta, m, n)[1:, 1:]
        F, beta = F[1:, 1:], beta[1:]
        # alt drum decat acumularea: produsul reflectorilor formati ca matrice, de la primul la ultimul
        plin = np.eye(m)
        for k, b in enumerate(beta):
            u = np.concatenate((np.zeros(k), [b], F[k + 1 :, k]))
            if b != 0:
                plin = plin @ (np.eye(m) - np.outer(u, u) / b)
        assert np.allclose(Q, plin[:, :n])
        assert np.allclose(Q.T @ Q, np.eye(n))
        assert np.allclose(Q @ np.triu(F)[:n], A0)
        rez.append({"descriere": descriere, "intrari": {"A": F, "β": beta}, "iesiri": {"A": Q}})
    assert np.allclose(3 * rez[1]["iesiri"]["A"], [[-2, 1, -2], [1, -2, -2], [-2, -2, 1]])
    return rez
