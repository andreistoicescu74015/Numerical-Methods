"""Oracolul lui JQ (reducerea la forma superior bidiagonala) si cazurile lui din tests/fixtures/JQ.json."""

import numpy as np

from ._comun import pad, r
from .RFG import rfg


def jq(A, m, n):
    """U^T A V = J, cu f pe diagonala lui J si g deasupra ei. Intoarce (f, g, U, V), cu indici de la 1."""
    A = A.copy()
    p = min(m - 1, n)
    f, g = np.zeros(n + 1), np.zeros(n)
    beta, gama = np.zeros(p + 1), np.zeros(n)
    for k in r(1, p):
        u, b = rfg(pad(A[k:, k]), 1, m - k + 1)
        f[k] = u[1]
        beta[k] = u[1] = b
        A[k:, k] = u[1:]
        if k < n and b != 0:
            for j in r(k + 1, n):
                nu = sum(A[i, k] * A[i, j] for i in r(k, m)) / b
                for i in r(k, m):
                    A[i, j] = A[i, j] - nu * A[i, k]
        if k < n - 1:
            v, b = rfg(pad(A[k, k + 1 :]), 1, n - k)
            g[k] = v[1]
            gama[k + 1] = v[1] = b
            A[k, k + 1 :] = v[1:]
            if b != 0:
                for i in r(k + 1, m):
                    nu = sum(A[i, j] * A[k, j] for j in r(k + 1, n)) / b
                    for j in r(k + 1, n):
                        A[i, j] = A[i, j] - nu * A[k, j]
    if n > 1:
        g[n - 1] = A[n - 1, n]
    if m == n:
        f[n] = A[n, n]
    U, V = pad(np.eye(m)), pad(np.eye(n))
    for k in r(p, 1, -1):
        if beta[k] != 0:
            for j in r(k, m):
                nu = sum(A[i, k] * U[i, j] for i in r(k, m)) / beta[k]
                for i in r(k, m):
                    U[i, j] = U[i, j] - nu * A[i, k]
    for k in r(n - 2, 1, -1):
        if gama[k + 1] != 0:
            for j in r(k + 1, n):
                nu = sum(A[k, i] * V[i, j] for i in r(k + 1, n)) / gama[k + 1]
                for i in r(k + 1, n):
                    V[i, j] = V[i, j] - nu * A[k, i]
    return f, g, U, V


def cazuri():
    rez = []
    for descriere, A in (
        ("4x3, cu rezultate rationale", [[1.0, -1.0, 2.0], [2.0, -2.0, 2.0], [0.0, 3.0, 3.0], [2.0, -2.0, 3.0]]),
        ("doua coloane, patrata", [[3.0, 0.0], [4.0, 5.0]]),
        ("prima coloana nula", [[0.0, 1.0], [0.0, 3.0], [0.0, 4.0]]),
        ("4x4", [[0.4, -1.2, 0.7, 0.3], [1.1, 0.3, -0.5, -0.9], [-0.6, 0.9, 1.3, 0.2], [0.2, -0.8, 0.1, 1.6]]),
        ("o singura coloana", [[3.0], [4.0]]),
    ):
        A = np.array(A)
        m, n = A.shape
        f, g, U, V = (x[1:] if x.ndim == 1 else x[1:, 1:] for x in jq(pad(A), m, n))
        J = np.zeros((m, n))
        np.fill_diagonal(J, f)
        J[np.arange(n - 1), np.arange(1, n)] = g
        assert np.allclose(U @ J @ V.T, A)
        assert np.allclose(U.T @ U, np.eye(m))
        assert np.allclose(V.T @ V, np.eye(n))
        assert np.allclose(np.linalg.svd(J, compute_uv=False), np.linalg.svd(A, compute_uv=False))
        rez.append({"descriere": descriere, "intrari": {"A": A}, "iesiri": {"f": f, "g": g, "U": U, "V": V}})
    assert np.allclose(rez[0]["iesiri"]["f"], [-3, 1, -3])
    assert np.allclose(rez[0]["iesiri"]["g"], [-5, 3])
    return rez
