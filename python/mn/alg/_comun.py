"""Ce impart oracolele: tablourile cu indici de la 1, intervalele din pseudocod si normele.

Numele incepe cu "_", deci modulul nu este un algoritm.
"""

import math

import numpy as np


def pad(a):
    """Adauga linia si coloana 0, ca indicii sa inceapa de la 1."""
    a = np.asarray(a, dtype=float)
    if a.ndim == 1:
        return np.concatenate(([0.0], a))
    out = np.zeros((a.shape[0] + 1, a.shape[1] + 1))
    out[1:, 1:] = a
    return out


def r(a, b, pas=1):
    """i = a : b sau i = a : -1 : b."""
    return range(a, b + (1 if pas > 0 else -1), pas)


def sgn(v):
    return 1.0 if v >= 0 else -1.0


def norma(v):
    return math.sqrt(sum(x * x for x in v))


def reziduu_relativ(A, x, b, m, n):
    """e = ||Ax - b|| / ||b||, cu produsul pe linii, ca in interpretor."""
    rez = [sum(A[i, j] * x[j] for j in r(1, n)) - b[i] for i in r(1, m)]
    return norma(rez) / norma(b[1:])
