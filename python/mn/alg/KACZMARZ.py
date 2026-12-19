"""Oracolul lui KACZMARZ (metoda Kaczmarz) si cazurile lui din tests/fixtures/KACZMARZ.json."""

import numpy as np

from ._comun import norma, pad, r, reziduu_relativ


def kaczmarz(A, b, x, m, n, tol, maxiter):
    """Proiectii ciclice pe hiperplanele ecuatiilor. Intoarce (x, k) sau (None, k)."""
    x = x.copy()
    e = reziduu_relativ(A, x, b, m, n)
    k = 0
    while e > tol:
        if k >= maxiter:
            return None, k
        for i in r(1, m):
            alfa = (sum(A[i, j] * x[j] for j in r(1, n)) - b[i]) / norma(A[i, 1:]) ** 2
            for j in r(1, n):
                x[j] = x[j] - alfa * A[i, j]
        e = reziduu_relativ(A, x, b, m, n)
        k = k + 1
    return x, k


def cazuri():
    A = np.array(
        [
            [0.9, 0.4, -2.1, 0.8],
            [-1.7, 2.8, -0.8, 0.8],
            [0.1, -1.5, 3.2, 1.4],
            [-0.1, -0.3, -0.2, 1.0],
            [1.1, -0.5, -0.1, -0.8],
            [-0.6, -1.3, 1.3, -0.2],
        ]
    )
    # b = A s pentru solutia s de mai jos, deci sistemul este compatibil
    b = np.array([1.4500000000000002, -5.3, 8.9, 3.4, -0.34999999999999987, 2.05])
    s = np.array([1.0, -2.0, 0.5, 3.0])
    assert np.allclose(b, A @ s)
    x0 = np.zeros(4)
    x, k = kaczmarz(pad(A), pad(b), pad(x0), 6, 4, 1e-4, 300)
    assert x is not None and k < 150 and np.linalg.norm(x[1:] - s) < 1e-2
    return [{"descriere": f"compatibil 6x4, {k} treceri", "intrari": {"A": A, "b": b, "x": x0, "tol": 1e-4, "maxiter": 300}, "iesiri": {"x": x[1:], "k": k}}]
