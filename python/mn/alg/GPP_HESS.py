"""Oracolul lui GPP_HESS (eliminarea gaussiana cu pivotare partiala pe o matrice superior Hessenberg) si cazurile lui din tests/fixtures/GPP_HESS.json."""

import numpy as np

from ._comun import pad, r


def gpp_hess(H, n):
    """Pivotul se alege intre h_kk si h_{k+1,k}. Intoarce H, cu U sus si multiplicatorii pe subdiagonala, si p
    (p[0] nefolosit)."""
    H = H.copy()
    p = np.zeros(n, dtype=int)
    for k in r(1, n - 1):
        p[k] = k
        if abs(H[k + 1, k]) > abs(H[k, k]):
            p[k] = k + 1
            for j in r(k, n):
                H[k, j], H[k + 1, j] = H[k + 1, j], H[k, j]
        H[k + 1, k] = H[k + 1, k] / H[k, k]
        for j in r(k + 1, n):
            H[k + 1, j] = H[k + 1, j] - H[k + 1, k] * H[k, j]
    return H, p


def cazuri():
    # exemplul de pornire: la fiecare pas pivotul vine de pe linia de dedesubt
    cheia = np.array(
        [
            [52.0, 51.0, 50.0, 51.0, 52.0],
            [54.0, 56.0, 48.0, 56.0, 52.0],
            [0.0, 54.0, 53.0, 50.0, 50.0],
            [0.0, 0.0, 52.0, 51.0, 54.0],
            [0.0, 0.0, 0.0, 50.0, 50.0],
        ]
    )
    # la pasul 1 este egalitate, la pasul 2 pivotul curent este 0
    egalitate = np.array([[1.0, 1.0, 1.0], [1.0, 1.0, 2.0], [0.0, 1.0, 1.0]])
    zecimal = np.array(
        [
            [1.4, -0.6, 0.2, 2.1],
            [-0.7, 0.3, 1.8, -0.4],
            [0.0, -2.5, 0.9, 1.1],
            [0.0, 0.0, 0.8, -1.6],
        ]
    )
    rez = []
    for descriere, H, asteptat in (("cheia din laborator, n = 5", cheia, [2, 3, 4, 5]), ("egalitate, apoi pivot 0, n = 3", egalitate, [1, 3]), ("elemente zecimale, n = 4", zecimal, [1, 3, 3])):
        n = len(H)
        F, p = gpp_hess(pad(H), n)
        F, p = F[1:, 1:], p[1:]
        assert p.tolist() == asteptat
        # aceleasi inmultiri la stanga, cu matrice: U = M_(n-1) P_(n-1) ... M_1 P_1 H
        T = H.copy()
        for k in range(n - 1):
            P, M = np.eye(n), np.eye(n)
            P[[k, p[k] - 1]] = P[[p[k] - 1, k]]
            M[k + 1, k] = -F[k + 1, k]
            T = M @ P @ T
        assert np.allclose(np.triu(F), T, atol=1e-13)
        assert np.all(np.abs(np.diag(F, -1)) <= 1)
        semn = (-1) ** np.count_nonzero(p != np.arange(1, n))
        assert np.isclose(semn * np.prod(np.diag(F)), np.linalg.det(H), rtol=1e-13)
        rez.append({"descriere": descriere, "intrari": {"H": H}, "iesiri": {"H": F, "p": p}})
    return rez
