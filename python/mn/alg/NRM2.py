"""Oracolul lui NRM2 (norma 2 a unui vector) si cazurile lui din tests/fixtures/NRM2.json."""

import math

import numpy as np

from ._comun import pad, r


def nrm2(x, n):
    norm = 0.0
    for i in r(1, n):
        norm = norm + x[i] ** 2
    norm = math.sqrt(norm)
    return norm


def cazuri():
    rez = []
    for descriere, x in (
        ("exemplul de pornire, norma 7", [2.0, -3.0, 6.0]),
        ("n = 5, cu zecimale", [0.4, -1.7, 0.0, 2.3, -0.9]),
        ("o singura componenta, negativa", [-2.5]),
        ("vectorul nul", [0.0, 0.0]),
    ):
        x = np.array(x)
        norm = nrm2(pad(x), len(x))
        assert np.isclose(norm, np.linalg.norm(x), rtol=1e-15, atol=0)
        rez.append({"descriere": descriere, "intrari": {"x": x}, "iesiri": {"norm": norm}})
    return rez
