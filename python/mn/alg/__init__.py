"""Oracolul numeric al interpretorului TypeScript: traducerea literala in Python, rand cu rand, a
pseudocodului din biblioteca vizualizatorului, care urmeaza slide-urile cursului; liniile care nu
sunt pe slide sunt marcate acolo cu %.

Fiecare algoritm are modulul lui, mn/alg/<ID>.py, cu functia si cu `cazuri()`: lista cazurilor de
test, fiecare cu `descriere`, `intrari` si `iesiri`. `genereaza_fixturi.py` le ruleaza si scrie
tests/fixtures/<ID>.json. Indicii sunt de la 1, ca in pseudocod: tablourile primite de functii au
o linie si o coloana in plus, nefolosite (vezi `pad` in _comun.py).
"""

import importlib
import pkgutil


def module():
    """Modulele algoritmilor, dupa id. Cele cu numele inceput cu "_" tin ce impart oracolele."""
    return {m.name: importlib.import_module(f"{__name__}.{m.name}") for m in pkgutil.iter_modules(__path__) if not m.name.startswith("_")}
