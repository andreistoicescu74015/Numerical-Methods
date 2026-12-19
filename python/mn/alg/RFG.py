"""Oracolul lui RFG (generarea unui reflector Householder) si cazurile lui din tests/fixtures/RFG.json."""

import math

import numpy as np

from ._comun import pad, r, sgn


def rfg(x, k, m):
    """Reflectorul de indice k pentru x, in forma scalata din slide-uri. Intoarce (x, beta)."""
    x = x.copy()
    beta = 0.0
    if k < m:
        sigma = math.sqrt(sum(x[i] ** 2 for i in r(k, m)))
        if sigma != 0:
            sigma = sgn(x[k]) * sigma
            for i in r(k, m):
                x[i] = x[i] / sigma
            beta = 1 + x[k]
            x[k] = -sigma
    return x, beta


def cazuri():
    x = np.array([1.0, 0.0, -0.7, -0.3, -0.6])
    u, beta = rfg(pad(x), 2, 5)
    assert beta != 0
    return [{"descriere": "vector de 5, indice 2", "intrari": {"x": x, "k": 2}, "iesiri": {"x": u[1:], "β": beta}}]
