"""Oracolul lui S_HESS (sistemul Hx = b cu H superior Hessenberg, prin GPP_HESS si UTRIS) si cazurile lui din tests/fixtures/S_HESS.json."""

import numpy as np

from ._comun import pad, r
from .GPP_HESS import gpp_hess
from .UTRIS import utris


def s_hess(H, b, n):
    """Intoarce x si, pe langa el, H factorizata, p si b transformat."""
    F, p = gpp_hess(H, n)
    b = b.copy()
    for k in r(1, n - 1):
        if p[k] == k + 1:
            b[k], b[k + 1] = b[k + 1], b[k]
        b[k + 1] = b[k + 1] - F[k + 1, k] * b[k]
    return utris(F, b, n), F, p, b


def cazuri():
    # exemplul de pornire: solutia sunt codurile ASCII ale literelor din "Gauss"
    mesaj = (
        np.array(
            [
                [52.0, 51.0, 50.0, 51.0, 52.0],
                [54.0, 56.0, 48.0, 56.0, 52.0],
                [0.0, 54.0, 53.0, 50.0, 50.0],
                [0.0, 0.0, 52.0, 51.0, 54.0],
                [0.0, 0.0, 0.0, 50.0, 50.0],
            ]
        ),
        np.array([26334.0, 27302.0, 22939.0, 18159.0, 11500.0]),
    )
    zecimal = (
        np.array(
            [
                [1.4, -0.6, 0.2, 2.1],
                [-0.7, 0.3, 1.8, -0.4],
                [0.0, -2.5, 0.9, 1.1],
                [0.0, 0.0, 0.8, -1.6],
            ]
        ),
        np.array([0.5, -1.3, 2.2, 0.7]),
    )
    rez = []
    for descriere, (H, b) in (("mesajul din laborator, n = 5", mesaj), ("elemente zecimale, n = 4", zecimal)):
        x, F, p, d = s_hess(pad(H), pad(b), len(H))
        assert np.allclose(x[1:], np.linalg.solve(H, b), rtol=1e-13)
        assert np.allclose(np.triu(F[1:, 1:]) @ x[1:], d[1:], rtol=1e-13)
        rez.append({"descriere": descriere, "intrari": {"H": H, "b": b}, "iesiri": {"H": F[1:, 1:], "p": p[1:], "b": d[1:], "x": x[1:]}})
    assert "".join(chr(round(c)) for c in rez[0]["iesiri"]["x"]) == "Gauss"
    return rez
