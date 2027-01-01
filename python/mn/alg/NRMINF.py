"""Oracolul lui NRMINF (norma infinit a unui vector) si cazurile lui din tests/fixtures/NRMINF.json."""

import numpy as np

from ._comun import pad, r


def nrminf(x, n):
    norm = 0.0
    for i in r(1, n):
        if abs(x[i]) > norm:
            norm = abs(x[i])
    return norm


def cazuri():
    rez = []
    for descriere, x in (
        ("exemplul de pornire, maximul dat de o componenta negativa", [3.0, -7.0, 2.0]),
        ("doua module egale", [4.0, -4.0, 1.0]),
        ("maximul pe ultima componenta", [0.3, -1.2, 0.0, 2.6]),
        ("vectorul nul", [0.0, 0.0]),
    ):
        x = np.array(x)
        norm = nrminf(pad(x), len(x))
        assert norm == np.linalg.norm(x, np.inf)
        rez.append({"descriere": descriere, "intrari": {"x": x}, "iesiri": {"norm": norm}})
    return rez
