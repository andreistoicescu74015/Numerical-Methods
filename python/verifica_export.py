"""Ruleaza codul Python generat din pseudocod (python/generat/*.py) pe cazurile din
python/generat/cazuri.json si compara cu rezultatele asteptate: iesirile interpretorului
TypeScript pe aceleasi intrari si, pentru algoritmii din biblioteca, fixture-urile oracolului.
Fiecare fisier se ruleaza de doua ori: functia apelata cu intrarile cazului, apoi fisierul intreg
ca script, cu exemplul scris la sfarsitul lui, care trebuie sa dea aceleasi rezultate.

Fisierele generate si lista de cazuri le scrie testul tests/python.test.ts; rulare de mana,
dupa `npm test`: python python/verifica_export.py
"""

import contextlib
import importlib
import io
import json
import pathlib
import runpy
import sys

import numpy as np

AICI = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(AICI / "generat"))
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")



def compara(caz, obtinut, unde):
    """Diferentele dintre rezultatele obtinute (nume din pseudocod -> valoare) si cele asteptate."""
    probleme = []
    for nume, asteptat in caz["asteptat"].items():
        valoare = np.asarray(obtinut[nume], dtype=float)
        # pozitiile sunt numarate de la 0 in Python si de la 1 in pseudocod
        if nume in caz["indici"]:
            valoare = valoare + 1
        asteptat = np.asarray(asteptat, dtype=float)
        if valoare.shape != asteptat.shape:
            probleme.append(f"{unde}{nume}: forma {valoare.shape} in loc de {asteptat.shape}")
            continue
        eroare = float(np.max(np.abs(valoare - asteptat))) if valoare.size else 0.0
        if not eroare <= 1e-9:
            probleme.append(f"{unde}{nume}: eroare {eroare:.2e}")
    # o iesire care nu este unica poate avea alte valori, la fel de corecte: doar forma ei se compara
    for nume, forma in caz["neunice"].items():
        if np.shape(obtinut[nume]) != tuple(forma):
            probleme.append(f"{unde}{nume}: forma {np.shape(obtinut[nume])} in loc de {tuple(forma)}")
    return probleme


def prag_numpy(caz):
    """Cat poate diferi rezultatul de cel al functiei din NumPy. La metodele directe, rotunjiri.
    Cele iterative se opresc la o toleranta: diferenta este cel mult reziduul pe care il lasa
    testul de oprire, inmultit cu numarul de conditionare al problemei."""
    i = caz["intrari"]
    rotunjiri = 1e-8
    if caz["functie"] in ("JACOBI", "GS", "KACZMARZ"):
        A = np.array(i["A"], dtype=float)
        if A.shape[0] != A.shape[1]:
            return rotunjiri
        # ‖Ax - b‖ ≤ tol ‖b‖, deci ‖x - x*‖ ≤ κ(A) tol ‖x*‖ (teorema de conditionare din curs)
        return rotunjiri + i["tol"] * np.linalg.cond(A, 2) * np.linalg.norm(np.linalg.solve(A, np.array(i["b"], dtype=float)))
    if caz["functie"] in ("MP", "MPI"):
        A = np.array(i["A"], dtype=float)
        # ‖Ay - λy‖₂ / ‖A‖₂ la oprire: cel mult √(2 tol) la MP, 4 tol / (1 - tol) la MPI
        reziduu = np.sqrt(2 * i["tol"]) if caz["functie"] == "MP" else 4 * i["tol"] / (1 - i["tol"])
        # Bauer-Fike: λ este valoare proprie a lui A + E cu ‖E‖₂ = ‖Ay - λy‖₂, deci la cel mult
        # κ₂(V) ‖E‖₂ de una a lui A, cu V matricea vectorilor proprii
        return rotunjiri + np.linalg.cond(np.linalg.eig(A)[1], 2) * np.linalg.norm(A, 2) * reziduu
    if caz["functie"] == "MPI_C":
        A = np.array(i["A"], dtype=float)
        # la oprire y si (μI - A)y fac un unghi θ cu 1 - |cos θ| ≤ tol, pana la rotunjirea lui e. Componenta
        # lui (μI - A)y de-a lungul lui y este μ - λ, iar cea perpendiculara este reziduul:
        # ‖Ay - λy‖₂ = |μ - λ| tg θ, cu tg θ ≤ √(2 tol) / (1 - tol) si |λ| ≤ ‖A‖₂; apoi Bauer-Fike, ca mai sus
        tol = i["tol"] + (A.shape[0] + 2) * np.finfo(float).eps
        reziduu = (abs(i["μ"]) + np.linalg.norm(A, 2)) * np.sqrt(2 * tol) / (1 - tol)
        return rotunjiri + np.linalg.cond(np.linalg.eig(A)[1], 2) * reziduu
    if caz["functie"] in ("QRE", "PCAR"):
        A = np.array(i["A"], dtype=float)
        n = A.shape[0]
        valori, V = np.linalg.eig(A)
        # deflatia sterge cate un element sub tol de pe fiecare linie 2 : n, deci H este ortogonal asemenea cu
        # A + E, unde liniile lui E au norma cel mult tol: ‖E‖₂ ≤ √n tol; apoi Bauer-Fike
        delta = np.linalg.cond(V, 2) * np.sqrt(n) * i["tol"]
        if caz["functie"] == "QRE":
            # delta ≥ tol, deci ajunge si pentru QᵀAQ fata de H, care difera prin elementele sterse
            return rotunjiri + delta
        # fiecare λ_k se muta cu cel mult delta: coeficientii lui p(x) = Π (x - λ_k) se schimba impreuna cu cel
        # mult Π (1 + |λ_k| + delta) - Π (1 + |λ_k|), iar p(3), tiparit si el, cu 3ⁿ ori atat
        r = np.abs(valori)
        return rotunjiri + 3**n * (np.prod(1 + r + delta) - np.prod(1 + r))
    return rotunjiri


def main():
    cazuri = json.loads((AICI / "generat" / "cazuri.json").read_text(encoding="utf-8"))
    greseli = 0
    for caz in cazuri:
        modul = importlib.import_module(caz["modul"])
        f = getattr(modul, caz["functie"])
        probleme = []
        try:
            # in ordine, nu dupa nume: o intrare cu litera greceasca are alt nume in Python (μ devine mu)
            rezultat = f(*caz["intrari"].values())
            oprit = False
        except RuntimeError:
            rezultat = ()
            oprit = True
        if oprit != caz["stop"]:
            probleme.append("s-a oprit cu stop" if oprit else "trebuia sa se opreasca cu stop")
        elif not oprit:
            if len(caz["iesiri"]) == 1:
                rezultat = (rezultat,)
            probleme += compara(caz, dict(zip(caz["iesiri"], rezultat)), "")

        # fisierul intreg, ca script: exemplul de la sfarsit lasa rezultatele in variabilele cu numele lor
        tiparit = io.StringIO()
        try:
            with contextlib.redirect_stdout(tiparit):
                globale = runpy.run_path(str(AICI / "generat" / f"{caz['modul']}.py"), run_name="__main__")
            oprit = False
        except RuntimeError:
            oprit = True
        if oprit != caz["stop"]:
            probleme.append("exemplu: s-a oprit cu stop" if oprit else "exemplu: trebuia sa se opreasca cu stop")
        elif not oprit:
            probleme += compara(caz, {nume: globale[py] for nume, py in zip(caz["iesiri"], caz["rezultateExemplu"])}, "exemplu: ")
            lipsa = [py for py in caz["rezultateExemplu"] if f"{py} =" not in tiparit.getvalue()]
            if lipsa:
                probleme.append(f"exemplu: nu tipareste {', '.join(lipsa)}")
            # comparatia cu NumPy tipareste diferenta; trebuie sa fie mica
            diferente = [float(l.split(":")[-1]) for l in tiparit.getvalue().splitlines() if l.startswith("diferenta maxima fata de NumPy:")]
            # Kaczmarz pe o matrice dreptunghiulara tipareste doar reziduul: solutia nu e unica
            if caz["cuNumpy"] and not diferente and "norma reziduului:" not in tiparit.getvalue():
                probleme.append("exemplu: nu tipareste comparatia cu NumPy")
            mari = [d for d in diferente if not d <= prag_numpy(caz)]
            if mari:
                probleme.append(f"exemplu: diferenta fata de NumPy {mari[0]:.2e}")
        stare = "ok " if not probleme else "RAU"
        print(f"{stare} {caz['modul']:<12} {caz['descriere']:<40} {'; '.join(probleme)}")
        greseli += bool(probleme)

    print(f"{len(cazuri)} cazuri, {greseli} cu probleme")
    sys.exit(1 if greseli else 0)


if __name__ == "__main__":
    main()
