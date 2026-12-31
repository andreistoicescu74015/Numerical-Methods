"""Ruleaza codul Python generat din pseudocod (python/generat/*.py) pe cazurile din
python/generat/cazuri.json si compara cu rezultatele asteptate: iesirile interpretorului
TypeScript pe aceleasi intrari si, pentru algoritmii din biblioteca, fixture-urile oracolului.
Fiecare fisier se ruleaza de doua ori: functia apelata cu intrarile cazului, apoi fisierul intreg
ca script, cu exemplul scris la sfarsitul lui, care trebuie sa dea aceleasi rezultate. Unde interpretorul
se opreste, trebuie sa se opreasca si codul: la "stop" cu RuntimeError, la o impartire la 0, o depasire
sau un radical dintr-un numar negativ cu o eroare de calcul (ArithmeticError).

Un caz care difera se ruleaza inca o data cu @ si np.linalg.norm inlocuite prin sume facute de la stanga la
dreapta, ca in interpretor: NumPy aduna in alta ordine. Daca atunci rezultatele sunt cele asteptate, diferenta
vine numai din rotunjiri si cazul se scrie cu ALTFEL, separat de probleme.

Fisierele generate si lista de cazuri le scrie testul tests/python.test.ts; rulare de mana,
dupa `npm test`: python python/verifica_export.py
"""

import ast
import contextlib
import inspect
import io
import json
import pathlib
import re
import sys

import numpy as np

AICI = pathlib.Path(__file__).resolve().parent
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


# cat poate diferi rezultatul unei metode directe de cel al functiei din NumPy: rotunjiri
ROTUNJIRI = 1e-8
# Tolerantele la care se incearca din nou o metoda iterativa si cat mai poate diferi atunci de NumPy: testul de
# oprire al lui MP lasa in valoarea proprie o eroare de ordinul radicalului tolerantei. Scad cate de zece ori, pentru ca
# MPI se opreste, cu sistemul singular, cand i se cere mai mult dupa ce a ajuns la valoarea proprie.
TOLERANTE = [10.0**-k for k in range(4, 16)]
DUPA_TOLERANTA = 1e-6
TRECERI = 100_000


def vine_din_toleranta(diferenta):
    """O metoda iterativa se opreste la o toleranta, deci difera de NumPy cu cat lasa ea. Diferenta vine de acolo
    daca scade odata cu toleranta; una care ramane este o greseala. `diferenta(tol)`: cea de la alta toleranta, sau
    None cand metoda se opreste inainte sa ajunga la ea."""
    for tol in TOLERANTE:
        d = diferenta(tol)
        if d is None:
            return False
        if d <= DUPA_TOLERANTA:
            return True
    return False


def diferente_numpy(tiparit):
    return [float(l.split(":")[-1]) for l in tiparit.splitlines() if l.startswith("diferenta maxima fata de NumPy:")]


def produs_pe_rand(a, b):
    a, b = np.asarray(a, dtype=float), np.asarray(b, dtype=float)
    linii, coloane = np.atleast_2d(a), b if b.ndim == 2 else b[:, None]
    s = np.zeros((linii.shape[0], coloane.shape[1]))
    for k in range(linii.shape[1]):
        s = s + np.outer(linii[:, k], coloane[k])
    return s.reshape(a.shape[:-1] + b.shape[1:])[()]


def norma_pe_rand(x, *ordin):
    # numai radicalul sumei patratelor se reface: o norma de alt ordin, ceruta din greseala, trebuie sa ramana gresita
    return np.sqrt(produs_pe_rand(np.ravel(x), np.ravel(x))) if ordin in ((), ("fro",)) else np.linalg.norm(x, *ordin)


class SumePeRand(ast.NodeTransformer):
    def visit_BinOp(self, nod):
        self.generic_visit(nod)
        return ast.Call(ast.Name("produs_pe_rand", ast.Load()), [nod.left, nod.right], []) if isinstance(nod.op, ast.MatMult) else nod

    def visit_Call(self, nod):
        self.generic_visit(nod)
        if ast.unparse(nod.func) == "np.linalg.norm":
            nod.func = ast.Name("norma_pe_rand", ast.Load())
        return nod


def ruleaza(cod, nume, f=lambda globale: globale):
    """Ce da `f` pe variabilele unui fisier rulat intreg, ca script cand `nume` este "__main__", si felul in care s-a
    incheiat: 'gata', 'stop' sau 'calcul'. Fiecare fisier isi cere singur oprirea la o depasire: aici este stinsa."""
    globale = {"__name__": nume, "produs_pe_rand": produs_pe_rand, "norma_pe_rand": norma_pe_rand}
    with np.errstate(all="ignore"):
        try:
            exec(compile(cod, nume, "exec"), globale)
            return f(globale), "gata"
        except RuntimeError:
            return None, "stop"
        except ArithmeticError:
            return None, "calcul"


def ruleaza_exemplul(cod, valori=()):
    """Fisierul intreg, ca script: variabilele ramase, textul tiparit si cum s-a incheiat. `valori`: pentru unele intrari,
    numite ca in Python, alte valori decat cele scrise in exemplu."""
    loc = cod.rindex("if __name__ ==")
    functia, exemplul = cod[:loc], cod[loc:]
    for nume, valoare in dict(valori).items():
        exemplul, gasite = re.subn(rf"^    {nume} = .*$", f"    {nume} = {valoare!r}", exemplul, flags=re.MULTILINE)
        assert gasite == 1, f"{nume} apare de {gasite} ori in exemplu"
    tiparit = io.StringIO()
    with contextlib.redirect_stdout(tiparit):
        globale, final = ruleaza(functia + exemplul, "__main__")
    return globale, tiparit.getvalue(), final


def verifica(caz, cod):
    """Problemele unui caz, pe textul fisierului lui."""
    probleme = []
    # in ordine, nu dupa nume: o intrare cu litera greceasca are alt nume in Python (μ devine mu)
    rezultat, final = ruleaza(cod, caz["modul"], lambda globale: globale[caz["functie"]](*caz["intrari"].values()))
    if final != caz["final"]:
        probleme.append(f"s-a incheiat cu {final}, nu cu {caz['final']}")
    elif final == "gata":
        if len(caz["iesiri"]) == 1:
            rezultat = (rezultat,)
        probleme += compara(caz, dict(zip(caz["iesiri"], rezultat)), "")

    # fisierul intreg, ca script: exemplul de la sfarsit lasa rezultatele in variabilele cu numele lor
    globale, tiparit, final = ruleaza_exemplul(cod)
    if final != caz["final"]:
        probleme.append(f"exemplu: s-a incheiat cu {final}, nu cu {caz['final']}")
    elif final == "gata":
        probleme += compara(caz, {nume: globale[py] for nume, py in zip(caz["iesiri"], caz["rezultateExemplu"])}, "exemplu: ")
        lipsa = [py for py in caz["rezultateExemplu"] if f"{py} =" not in tiparit]
        if lipsa:
            probleme.append(f"exemplu: nu tipareste {', '.join(lipsa)}")
        if caz["cuNumpy"]:
            probleme += fata_de_numpy(caz, cod, tiparit)
    return probleme


def fata_de_numpy(caz, cod, tiparit):
    """Comparatia cu NumPy tipareste diferenta: mica, sau cat lasa toleranta."""
    diferente = diferente_numpy(tiparit)
    # Kaczmarz pe o matrice dreptunghiulara tipareste doar reziduul: solutia nu e unica
    if not diferente and "norma reziduului:" not in tiparit:
        return ["exemplu: nu tipareste comparatia cu NumPy"]
    mari = [d for d in diferente if not d <= ROTUNJIRI]
    if not mari:
        return []

    # numele din Python ale intrarilor, in ordinea lor
    parametri, _ = ruleaza(cod, caz["modul"], lambda globale: inspect.signature(globale[caz["functie"]]).parameters)
    nume = dict(zip(caz["intrari"], parametri))

    def la_toleranta(tol):
        _, tiparit, final = ruleaza_exemplul(cod, {**{nume[t]: tol for t in caz["tolerante"]}, **{nume[t]: TRECERI for t in caz["treceri"]}})
        return float(np.max(diferente_numpy(tiparit))) if final == "gata" else None

    if caz["tolerante"] and vine_din_toleranta(la_toleranta):
        return []
    return [f"exemplu: diferenta fata de NumPy {mari[0]:.2e}"]


def judeca(caz, cod):
    """'ok ', 'RAU' sau 'ALTFEL', cu problemele cazului."""
    probleme = verifica(caz, cod)
    if not probleme:
        return "ok ", probleme
    return "RAU" if verifica(caz, ast.unparse(SumePeRand().visit(ast.parse(cod)))) else "ALTFEL", probleme


def main():
    cazuri = json.loads((AICI / "generat" / "cazuri.json").read_text(encoding="utf-8"))
    greseli = altfel = 0
    for caz in cazuri:
        cod = (AICI / "generat" / f"{caz['modul']}.py").read_text(encoding="utf-8")
        stare, probleme = judeca(caz, cod)
        greseli += stare == "RAU"
        altfel += stare == "ALTFEL"
        print(f"{stare} {caz['modul']:<12} {caz['descriere']:<40} {'; '.join(probleme)}")

    print(f"{len(cazuri)} cazuri, {greseli} cu probleme, {altfel} altfel din rotunjiri")
    sys.exit(1 if greseli else 0)


if __name__ == "__main__":
    main()
