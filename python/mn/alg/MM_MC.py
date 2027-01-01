"""Oracolul lui MM_MC (produsul aproximat Monte Carlo, cu indicii extrasi dati) si cazurile lui din tests/fixtures/MM_MC.json."""

import itertools

import numpy as np

from ._comun import pad, r


def mm_mc(A, B, p, t, m, n):
    """Media matricelor X = a_i b_i^T / p_i, cu indicii i dati in t."""
    s = len(t) - 1
    C = np.zeros((m + 1, n + 1))
    for k in r(1, s):
        i = int(t[k])
        X = np.zeros((m + 1, n + 1))
        for h in r(1, m):
            for j in r(1, n):
                X[h, j] = A[h, i] * B[i, j] / p[i]
        C = C + X
    C = C / s
    return C


def cazuri():
    A = np.array([[1.0, 2.0, 0.0], [0.0, 1.0, 3.0]])
    B = np.array([[1.0, 0.0], [2.0, 1.0], [0.0, 1.0]])
    p = np.array([0.5, 0.25, 0.25])

    def ruleaza(A, B, p, t):
        return mm_mc(pad(A), pad(B), pad(p), pad(np.array(t, dtype=float)), A.shape[0], B.shape[1])[1:, 1:]

    # media dupa toate sirurile de doi indici, fiecare cu probabilitatea lui, este AB
    medie = sum(p[i - 1] * p[j - 1] * ruleaza(A, B, p, [i, j]) for i, j in itertools.product((1, 2, 3), repeat=2))
    assert np.allclose(medie, A @ B, atol=1e-14)

    A2 = np.array([[0.4, -1.3, 0.8, 2.1], [1.7, 0.6, -0.9, 0.2], [-0.5, 1.1, 0.3, -1.4]])
    B2 = np.array([[1.2, -0.7], [0.3, 0.9], [-1.6, 0.4], [0.8, 1.5]])
    rez = []
    for descriere, a, b, q, t in (
        ("exemplul de pornire, C = AB", A, B, p, [1.0, 1.0, 2.0, 3.0]),
        ("doua extrageri", A, B, p, [3.0, 1.0]),
        ("A 3 x 4, B 4 x 2, cu zecimale", A2, B2, np.array([0.1, 0.2, 0.3, 0.4]), [4.0, 2.0, 4.0]),
    ):
        C = ruleaza(a, b, q, t)
        ref = sum(np.outer(a[:, int(i) - 1], b[int(i) - 1, :]) / q[int(i) - 1] for i in t) / len(t)
        assert np.allclose(C, ref, atol=1e-14)
        rez.append({"descriere": descriere, "intrari": {"A": a, "B": b, "p": q, "t": np.array(t)}, "iesiri": {"C": C}})
    return rez
