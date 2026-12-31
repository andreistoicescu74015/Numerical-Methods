"""Oracolul lui RF (aplicarea unui reflector pe un vector) si cazurile lui din tests/fixtures/RF.json."""

import numpy as np

from ._comun import pad, r


def rf(u, beta, y, m):
    """y <- U_1 y, pentru reflectorul lasat de RFG cu k = 1: u[1] tine -sigma, iar beta sta separat."""
    u = u.copy()
    y = y.copy()
    if beta != 0:
        t = u[1]
        u[1] = beta
        nu = sum(u[i] * y[i] for i in r(1, m)) / beta
        for i in r(1, m):
            y[i] = y[i] - nu * u[i]
        u[1] = t
    return y


def cazuri():
    rez = []
    for descriere, u, beta, y in (
        ("a doua coloana a exemplului de triangularizare din curs", [-3.0, -1 / 3, 2 / 3], 5 / 3, [3.0, 1.0, -1.0]),
        ("vectorul din care a fost generat reflectorul", [-3.0, 2 / 3, 0.0, 1 / 3], 5 / 3, [2.0, 2.0, 0.0, 1.0]),
        ("beta nul", [0.0, 0.0, 0.0], 0.0, [1.0, 2.0, 3.0]),
    ):
        u, y = np.array(u), np.array(y)
        m = len(u)
        # U_1 format explicit este o matrice ortogonala
        plin = np.array([beta, *u[1:]])
        U = np.eye(m) if beta == 0 else np.eye(m) - np.outer(plin, plin) / beta
        assert np.allclose(U @ U.T, np.eye(m))
        z = rf(pad(u), beta, pad(y), m)[1:]
        assert np.allclose(z, U @ y)
        rez.append({"descriere": descriere, "intrari": {"u": u, "β": beta, "y": y}, "iesiri": {"y": z}})
    assert np.allclose(rez[0]["iesiri"]["y"], [-1, 1.8, -2.6])
    assert np.allclose(rez[1]["iesiri"]["y"], [-3, 0, 0, 0])
    return rez
