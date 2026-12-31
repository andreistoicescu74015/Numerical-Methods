"""Oracolul lui CAINVB (scalarul c^T A^-1 b fara inversa) si cazurile lui din tests/fixtures/CAINVB.json."""

import numpy as np

from ._comun import pad, r
from .S_GPP import s_gpp


def cainvb(A, b, c, n):
    """alfa = c^T x, cu x solutia sistemului A x = b."""
    x = s_gpp(A, b, n)[0]
    return sum(c[i] * x[i] for i in r(1, n)), x


def cazuri():
    # exemplul de pornire, cu x = (1, 1, 1) si alfa = 6
    pornire = (np.array([[0.0, 1.0, 2.0], [1.0, 0.0, 3.0], [4.0, -3.0, 8.0]]), np.array([3.0, 4.0, 9.0]), np.array([1.0, 2.0, 3.0]))
    zecimal = (
        np.array(
            [
                [0.1, -1.2, -0.6, -0.2],
                [0.9, 1.1, -1.3, -0.8],
                [0.6, -2.0, -0.5, -0.1],
                [1.3, 0.7, -0.3, -0.4],
            ]
        ),
        np.array([-1.3, -0.5, -1.9, -1.3]),
        np.array([0.5, -1.0, 2.0, 0.3]),
    )
    # elementul (1, 2) al inversei
    element = (pornire[0], np.array([0.0, 1.0, 0.0]), np.array([1.0, 0.0, 0.0]))
    rez = []
    for descriere, (A, b, c) in (("x = (1, 1, 1), n = 3", pornire), ("elemente zecimale, n = 4", zecimal), ("elementul (1, 2) al inversei, n = 3", element)):
        alfa, x = cainvb(pad(A), pad(b), pad(c), len(A))
        assert np.isclose(alfa, c @ np.linalg.solve(A, b), atol=1e-13)
        # aceeasi valoare iese si prin inversa
        assert np.isclose(alfa, c @ np.linalg.inv(A) @ b, atol=1e-13)
        rez.append({"descriere": descriere, "intrari": {"A": A, "b": b, "c": c}, "iesiri": {"α": alfa, "x": x[1:]}})
    return rez
