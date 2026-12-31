"""Oracolul lui MPI_C (metoda puterii inverse cu deplasare constanta) si cazurile lui din tests/fixtures/MPI_C.json."""

import numpy as np

from ._comun import norma, pad, r
from .S_GPP import s_gpp


def mpi_c(A, y, mu, tol, maxiter, n):
    """Metoda puterii inverse cu deplasarea mu, pe tablouri cu indici de la 1: sistemul (mu I - A) z = y se rezolva cu
    s_gpp. Intoarce (y, i) sau (None, i) cand s-a trecut de maxiter."""
    y = y.copy()
    ny = norma(y[1:])
    for k in r(1, n):
        y[k] = y[k] / ny
    i, e = 0, 1.0
    B = np.zeros((n + 1, n + 1))
    for l in r(1, n):
        for j in r(1, n):
            B[l, j] = -A[l, j]
        B[l, l] = mu - A[l, l]
    while e > tol:
        if i > maxiter:
            return None, i
        z = s_gpp(B, y, n)[0]
        nz = norma(z[1:])
        for k in r(1, n):
            z[k] = z[k] / nz
        e = abs(1 - abs(sum(z[k] * y[k] for k in r(1, n))))
        y = z.copy()
        i = i + 1
    return y, i


def cazuri():
    companion = [[2.0, 3.0, 2.0, -6.0], [1.0, 0.0, 0.0, 0.0], [0.0, 1.0, 0.0, 0.0], [0.0, 0.0, 1.0, 0.0]]
    toate = [
        ("matricea companion din curs, mu = 2.5", companion, [1.0, 0.0, 0.0, 0.0], 2.5, 1e-15, 3.0),
        ("aceeasi matrice, mu = 0.9", companion, [1.0, 0.0, 0.0, 0.0], 0.9, 1e-15, 1.0),
        ("simetrica, 3x3, mu = 1.5", [[2.0, -1.0, 0.0], [-1.0, 3.0, 1.0], [0.0, 1.0, 4.0]], [1.0, 2.0, -1.0], 1.5, 1e-12, 3 - np.sqrt(3)),
        ("doi pe doi, mu = 1.4", [[2.0, 1.0], [1.0, 2.0]], [1.0, 0.0], 1.4, 1e-6, 1.0),
    ]
    rezultat = []
    for descriere, A, y0, mu, tol, lam in toate:
        A, y0 = np.array(A), np.array(y0)
        y, i = mpi_c(pad(A), pad(y0), mu, tol, 50, len(y0))
        y = y[1:]
        # valoarea proprie cea mai apropiata de mu, si vectorul ei din NumPy, pana la semn
        val, vec = np.linalg.eig(A)
        k = np.argmin(np.abs(val - mu))
        assert abs(val[k] - lam) < 1e-12 and abs(y @ A @ y - lam) < 10 * np.sqrt(tol)
        assert abs(abs(vec[:, k].real @ y) - 1) < 10 * tol + 1e-12
        rezultat.append({"descriere": f"{descriere}, {i} iteratii", "intrari": {"A": A, "y": y0, "μ": mu, "tol": tol, "maxiter": 50}, "iesiri": {"y": y, "i": i}})
    return rezultat
