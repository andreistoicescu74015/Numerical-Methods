"""Oracolul lui GPC (eliminarea gaussiana cu pivotare completa) si cazurile lui din tests/fixtures/GPC.json."""

import numpy as np

from ._comun import pad, r


def gpc(A, n):
    """Intoarce A cu U sus si multiplicatorii jos, si permutarile p, q (p[0] si q[0] nefolosite)."""
    A = A.copy()
    p = np.zeros(n, dtype=int)
    q = np.zeros(n, dtype=int)
    for k in r(1, n - 1):
        ik, jk = k, k
        for j in r(k, n):
            for i in r(k, n):
                if abs(A[i, j]) > abs(A[ik, jk]):
                    ik, jk = i, j
        p[k] = ik
        q[k] = jk
        for j in r(k, n):
            A[k, j], A[ik, j] = A[ik, j], A[k, j]
        for i in r(1, n):
            A[i, k], A[i, jk] = A[i, jk], A[i, k]
        for i in r(k + 1, n):
            A[i, k] = A[i, k] / A[k, k]
        for j in r(k + 1, n):
            for i in r(k + 1, n):
                A[i, j] = A[i, j] - A[i, k] * A[k, j]
    return A, p, q


def cazuri():
    # exemplul de pornire: pivotul pasului 2 vine din linia 3 si coloana 3
    pornire = np.array([[3.0, 1.0, 1.0], [2.0, 2.0, 0.0], [1.0, 0.0, 2.0]])
    zecimal = np.array(
        [
            [0.1, -1.2, -0.6, -0.2],
            [0.9, 1.1, -1.3, -0.8],
            [0.6, -2.0, -0.5, -0.1],
            [1.3, 0.7, -0.3, -0.4],
        ]
    )
    # doua elemente cu acelasi modul maxim: ramane primul in ordinea coloanelor
    egalitate = np.array([[1.0, -4.0], [4.0, 2.0]])
    rez = []
    for descriere, A in (("pivotul din linia 3 si coloana 3, n = 3", pornire), ("elemente zecimale, n = 4", zecimal), ("doua module maxime egale, n = 2", egalitate)):
        n = len(A)
        F, p, q = gpc(pad(A), n)
        # P A Q = L U, cu multiplicatorii fiecarui pas permutati de interschimbarile de linii de dupa el
        U = np.triu(F[1:, 1:])
        L, P, Q = np.eye(n), np.eye(n), np.eye(n)
        for k in range(1, n):
            L[[k - 1, p[k] - 1], : k - 1] = L[[p[k] - 1, k - 1], : k - 1]
            P[[k - 1, p[k] - 1]] = P[[p[k] - 1, k - 1]]
            Q[:, [k - 1, q[k] - 1]] = Q[:, [q[k] - 1, k - 1]]
            L[k:, k - 1] = F[k + 1 :, k]
        assert np.allclose(P @ A @ Q, L @ U, atol=1e-14)
        assert np.all(np.abs(L) <= 1) and all(abs(U[k, k]) >= np.max(np.abs(U[k, k:])) for k in range(n))
        rez.append({"descriere": descriere, "intrari": {"A": A}, "iesiri": {"A": F[1:, 1:], "p": p[1:], "q": q[1:]}})
    assert np.allclose(rez[0]["iesiri"]["A"], [[3, 1, 1], [2 / 3, 5 / 3, -1 / 3], [1 / 3, -2 / 5, 6 / 5]], atol=1e-15)
    assert list(rez[0]["iesiri"]["p"]) == [1, 3] and list(rez[0]["iesiri"]["q"]) == [1, 3]
    assert list(rez[1]["iesiri"]["p"]) != [1, 2, 3] and list(rez[1]["iesiri"]["q"]) != [1, 2, 3]
    assert list(rez[2]["iesiri"]["p"]) == [2] and list(rez[2]["iesiri"]["q"]) == [1]
    return rez
