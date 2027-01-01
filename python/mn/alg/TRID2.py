"""Oracolul lui TRID2 (triangularizarea unui bloc diagonal 2 x 2) si cazurile lui din tests/fixtures/TRID2.json."""

import math

import numpy as np

from ._comun import norma, pad, r, sgn


def trid2(S, k, n):
    """Triangularizarea blocului de pe liniile k si k + 1, pe tablouri cu indici de la 1. Intoarce (S, c, s)."""
    S = S.copy()
    c, s, l = 1.0, 0.0, k + 1
    beta = S[k, k] + S[l, l]
    disc = (S[k, k] - S[l, l]) ** 2 + 4 * S[k, l] * S[l, k]
    if disc >= 0:
        lam = (beta + sgn(beta) * math.sqrt(disc)) / 2
        x = [lam - S[l, l], S[l, k]]
        delta = lam - S[k, k]
        if abs(delta) > abs(x[0]):
            x = [S[k, l], delta]
        rr = norma(x)
        if rr != 0:
            c, s = x[0] / rr, -x[1] / rr
            for i in r(1, l):
                t = S[i, k]
                S[i, k] = c * t - s * S[i, l]
                S[i, l] = s * t + c * S[i, l]
            for j in r(k, n):
                t = S[k, j]
                S[k, j] = c * t - s * S[l, j]
                S[l, j] = s * t + c * S[l, j]
            S[l, k] = 0
    return S, c, s


def cazuri():
    toate = [
        ("bloc cu valorile proprii 5 si 2, la inceput", [[4.0, 1.0, 2.0], [2.0, 3.0, 1.0], [0.0, 0.0, 6.0]], 1),
        ("bloc cu valori proprii complexe: ramane neschimbat", [[2.0, 1.0, 3.0], [0.0, 1.0, 1.0], [0.0, -1.0, 1.0]], 2),
        ("bloc la mijloc, cu x din prima linie", [[0.5, -1.1, 0.3, 0.9], [0.0, 1.2, 0.7, -0.4], [0.0, 0.1, 3.4, 1.6], [0.0, 0.0, 0.0, -2.0]], 2),
        ("bloc deja superior triunghiular, cu aceeasi valoare pe diagonala", [[2.0, 1.0], [0.0, 2.0]], 1),
    ]
    rezultat = []
    for descriere, S, k in toate:
        S = np.array(S)
        n = len(S)
        T, c, s = trid2(pad(S), k, n)
        T = T[1:, 1:]
        P = np.eye(n)
        P[k - 1 : k + 1, k - 1 : k + 1] = [[c, s], [-s, c]]
        assert np.allclose(P.T @ S @ P, T) and np.isclose(c * c + s * s, 1)
        val = np.linalg.eigvals(S[k - 1 : k + 1, k - 1 : k + 1])
        if np.all(np.isreal(val)):
            # valorile proprii ajung pe diagonala, cea de modul mai mare intai
            assert T[k, k - 1] == 0
            assert np.allclose(np.diag(T)[k - 1 : k + 1], sorted(val.real, key=abs, reverse=True))
        else:
            assert np.array_equal(T, S) and (c, s) == (1, 0)
        rezultat.append({"descriere": descriere, "intrari": {"S": S, "k": k}, "iesiri": {"S": T, "c": c, "s": s}})
    return rezultat
