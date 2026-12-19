"""Oracolul lui GPP (eliminarea gaussiana cu pivotare partiala) si cazurile lui din tests/fixtures/GPP.json."""

import numpy as np

from ._comun import pad, r


def gpp(A, n):
    """Intoarce A cu U sus si multiplicatorii jos, si permutarile p (p[0] nefolosit)."""
    A = A.copy()
    p = np.zeros(n, dtype=int)
    for k in r(1, n - 1):
        ik = k
        for i in r(k, n):
            if abs(A[i, k]) > abs(A[ik, k]):
                ik = i
        p[k] = ik
        for j in r(k, n):
            A[k, j], A[ik, j] = A[ik, j], A[k, j]
        for i in r(k + 1, n):
            A[i, k] = A[i, k] / A[k, k]
        for j in r(k + 1, n):
            for i in r(k + 1, n):
                A[i, j] = A[i, j] - A[i, k] * A[k, j]
    return A, p


def cazuri():
    A = np.array(
        [
            [0.1, -1.2, -0.6, -0.2],
            [0.9, 1.1, -1.3, -0.8],
            [0.6, -2.0, -0.5, -0.1],
            [1.3, 0.7, -0.3, -0.4],
        ]
    )
    F, p = gpp(pad(A), 4)
    assert any(p[k] != k for k in range(1, 4)), "exemplul GPP trebuie sa aiba macar o interschimbare"
    return [{"descriere": "n = 4, cu permutari", "intrari": {"A": A}, "iesiri": {"A": F[1:, 1:], "p": p[1:]}}]
