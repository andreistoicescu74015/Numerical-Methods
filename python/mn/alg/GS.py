"""Oracolul lui GS (metoda Gauss-Seidel) si cazurile lui din tests/fixtures/GS.json."""

import numpy as np

from ._comun import pad, r, reziduu_relativ
from .JACOBI import jacobi


def gauss_seidel(A, b, x, n, tol, maxiter):
    """Ca Jacobi, cu x actualizat pe loc. Intoarce (x, k) sau (None, k)."""
    x = x.copy()
    e = reziduu_relativ(A, x, b, n, n)
    k = 0
    while e > tol:
        if k >= maxiter:
            return None, k
        for i in r(1, n):
            x[i] = (b[i] - sum(A[i, j] * x[j] for j in r(1, i - 1)) - sum(A[i, j] * x[j] for j in r(i + 1, n))) / A[i, i]
        e = reziduu_relativ(A, x, b, n, n)
        k = k + 1
    return x, k


def cazuri():
    A = np.array(
        [
            [7.2, -0.6, 0.2, 0.5],
            [-0.2, 7.8, 0.7, 0.5],
            [-1.0, -0.1, 8.0, -1.1],
            [0.3, -0.9, 1.0, 8.2],
        ]
    )
    b = np.array([0.1, -0.6, -0.1, -2.0])
    x0 = np.zeros(4)
    x, k = gauss_seidel(pad(A), pad(b), pad(x0), 4, 1e-6, 200)
    assert x is not None and np.linalg.norm(x[1:] - np.linalg.solve(A, b)) < 1e-5
    # pe aceeasi matrice nu face mai multe iteratii decat Jacobi
    assert k <= jacobi(pad(A), pad(b), pad(x0), 4, 1e-6, 200)[1]
    return [{"descriere": f"diagonal dominanta 4x4, {k} iteratii", "intrari": {"A": A, "b": b, "x": x0, "tol": 1e-6, "maxiter": 200}, "iesiri": {"x": x[1:], "k": k}}]
