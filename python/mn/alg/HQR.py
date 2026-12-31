"""Oracolul lui HQR (reducerea la forma superior Hessenberg cu reflectori) si cazurile lui din tests/fixtures/HQR.json."""

import numpy as np

from ._comun import norma, pad, r, sgn


def hqr(A, n):
    """Reducerea la forma superior Hessenberg cu reflectori, pe tablouri cu indici de la 1. Intoarce (H, Q)."""
    A = A.copy()
    Q = np.zeros((n + 1, n + 1))
    u = np.zeros(n + 1)
    for i in r(1, n):
        Q[i, i] = 1
    for k in r(1, n - 2):
        sigma = norma(A[i, k] for i in r(k + 1, n))
        if sigma != 0:
            sigma = sgn(A[k + 1, k]) * sigma
            for i in r(k + 1, n):
                u[i] = A[i, k] / sigma
            u[k + 1] = 1 + u[k + 1]
            beta = u[k + 1]
            A[k + 1, k] = -sigma
            for i in r(k + 2, n):
                A[i, k] = 0
            for j in r(k + 1, n):
                nu = sum(u[i] * A[i, j] for i in r(k + 1, n)) / beta
                for i in r(k + 1, n):
                    A[i, j] = A[i, j] - nu * u[i]
            for i in r(1, n):
                nu = sum(A[i, j] * u[j] for j in r(k + 1, n)) / beta
                for j in r(k + 1, n):
                    A[i, j] = A[i, j] - nu * u[j]
            for i in r(1, n):
                nu = sum(Q[i, j] * u[j] for j in r(k + 1, n)) / beta
                for j in r(k + 1, n):
                    Q[i, j] = Q[i, j] - nu * u[j]
    return A, Q


def cazuri():
    toate = [
        ("simetrica, 3x3: H tridiagonala", [[1.0, 3.0, 4.0], [3.0, 2.0, 1.0], [4.0, 1.0, 3.0]]),
        ("nesimetrica, 4x4: doi pasi, cu 0 pe subdiagonala la primul", [[1.0, -1.0, -1.0, 2.0], [0.0, 1.0, 2.0, -3.0], [3.0, 1.0, 3.0, -3.0], [4.0, -2.0, 0.0, -1.0]]),
        ("matricea companion din curs, deja superior Hessenberg", [[2.0, 3.0, 2.0, -6.0], [1.0, 0.0, 0.0, 0.0], [0.0, 1.0, 0.0, 0.0], [0.0, 0.0, 1.0, 0.0]]),
        (
            "nesimetrica, 5x5",
            [[0.4, -1.2, 0.7, 2.1, -0.3], [1.5, 0.2, -0.9, 0.6, 1.1], [-0.8, 1.3, 0.5, -1.7, 0.9], [2.2, -0.4, 1.6, 0.3, -1.0], [-1.1, 0.8, -0.2, 1.4, 0.6]],
        ),
    ]
    rezultat = []
    for descriere, A in toate:
        A = np.array(A)
        n = len(A)
        H, Q = (M[1:, 1:] for M in hqr(pad(A), n))
        # H superior Hessenberg, ortogonal asemenea cu A, deci cu aceleasi valori proprii
        assert np.all(np.tril(H, -2) == 0)
        assert np.allclose(Q.T @ Q, np.eye(n)) and np.allclose(Q.T @ A @ Q, H)
        assert np.allclose(np.sort_complex(np.linalg.eigvals(H)), np.sort_complex(np.linalg.eigvals(A)))
        rezultat.append({"descriere": descriere, "intrari": {"A": A}, "iesiri": {"A": H, "Q": Q}})
    # valorile de mana: sigma = 5, u = (0, 1.6, 0.8), beta = 1.6
    assert np.allclose(rezultat[0]["iesiri"]["A"], [[1, -5, 0], [-5, 3.6, -0.2], [0, -0.2, 1.4]])
    return rezultat
