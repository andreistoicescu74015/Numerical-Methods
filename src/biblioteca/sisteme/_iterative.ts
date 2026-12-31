// Ce impart fisele metodelor iterative pentru Ax = b: texte, mesajul de oprire, relatia cu metoda directa si
// matricea de iteratie, conditia ei de convergenta, desenul in plan.
import { factoriIteratie } from '../factori'
import type { Legatura, Scena, Text, Vedere } from '../fisa'
import { drumulAproximarilor } from '../plan'

export const TOLERANTA: Text = { ro: 'toleranța pentru ‖Ax − b‖ / ‖b‖', en: 'tolerance for ‖Ax − b‖ / ‖b‖' }
export const PORNIRE: Text = { ro: 'lungime n, aproximarea de pornire', en: 'length n, the starting approximation' }

// ultima propozitie din `descriere`
export const REPETARE: Text = {
  ro: 'Trecerile se repetă până când reziduul relativ ‖Ax − b‖ / ‖b‖ este cel mult tol; dacă nu ajunge acolo în maxiter treceri, algoritmul se oprește cu un mesaj.',
  en: 'The sweeps are repeated until the relative residual ‖Ax − b‖ / ‖b‖ is at most tol; if it does not get there in maxiter sweeps, the algorithm stops with a message.',
}

// Conditia pe raza spectrala nu este doar suficienta, cum spune semnul ei din fisa.
export const NUMAI_ATUNCI: Text = { ro: 'condiția este și necesară: numai atunci metoda converge din orice pornire', en: 'the condition is also necessary: only then does the method converge from any start' }

// `variabile`: numele pe care le au toate
export const COMUNE: Record<'x' | 'r' | 'e' | 'k', Text> = {
  x: { ro: 'aproximarea curentă a soluției; la sfârșit, rezultatul', en: 'the current approximation of the solution; at the end, the result' },
  r: { ro: 'reziduul Ax − b al aproximării curente', en: 'the residual Ax − b of the current approximation' },
  e: { ro: 'mărimea din testul de oprire, ‖r‖ / ‖b‖: reziduul raportat la mărimea lui b', en: 'the quantity of the stopping test, ‖r‖ / ‖b‖: the residual relative to the size of b' },
  k: { ro: 'câte treceri prin toate ecuațiile s-au făcut', en: 'how many sweeps through all equations were done' },
}

// textele etapelor care calculeaza reziduul
export const REZIDUU_PORNIRE: Text = { ro: 'reziduul aproximării de pornire, raportat la mărimea lui b', en: 'the residual of the starting approximation, relative to the size of b' }
export const TEST_OPRIRE: Text = { ro: 'testul de oprire: cât de departe este Ax de b după această trecere', en: 'the stopping test: how far Ax is from b after this sweep' }

// Deosebirile fata de curs: testul la care se opreste iteratia si linia care il pregateste.
export const OPRIRE_CURS: Text = {
  ro: 'În curs, iterația continuă până când norma ‖Ax − b‖ este mică; aici ea se împarte la ‖b‖ și se compară cu tol, iar după maxiter treceri algoritmul se oprește cu un mesaj.',
  en: 'In the course, the iteration goes on until the norm ‖Ax − b‖ is small; here it is divided by ‖b‖ and compared with tol, and after maxiter sweeps the algorithm stops with a message.',
}
export const REZIDUU_ADAUGAT: Text = { ro: 'Linie adăugată: reziduul aproximării noi, pentru testul de oprire.', en: 'Added line: the residual of the new approximation, for the stopping test.' }

export const MESAJ_ITERATII = { "'nu a convers în maxiter iterații'": "'no convergence in maxiter iterations'" }

export const DE_LA_APROXIMARE: Text = {
  ro: 'Pornește de la o aproximare și o recalculează trecere cu trecere, până când reziduul relativ este cel mult tol, în loc să triangularizeze matricea; A rămâne neschimbată.',
  en: 'It starts from an approximation and recomputes it sweep after sweep, until the relative residual is at most tol, instead of triangularizing the matrix; A stays unchanged.',
}
// Jacobi si Gauss-Seidel fata de S_GPP: ≈ 2n² flopi iteratia si ≈ 2n² testul, langa 2n³/3
export const FATA_DE_S_GPP: Legatura = {
  cu: 'S_GPP',
  fel: 'metoda',
  schimbare: DE_LA_APROXIMARE,
  castig: {
    ro: 'O trecere costă ≈ 4n² flopi cu tot cu testul de oprire, iar eliminarea ≈ 2n³/3, deci pe o matrice fără zerouri metoda este mai ieftină doar când ajunge la tol în mai puțin de n/6 treceri. Zerourile lui A rămân zerouri, iar o trecere care sare peste ele costă și mai puțin. În schimb, convergența nu este sigură pentru orice matrice nesingulară.',
    en: 'One sweep costs ≈ 4n² flops together with the stopping test, and the elimination ≈ 2n³/3, so on a matrix without zeros the method is cheaper only when it reaches tol in fewer than n/6 sweeps. The zeros of A stay zeros, and a sweep that skips them costs even less. On the other hand, convergence is not certain for every nonsingular matrix.',
  },
}

// Matricea de iteratie B si vectorul c. Cu un zero pe diagonala, D si L nu au inversa, deci nu exista nici ele, iar
// grilele ar arata ∞.
export const iteratie = (metoda: 'jacobi' | 'gs'): Vedere[] =>
  factoriIteratie(metoda, 'A', 'b').map((v) => ({
    ...v,
    calcul: (m) => {
      const { A } = m.stare
      return A?.tip === 'matrice' && A.d.some((x, k) => k % (A.n + 1) === 0 && x === 0) ? null : v.calcul(m)
    },
  }))

// Desenul in plan, pentru doua necunoscute; `text` spune cum se misca x la metoda aceasta.
export const desen = (text: Text): Scena[] => [
  {
    titlu: { ro: 'drumul aproximărilor printre dreptele ecuațiilor', en: 'the path of the approximations among the lines of the equations' },
    text,
    legenda: {
      data: { ro: 'ecuațiile, ca drepte', en: 'the equations, as lines' },
      curent: { ro: 'aproximarea curentă este', en: 'the current approximation is' },
      vechi: { ro: 'drumul aproximărilor, de la pornire', en: 'the path of the approximations, from the start' },
      rezultat: { ro: 'soluția,', en: 'the solution,' },
    },
    forme: drumulAproximarilor('A', 'b', 'x'),
  },
]
