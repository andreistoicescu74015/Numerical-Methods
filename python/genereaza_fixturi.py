"""Scrie tests/fixtures/<ID>.json pentru fiecare algoritm cu oracol in mn/alg: intrarile si
iesirile cazurilor lui.

Iesirile vin din mn/alg/<ID>.py, traducerea literala a pseudocodului. Interpretorul TypeScript
ruleaza acelasi pseudocod pe aceleasi intrari si trebuie sa dea aceleasi numere.
Rulare din radacina repo-ului: python python/genereaza_fixturi.py
"""

import json
import pathlib
import sys

import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from mn import alg  # noqa: E402


def valori(d):
    """Tablourile NumPy devin liste; numerele si textele raman cum sunt."""
    return {nume: v.tolist() if isinstance(v, np.ndarray) else v for nume, v in d.items()}


dosar = pathlib.Path(__file__).resolve().parents[1] / "tests" / "fixtures"
dosar.mkdir(parents=True, exist_ok=True)
total = 0
for id_, modul in sorted(alg.module().items()):
    cazuri = [{"algoritm": id_, "descriere": c["descriere"], "intrari": valori(c["intrari"]), "iesiri": valori(c["iesiri"])} for c in modul.cazuri()]
    (dosar / f"{id_}.json").write_text(json.dumps({"sursa": f"python/mn/alg/{id_}.py", "cazuri": cazuri}, indent=1, ensure_ascii=False), encoding="utf-8")
    total += len(cazuri)
print(f"{total} cazuri scrise in {dosar}, cate un fisier pentru fiecare dintre cei {len(alg.module())} algoritmi")
