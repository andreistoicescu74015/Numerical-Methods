"""Oracolul lui MP (metoda puterii) si cazurile lui din tests/fixtures/MP.json."""

import numpy as np

from ._comun import norma


def mp(A, y, tol, maxiter):
    """Metoda puterii pe tablouri cu indici de la 0. Intoarce (y, i) sau (None, i)."""
    y = y / norma(y)
    i, e = 0, 1.0
    while e > tol:
        if i > maxiter:
            return None, i
        z = A @ y
        z = z / norma(z)
        e = abs(1 - abs(z @ y))
        y = z
        i = i + 1
    return y, i


def cazuri():
    A = np.array(
        [
            [-0.4, 0.09999999999999987, -0.3, -1.7000000000000002],
            [0.09999999999999987, 1.4, 1.1, 1.0],
            [-0.3, 1.1, -0.0, -1.1],
            [-1.7000000000000002, 1.0, -1.1, -4.0],
        ]
    )
    y0 = np.array([-0.3, -0.9, 0.2, 2.2])
    y, it = mp(A, y0, 1e-10, 500)
    assert y is not None
    return [{"descriere": f"simetrica 4x4, {it} iteratii", "intrari": {"A": A, "y": y0, "tol": 1e-10, "maxiter": 500}, "iesiri": {"y": y, "i": it}}]
