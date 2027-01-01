"""Oracolul lui CROUT_HESS (factorizarea Crout a unei matrice superior Hessenberg) si cazurile lui din tests/fixtures/CROUT_HESS.json."""

import numpy as np

from ._comun import pad, r


def crout_hess(H, n):
    """H = LU, cu L inferior bidiagonala si U cu 1 pe diagonala, scrise peste H."""
    H = H.copy()
    for j in r(2, n):
        H[1, j] = H[1, j] / H[1, 1]
    for k in r(2, n):
        H[k, k] = H[k, k] - H[k, k - 1] * H[k - 1, k]
        for j in r(k + 1, n):
            H[k, j] = (H[k, j] - H[k, k - 1] * H[k - 1, j]) / H[k, k]
    return H


def cazuri():
    # exemplul de pornire: L are diagonala 2, 1, 3, 2, iar U iese intreaga
    intreg = np.array(
        [
            [2.0, 2.0, 4.0, 2.0],
            [4.0, 5.0, 7.0, 6.0],
            [0.0, 1.0, 2.0, 5.0],
            [0.0, 0.0, -3.0, -1.0],
        ]
    )
    # singulara, cu submatricele lider principale de ordin 1 si 2 nesingulare: l_33 = 0
    singulara = np.array([[1.0, 2.0, 3.0], [1.0, 3.0, 4.0], [0.0, 1.0, 1.0]])
    zecimal = np.array(
        [
            [3.0, -0.6, 0.2, 1.1, 0.4],
            [-0.7, 2.5, 0.8, -0.4, 0.3],
            [0.0, 1.5, -4.0, 0.9, 1.1],
            [0.0, 0.0, 0.8, 3.6, -1.2],
            [0.0, 0.0, 0.0, -1.3, 2.7],
        ]
    )
    rez = []
    for descriere, H in (("factori cu numere intregi, n = 4", intreg), ("singulara, cu factorizare, n = 3", singulara), ("elemente zecimale, n = 5", zecimal)):
        n = len(H)
        F = crout_hess(pad(H), n)[1:, 1:]
        L, U = np.tril(F), np.triu(F, 1) + np.eye(n)
        assert np.allclose(L @ U, H, atol=1e-14)
        # l_kk este raportul a doi determinanti de submatrice lider, iar subdiagonala ramane cea a lui H
        minori = [1.0] + [np.linalg.det(H[:k, :k]) for k in range(1, n + 1)]
        assert np.allclose(np.diag(F), [minori[k + 1] / minori[k] for k in range(n)], atol=1e-13)
        assert np.array_equal(np.diag(F, -1), np.diag(H, -1)) and not np.any(np.tril(F, -2))
        rez.append({"descriere": descriere, "intrari": {"H": H}, "iesiri": {"H": F}})
    return rez
