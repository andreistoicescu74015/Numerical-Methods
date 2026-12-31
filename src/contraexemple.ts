// Contraexemple din curs: intrari care incalca o ipoteza a algoritmului (sau ating un caz limita)
// si arata ce se intampla atunci. Fiecare spune ce se vede si unde e ipoteza in curs; `final` este
// felul in care se termina rularea, verificat in tests/contraexemple.test.ts. Contraexemplele unui
// algoritm sunt in inregistrarea lui din biblioteca (campul `contraexemple`); aici sunt tipul si
// matricele pe care le impart mai multi algoritmi.
import type { Limba } from './motor/mesaje'

type Text = Record<Limba, string>

export interface Contraexemplu {
  titlu: Text
  explicatie: Text
  // valorile tuturor intrarilor algoritmului
  valori: Record<string, number | number[] | number[][]>
  // cifrele semnificative ale aritmeticii pe care se vede; lipsa: dubla precizie
  cifre?: number
  final: 'gata' | 'stop' | 'eroare'
}

// pivotul de la pasul 1 este 0, desi matricea este nesingulara (det = -3)
export const PIVOT_NUL = [
  [0, 1, 2],
  [1, 1, 1],
  [2, 1, 3],
]
// singulara: linia 2 este dublul liniei 1
export const SINGULARA = [
  [1, 2, 3],
  [2, 4, 6],
  [1, 1, 1],
]
// tridiagonala, cu pivotul de la pasul 1 egal cu 0
export const BANDA_PIVOT_NUL = [
  [0, 1, 0, 0],
  [1, 2, 1, 0],
  [0, 1, 2, 1],
  [0, 0, 1, 2],
]
// simetrica si pozitiv definita (valorile proprii 2.8, 0.1, 0.1), dar nu diagonal dominanta
export const SPD_NEDOMINANTA = [
  [1, 0.9, 0.9],
  [0.9, 1, 0.9],
  [0.9, 0.9, 1],
]

export const PIVOT_NUL_TEXT: Text = {
  ro: 'Submatricea lider A[1] = 0 este singulară, deci pivotul de la pasul 1 este 0 și algoritmul nu poate împărți la el (slide-ul "Strategii de pivotare"). A este totuși nesingulară: GPP pe aceeași matrice merge până la capăt.',
  en: 'The leading submatrix A[1] = 0 is singular, so the pivot of step 1 is 0 and the algorithm cannot divide by it (slide "Strategii de pivotare"). A is nonsingular nonetheless: GPP on the same matrix runs to the end.',
}
