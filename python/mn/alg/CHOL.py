"""Oracolul lui CHOL (factorizarea Cholesky) si cazurile lui din tests/fixtures/CHOL.json."""

import math

import numpy as np

from ._comun import pad, r


def chol(A, n):
    """Intoarce A cu L in triunghiul inferior, sau None daca A nu e pozitiv definita."""
    A = A.copy()
    for k in r(1, n):
        alfa = A[k, k] - sum(A[k, j] ** 2 for j in r(1, k - 1))
        if alfa <= 0:
            return None
        A[k, k] = math.sqrt(alfa)
        for i in r(k + 1, n):
            A[i, k] = (A[i, k] - sum(A[i, j] * A[k, j] for j in r(1, k - 1))) / A[k, k]
    return A


def cazuri():
    S = np.array(
        [
            [21.0, -2.3, -3.9, -4.1],
            [-2.3, 15.0, -0.6, 3.4],
            [-3.9, -0.6, 25.0, 2.4],
            [-4.1, 3.4, 2.4, 26.9],
        ]
    )
    # aceeasi matrice, cu un element diagonal negativ
    nedef = np.array(
        [
            [21.0, -2.3, -3.9, -4.1],
            [-2.3, 15.0, -0.6, 3.4],
            [-3.9, -0.6, -1.0, 2.4],
            [-4.1, 3.4, 2.4, 26.9],
        ]
    )
    assert chol(pad(nedef), 4) is None
    return [
        {"descriere": "pozitiv definita, n = 4", "intrari": {"A": S}, "iesiri": {"A": chol(pad(S), 4)[1:, 1:]}},
        {"descriere": "nu e pozitiv definita: se opreste", "intrari": {"A": nedef}, "iesiri": {"final": "stop"}},
    ]
