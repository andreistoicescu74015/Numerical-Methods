"""Oracolul lui DET_GPP (determinantul cu GPP) si cazurile lui din tests/fixtures/DET_GPP.json."""

import numpy as np

from ._comun import pad, r
from .GPP import gpp


def det_gpp(A, n):
    """Produsul diagonalei lui U, cu semnul schimbat la fiecare pas la care GPP a interschimbat doua linii."""
    U, p = gpp(A, n)
    det = 1.0
    for k in r(1, n):
        det = det * U[k, k]
    for k in r(1, n - 1):
        if p[k] != k:
            det = -det
    return det, U, p


def cazuri():
    # o interschimbare, doua, trei: semnul se schimba, revine, se schimba
    una = np.array([[0.01, 1.0, 1.0], [1.0, 2.0, 0.0], [2.0, 0.0, 1.0]])
    doua = np.array([[1.0, 2.0, 4.0], [2.0, 0.0, 2.0], [1.0, 4.0, 1.0]])
    zecimal = np.array(
        [
            [0.1, -1.2, -0.6, -0.2],
            [0.9, 1.1, -1.3, -0.8],
            [0.6, -2.0, -0.5, -0.1],
            [1.3, 0.7, -0.3, -0.4],
        ]
    )
    rez = []
    for descriere, A in (("o interschimbare, n = 3", una), ("doua interschimbari, n = 3", doua), ("elemente zecimale, n = 4", zecimal)):
        det, U, p = det_gpp(pad(A), len(A))
        assert np.isclose(det, np.linalg.det(A), rtol=1e-13)
        rez.append({"descriere": descriere, "intrari": {"A": A}, "iesiri": {"U": U[1:, 1:], "p": p[1:], "det": det}})
    assert np.isclose(rez[0]["iesiri"]["det"], -4.98) and np.isclose(rez[1]["iesiri"]["det"], 24)
    return rez
