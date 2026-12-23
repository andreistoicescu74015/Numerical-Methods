"""Oracolul lui UTRISb (substitutia inapoi pe o matrice superior triunghiulara banda) si cazurile lui din tests/fixtures/UTRISb.json."""

import numpy as np

from ._comun import pad, r


def utrisb(U, b, n, qb):
    """UTRISb (cartea, sectiunea 2.9): UTRIS cu suma oprita la min(i + qb, n)."""
    x = b.copy()
    for i in r(n, 1, -1):
        for j in r(i + 1, min(i + qb, n)):
            x[i] = x[i] - U[i, j] * x[j]
        x[i] = x[i] / U[i, i]
    return x


def cazuri():
    # exemplul din biblioteca, q = 1
    U5 = np.array(
        [
            [2.0, 1.0, 0.0, 0.0, 0.0],
            [0.0, 1.0, 1.0, 0.0, 0.0],
            [0.0, 0.0, 1.0, 1.0, 0.0],
            [0.0, 0.0, 0.0, 1.0, 1.0],
            [0.0, 0.0, 0.0, 0.0, 1.0],
        ]
    )
    b5 = np.array([3.0, 2.0, 2.0, 2.0, 1.0])
    x5 = utrisb(pad(U5), pad(b5), 5, 1)
    assert np.allclose(U5 @ x5[1:], b5)

    # superior banda cu q = 2: amandoua supradiagonalele sunt nenule, deci suma are doi termeni
    U6 = np.array(
        [
            [6.0, -0.4, 1.5, 0.0, 0.0, 0.0],
            [0.0, 4.9, 0.3, -2.1, 0.0, 0.0],
            [0.0, 0.0, 6.7, 0.8, 1.1, 0.0],
            [0.0, 0.0, 0.0, 4.9, -1.2, 0.7],
            [0.0, 0.0, 0.0, 0.0, 5.5, 0.6],
            [0.0, 0.0, 0.0, 0.0, 0.0, 6.4],
        ]
    )
    b6 = np.array([-0.6, -1.4, 0.9, 1.0, -0.1, 0.5])
    x6 = utrisb(pad(U6), pad(b6), 6, 2)
    assert np.allclose(U6 @ x6[1:], b6)
    assert all(U6[i, i + 2] != 0 for i in range(4)), "cazul UTRISb cu q = 2 trebuie sa aiba a doua supradiagonala nenula"
    return [
        {"descriere": "bidiagonala 5x5 din biblioteca", "intrari": {"U": U5, "b": b5, "q": 1}, "iesiri": {"x": x5[1:]}},
        {"descriere": "superior banda 6x6 cu q = 2", "intrari": {"U": U6, "b": b6, "q": 2}, "iesiri": {"x": x6[1:]}},
    ]
