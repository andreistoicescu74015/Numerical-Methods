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
import inspect
import io
import json
import pathlib
import re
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


def ruleaza_exemplul(caz, valori=()):
    """Fisierul intreg, ca script: variabilele ramase si textul tiparit. `valori`: pentru unele intrari, numite ca in
    Python, alte valori decat cele scrise in exemplu."""
    cod = (AICI / "generat" / f"{caz['modul']}.py").read_text(encoding="utf-8")
    functia, exemplul = cod.split('\nif __name__ == "__main__":\n')
    for nume, valoare in dict(valori).items():
        exemplul, gasite = re.subn(rf"^    {nume} = .*$", f"    {nume} = {valoare!r}", exemplul, flags=re.MULTILINE)
        assert gasite == 1, f"{caz['modul']}: {nume} apare de {gasite} ori in exemplu"
    globale = {"__name__": "__main__"}
    tiparit = io.StringIO()
    with contextlib.redirect_stdout(tiparit):
        exec(compile(f'{functia}\nif __name__ == "__main__":\n{exemplul}', caz["modul"], "exec"), globale)
    return globale, tiparit.getvalue()


def la_toleranta(caz, f, tol):
    """Cea mai mare diferenta fata de NumPy a exemplului cu tolerantele puse la `tol`, cu destule treceri."""
    nume = dict(zip(caz["intrari"], inspect.signature(f).parameters))
    try:
        _, tiparit = ruleaza_exemplul(caz, {**{nume[t]: tol for t in caz["tolerante"]}, **{nume[t]: TRECERI for t in caz["treceri"]}})
    except RuntimeError:
        return None
    return float(np.max(diferente_numpy(tiparit)))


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
        try:
            globale, tiparit = ruleaza_exemplul(caz)
            oprit = False
        except RuntimeError:
            oprit = True
        if oprit != caz["stop"]:
            probleme.append("exemplu: s-a oprit cu stop" if oprit else "exemplu: trebuia sa se opreasca cu stop")
        elif not oprit:
            probleme += compara(caz, {nume: globale[py] for nume, py in zip(caz["iesiri"], caz["rezultateExemplu"])}, "exemplu: ")
            lipsa = [py for py in caz["rezultateExemplu"] if f"{py} =" not in tiparit]
            if lipsa:
                probleme.append(f"exemplu: nu tipareste {', '.join(lipsa)}")
            # comparatia cu NumPy tipareste diferenta: mica, sau cat lasa toleranta
            diferente = diferente_numpy(tiparit)
            # Kaczmarz pe o matrice dreptunghiulara tipareste doar reziduul: solutia nu e unica
            if caz["cuNumpy"] and not diferente and "norma reziduului:" not in tiparit:
                probleme.append("exemplu: nu tipareste comparatia cu NumPy")
            mari = [d for d in diferente if not d <= ROTUNJIRI]
            if mari and not (caz["tolerante"] and vine_din_toleranta(lambda tol: la_toleranta(caz, f, tol))):
                probleme.append(f"exemplu: diferenta fata de NumPy {mari[0]:.2e}")
        stare = "ok " if not probleme else "RAU"
        print(f"{stare} {caz['modul']:<12} {caz['descriere']:<40} {'; '.join(probleme)}")
        greseli += bool(probleme)

    print(f"{len(cazuri)} cazuri, {greseli} cu probleme")
    sys.exit(1 if greseli else 0)


if __name__ == "__main__":
    main()
