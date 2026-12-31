"""Oracolul lui LDLT (eliminare gaussiana pentru matrice simetrice) si cazurile lui din tests/fixtures/LDLT.json."""

import numpy as np

from ._comun import pad, r


def ldlt(A, n):
    """A = L D L^T, cu D pe diagonala lui A si L unitate sub ea. Citeste si scrie doar triunghiul inferior."""
    A = A.copy()
    t = np.zeros(n + 1)
    for k in r(1, n - 1):
        for i in r(k + 1, n):
            t[i] = A[i, k]
            A[i, k] = A[i, k] / A[k, k]
        for j in r(k + 1, n):
            for i in r(j, n):
                A[i, j] = A[i, j] - A[i, k] * t[j]
    return A, t


def cazuri():
    # exemplul de pornire: D = diag(2, -1, 3)
    nedefinita = np.array([[2.0, 4.0, -2.0], [4.0, 7.0, -7.0], [-2.0, -7.0, -4.0]])
    pozitiva = np.array([[4.0, 2.0, 2.0], [2.0, 5.0, 3.0], [2.0, 3.0, 6.0]])
    zecimal = np.array(
        [
            [1.7, 0.4, -0.9, 0.3],
            [0.4, -2.1, 0.8, 1.1],
            [-0.9, 0.8, 2.6, -0.5],
            [0.3, 1.1, -0.5, -1.4],
        ]
    )
    rez = []
    for descriere, A in (("de semn nedefinit, n = 3", nedefinita), ("pozitiv definita, n = 3", pozitiva), ("elemente zecimale, n = 4", zecimal)):
        n = len(A)
        F, t = ldlt(pad(A), n)
        F = F[1:, 1:]
        L, d = np.tril(F, -1) + np.eye(n), np.diag(F)
        assert np.allclose(L @ np.diag(d) @ L.T, A, atol=1e-14)
        # d_k = det A[k] / det A[k-1]
        minori = [1.0] + [np.linalg.det(A[:k, :k]) for k in range(1, n + 1)]
        assert np.allclose(d, [minori[k + 1] / minori[k] for k in range(n)], atol=1e-13)
        assert np.array_equal(np.triu(F, 1), np.triu(A, 1))
        if descriere.startswith("pozitiv"):
            assert np.allclose(L * np.sqrt(d), np.linalg.cholesky(A), atol=1e-14)
        rez.append({"descriere": descriere, "intrari": {"A": A}, "iesiri": {"A": F, "t": t[1:]}})
    return rez
