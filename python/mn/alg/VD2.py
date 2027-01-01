"""Oracolul lui VD2 (vectorul de deplasare implicita al unui pas dublu QR) si cazurile lui din tests/fixtures/VD2.json."""

import numpy as np

from ._comun import pad


def vd2(H, n):
    """Vectorul de deplasare implicita, pe tablouri cu indici de la 1."""
    s = H[n - 1, n - 1] + H[n, n]
    p = H[n - 1, n - 1] * H[n, n] - H[n - 1, n] * H[n, n - 1]
    w = np.zeros(4)
    w[1] = H[1, 1] ** 2 + H[1, 2] * H[2, 1] - s * H[1, 1] + p
    w[2] = H[2, 1] * (H[1, 1] + H[2, 2] - s)
    w[3] = H[2, 1] * H[3, 2]
    return w


def cazuri():
    toate = [
        ("matricea companion din curs: s = p = 0", [[2.0, 3.0, 2.0, -6.0], [1.0, 0.0, 0.0, 0.0], [0.0, 1.0, 0.0, 0.0], [0.0, 0.0, 1.0, 0.0]]),
        ("deplasari complexe, 1 +- i", [[4.0, 1.0, 2.0], [3.0, 1.0, -1.0], [0.0, 1.0, 1.0]]),
        (
            "superior Hessenberg, 5x5",
            [[0.4, -1.2, 0.7, 2.1, -0.3], [1.5, 0.2, -0.9, 0.6, 1.1], [0.0, 1.3, 0.5, -1.7, 0.9], [0.0, 0.0, 1.6, 0.3, -1.0], [0.0, 0.0, 0.0, 1.4, 0.6]],
        ),
    ]
    rezultat = []
    for descriere, H in toate:
        H = np.array(H)
        n = len(H)
        w = vd2(pad(H), n)[1:]
        # prima coloana a lui (H - mu1 I)(H - mu2 I), cu deplasarile calculate de NumPy, este w, apoi zerouri
        mu = np.linalg.eigvals(H[-2:, -2:])
        M = (H - mu[0] * np.eye(n)) @ (H - mu[1] * np.eye(n))
        assert np.allclose(M[:, 0], np.concatenate((w, np.zeros(n - 3))))
        rezultat.append({"descriere": descriere, "intrari": {"H": H}, "iesiri": {"w": w}})
    assert np.array_equal(rezultat[0]["iesiri"]["w"], [7, 2, 1])
    return rezultat
