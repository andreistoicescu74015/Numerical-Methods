"""Oracolul lui GPPb (eliminarea gaussiana cu pivotare partiala pe o matrice banda) si cazurile lui din tests/fixtures/GPPb.json."""

import numpy as np

from ._comun import pad, r


def gppb(A, n, rb, qb):
    """GPPb (cartea, algoritmul 2.15): pivotul cautat in banda, banda de sus largita la qb + rb."""
    A = A.copy()
    p = np.zeros(n, dtype=int)
    for k in r(1, n - 1):
        ik = k
        for i in r(k, min(k + rb, n)):
            if abs(A[i, k]) > abs(A[ik, k]):
                ik = i
        p[k] = ik
        for j in r(k, min(k + qb + rb, n)):
            A[k, j], A[ik, j] = A[ik, j], A[k, j]
        for i in r(k + 1, min(k + rb, n)):
            A[i, k] = A[i, k] / A[k, k]
        for i in r(k + 1, min(k + rb, n)):
            for j in r(k + 1, min(k + qb + rb, n)):
                A[i, j] = A[i, j] - A[i, k] * A[k, j]
    return A, p


def cazuri():
    # exemplul din biblioteca, r = q = 1
    A5 = np.array(
        [
            [1.0, 2.0, 0.0, 0.0, 0.0],
            [3.0, 1.0, 1.0, 0.0, 0.0],
            [0.0, 4.0, 1.0, 2.0, 0.0],
            [0.0, 0.0, 1.0, 3.0, 1.0],
            [0.0, 0.0, 0.0, 2.0, 1.0],
        ]
    )
    F5, p5 = gppb(pad(A5), 5, 1, 1)
    assert any(p5[k] != k for k in range(1, 5)), "exemplul GPPb trebuie sa aiba macar o interschimbare"

    # banda cu r = 2, q = 1, fara dominanta diagonala: pivotul vine de doua linii mai jos la pasii 1 si
    # 2, de pe linia urmatoare la pasii 3 si 4 si ramane pe loc la pasul 5, iar U se largeste pana la
    # supradiagonala q + r = 3
    A6 = np.array(
        [
            [0.5, 1.2, 0.0, 0.0, 0.0, 0.0],
            [1.5, -0.8, 2.1, 0.0, 0.0, 0.0],
            [-2.4, 0.6, 1.3, -1.7, 0.0, 0.0],
            [0.0, 3.1, -0.9, 0.4, 2.2, 0.0],
            [0.0, 0.0, 1.9, -2.6, 0.7, 1.1],
            [0.0, 0.0, 0.0, 0.3, 0.9, 0.8],
        ]
    )
    F6, p6 = gppb(pad(A6), 6, 2, 1)
    assert [int(p6[k]) - k for k in range(1, 6)] == [2, 2, 1, 1, 0], "cazul GPPb 6x6 trebuie sa interschimbe cu linia k + 2, cu linia k + 1 si deloc"
    assert any(F6[i, i + 3] != 0 for i in range(1, 4)), "in cazul GPPb 6x6, U trebuie sa ajunga la supradiagonala q + r"
    return [
        {"descriere": "banda 5x5 din biblioteca, cu interschimbari", "intrari": {"A": A5, "r": 1, "q": 1}, "iesiri": {"A": F5[1:, 1:], "p": p5[1:]}},
        {"descriere": "banda 6x6 cu r = 2, q = 1, cu interschimbari", "intrari": {"A": A6, "r": 2, "q": 1}, "iesiri": {"A": F6[1:, 1:], "p": p6[1:]}},
    ]
