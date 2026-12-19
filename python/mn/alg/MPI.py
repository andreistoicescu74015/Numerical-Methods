"""Oracolul lui MPI (metoda puterii inverse cu deplasare Rayleigh) si cazurile lui din tests/fixtures/MPI.json."""

import numpy as np

from ._comun import norma, pad
from .S_GPP import s_gpp


def mpi(A, y, tol, maxiter):
    """Metoda puterii inverse cu deplasare Rayleigh, pe tablouri cu indici de la 0: sistemul
    (mu I - A) z = y se rezolva cu s_gpp, ca in pseudocodul desfasurat. Intoarce (y, i) sau (None, i)."""
    n = len(y)
    y = y / norma(y)
    i, e = 0, 1.0
    while e > tol:
        if i > maxiter:
            return None, i
        mu = y @ (A @ y)
        B = mu * np.eye(n) - A
        z = s_gpp(pad(B), pad(y), n)[0][1:]
        z = z / norma(z)
        e = abs(1 - abs(z @ y))
        y = z
        i = i + 1
    return y, i


def cazuri():
    # exemplul din curs (slide-ul 320, tabelul 4.1 din carte): 5 iteratii, fata de 23 la MP
    A = np.array(
        [
            [2.0, 3.0, 2.0, -6.0],
            [1.0, 0.0, 0.0, 0.0],
            [0.0, 1.0, 0.0, 0.0],
            [0.0, 0.0, 1.0, 0.0],
        ]
    )
    y0 = np.array([1.0, 0.0, 0.0, 0.0])
    y, i = mpi(A, y0, 1e-15, 50)
    assert y is not None and i == 5
    return [{"descriere": f"matricea companion din curs, {i} iteratii", "intrari": {"A": A, "y": y0, "tol": 1e-15, "maxiter": 50}, "iesiri": {"y": y, "i": i}}]
