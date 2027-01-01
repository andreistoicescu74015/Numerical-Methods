import { diferenta, identitate, matvec, norma2, rezolva } from '../../motor/numeric'
import { matriceDin, vectorDin, type Matrice } from '../../motor/valori'
import { matrice, PRAG, valoareDominanta, vector } from '../../motor/verificare'
import type { Sursa } from '../../surse'
import { dif, MAXITER } from '../comun'
import { grila, la, matrice as tablou, vector as sir } from '../factori'
import type { Fisa } from '../fisa'
import * as gen from '../generatoare'
import { vectorPeCerc } from '../plan'

const CURS: Sursa = { doc: 'slide', curs: 'V', titlu: 'Metoda puterii inverse' }
const EXEMPLE: Sursa = { doc: 'slide', curs: 'V', titlu: 'Exemple numerice MP/MPI' }

const COMPANION = [[2, 3, 2, -6], [1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0]]

const scalar = (x: number[], y: number[]): number => x.reduce((s, v, k) => s + v * y[k], 0)
// μI − A
const deplasata = (A: Matrice, mu: number): Matrice => grila(A.n, A.n, (i, j) => (i === j ? mu : 0) - la(A, i, j)).tablou

// Valoarea proprie a lui A cea mai apropiată de μ: μ − 1/θ, cu θ valoarea proprie dominantă a inversei lui μI − A. null
// când inversa nu are una: cele mai apropiate sunt două valori diferite, la aceeași distanță.
function ceaMaiApropiata(A: Matrice, mu: number): number | null {
  const coloane = Array.from({ length: A.n }, (_, j) => rezolva(deplasata(A, mu), vectorDin(Array.from(identitate(A.n).d.slice(j * A.n, (j + 1) * A.n)))))
  if (coloane.some((c) => !c || !c.d.every(Number.isFinite))) return null
  const theta = valoareDominanta(matriceDin(Array.from({ length: A.n }, (_, i) => coloane.map((c) => c!.d[i]))))
  return theta ? mu - 1 / theta : null
}

const fisa: Fisa = {
  id: 'MPI_C',
  capitol: 'proprii',
  grup: 'putere',
  ordine: 15,
  fel: 'iterativ',
  problema: 'valoriProprii',
  titlu: { ro: 'MPI_C, metoda puterii inverse cu deplasare constantă', en: 'MPI_C, inverse power method with a constant shift' },
  nume: { ro: 'MPI_C', en: 'MPI_C' },
  rezumat: { ro: 'un vector propriu pentru λ ≈ μ', en: 'an eigenvector for λ ≈ μ' },
  descriere: {
    ro: 'Găsește un vector propriu al lui A pentru valoarea proprie λ cea mai apropiată de un număr μ ales dinainte, numit deplasare, care nu este el însuși o valoare proprie. Matricea μI − A este atunci nesingulară, iar (μI − A)⁻¹ are vectorii proprii ai lui A, cu valorile proprii 1/(μ − λ_i); cea mai mare în modul dintre ele vine de la λ. Metoda puterii, aplicată acestei inverse, duce deci la un vector propriu al lui λ, cu încă două condiții: λ să fie singura valoare proprie aflată la distanța cea mai mică de μ, iar vectorul de pornire y să aibă o componentă nenulă în subspațiul propriu al lui λ. Inversa nu se calculează: la fiecare iterație se rezolvă sistemul (μI − A) z = y, apoi z se normează. Când vectorii proprii ai lui A formează o bază, convergența este liniară, cu atât mai rapidă cu cât μ este mai aproape de λ decât de celelalte valori proprii. Iterația se oprește când doi vectori consecutivi au practic aceeași direcție: e = |1 − |zᵀy|| nu mai trece de tol. Algoritmul nu calculează și valoarea proprie: ea se obține din vectorul y de la sfârșit, cu câtul Rayleigh, λ ≈ yᵀAy.',
    en: 'Finds an eigenvector of A for the eigenvalue λ closest to a number μ chosen in advance, called the shift, which is not itself an eigenvalue. The matrix μI − A is then nonsingular, and (μI − A)⁻¹ has the eigenvectors of A, with the eigenvalues 1/(μ − λ_i); the largest of them in absolute value comes from λ. The power method, applied to this inverse, thus leads to an eigenvector of λ, under two more conditions: λ is the only eigenvalue at the smallest distance from μ, and the starting vector y has a nonzero part in the eigenspace of λ. The inverse is not computed: at every iteration the system (μI − A) z = y is solved, then z is normalized. When the eigenvectors of A form a basis, the convergence is linear, and the closer μ is to λ compared with the other eigenvalues, the faster it is. The iteration stops when two consecutive vectors have practically the same direction: e = |1 − |zᵀy|| no longer exceeds tol. The algorithm does not compute the eigenvalue too: it comes from the vector y at the end, with the Rayleigh quotient, λ ≈ yᵀAy.',
  },
  precizie: {
    ro: 'La oprirea cu e ≤ tol, până la rotunjiri, ‖Ay − λy‖₂ ≤ |μ − λ| √(2 tol) / (1 − tol), unde λ = yᵀAy se calculează din vectorul de la oprire: reziduul scade cu √tol, nu cu tol. Testul compară doar doi vectori consecutivi, deci dacă pornirea are în subspațiul căutat o componentă foarte mică, rularea se poate opri lângă un vector propriu al altei valori: pentru A = [2 0; 0 5], μ = 2.1, y = (0.001, 1) și tol = 10⁻³ se oprește după o iterație lângă cel al lui 5.',
    en: 'At the stop with e ≤ tol, up to rounding, ‖Ay − λy‖₂ ≤ |μ − λ| √(2 tol) / (1 − tol), where λ = yᵀAy is computed from the vector at the stop: the residual decreases like √tol, not like tol. The test compares only two consecutive vectors, so if the start has a very small part in the sought eigenspace, the run can stop near an eigenvector of another value: for A = [2 0; 0 5], μ = 2.1, y = (0.001, 1) and tol = 10⁻³ it stops after one iteration near the one of 5.',
  },
  alegere: {
    ro: 'Când se știe o aproximare μ a valorii proprii căutate: de regulă ajunge la cea mai apropiată de μ, dacă este una singură; MPI poate găsi alta. Cu μ departe de ea, face de regulă mai multe iterații.',
    en: 'When an approximation μ of the sought eigenvalue is known: as a rule it reaches the one closest to μ, if only one is; MPI may find another. With μ far from it, as a rule it takes more iterations.',
  },
  echivalent: [
    {
      apel: 'scipy.sparse.linalg.eigs(A, k=1, sigma=mu)',
      diferenta: {
        ro: 'Caută aceeași valoare proprie, cea mai apropiată de sigma, și o întoarce împreună cu un vector propriu. Factorizează A − sigma I o singură dată și lucrează cu până la 20 de vectori deodată (metoda Arnoldi), nu doar cu ultimul; cere n ≥ 3.',
        en: 'It looks for the same eigenvalue, the one closest to sigma, and returns it together with an eigenvector. It factorizes A − sigma I only once and works with up to 20 vectors at once (the Arnoldi method), not only with the last one; it needs n ≥ 3.',
      },
    },
  ],

  surse: [
    { ...CURS, ce: 'pseudocod' },
    { doc: 'carte', loc: 'secțiunea 4.3.2', ce: 'teorie', pentru: { ro: 'La ce vector propriu ajunge', en: 'Which eigenvector it reaches' } },
    { doc: 'laborator', nr: 5, loc: 'secțiunea 5.2.2', ce: 'problema' },
  ],
  fataDeSursa: [
    {
      linii: [1, 12],
      text: {
        ro: 'În curs, schema cu deplasare constantă are doar doi pași, sistemul și normarea, într-o buclă fără oprire. Normarea de la început, e, testele și y ← z sunt aici cele din algoritmul MPI al cursului, din care lipsește doar μ = yᵀAy, pentru că μ este dat.',
        en: 'In the course, the scheme with a constant shift has only two steps, the system and the normalization, in a loop with no stop. The normalization at the start, e, the tests and y ← z are here those of algorithm MPI of the course, from which only μ = yᵀAy is missing, because μ is given.',
      },
    },
    {
      linii: [1, 1],
      text: {
        ro: 'Vectorul de pornire y este o intrare, ca rularea să se poată repeta; în curs, în algoritmul MPI, se alege la întâmplare.',
        en: 'The starting vector y is an input, so that the run can be repeated; in the course, in algorithm MPI, it is chosen at random.',
      },
    },
    {
      linii: [2, 6],
      text: {
        ro: 'Linii adăugate: matricea sistemului, B = μI − A, se formează într-o copie, o singură dată, înaintea buclei, pentru că μ nu se schimbă.',
        en: 'Added lines: the matrix of the system, B = μI − A, is formed in a copy, only once, before the loop, because μ does not change.',
      },
    },
    {
      linii: [8, 8],
      text: {
        ro: 'Mesajul și oprirea sunt o singură instrucțiune; în curs sunt două. Testul i > maxiter este cel din curs și lasă să treacă maxiter + 1 iterații.',
        en: 'The message and the stop are a single instruction; in the course they are two. The test i > maxiter is the one of the course and lets maxiter + 1 iterations through.',
      },
    },
    {
      linii: [9, 9],
      text: {
        ro: 'În curs, "se rezolvă sistemul" este un singur pas, fără o metodă numită; aici îl face S_GPP. Soluția se numește z, ca în algoritmul MPI; în schemă este y⁽ᵏ⁾.',
        en: 'In the course, "the system is solved" is a single step, with no method named; here S_GPP does it. The solution is called z, as in algorithm MPI; in the scheme it is y⁽ᵏ⁾.',
      },
    },
    {
      text: {
        ro: 'În curs, metoda puterii inverse păstrează ipotezele metodei puterii: o valoare proprie dominantă și vectori proprii care formează o bază. Prima nu este cerută aici, contează doar valoarea cea mai apropiată de μ: pentru A = [0 1; 1 0], cu valorile proprii 1 și −1, și μ = 0.9, șirul ajunge la vectorul propriu al lui 1. Fără a doua, șirul tinde tot la un vector propriu, dar când valorii căutate îi lipsesc vectori proprii unghiul rămas scade, în general, doar ca 1/k.',
        en: 'In the course, the inverse power method keeps the hypotheses of the power method: a dominant eigenvalue and eigenvectors that form a basis. The first is not required here, only the value closest to μ matters: for A = [0 1; 1 0], with the eigenvalues 1 and −1, and μ = 0.9, the sequence reaches the eigenvector of 1. Without the second, the sequence still tends to an eigenvector, but when the sought value lacks eigenvectors the remaining angle decreases, in general, only like 1/k.',
      },
    },
    {
      text: {
        ro: 'În curs, exemplul cu această matrice, cu y⁽⁰⁾ = e₁ și cu toleranța 10⁻¹⁵ este rulat cu metoda puterii și cu deplasarea Rayleigh; deplasarea constantă μ = 2.5 este aleasă aici.',
        en: 'In the course, the example with this matrix, with y⁽⁰⁾ = e₁ and the tolerance 10⁻¹⁵ is run with the power method and with the Rayleigh shift; the constant shift μ = 2.5 is chosen here.',
      },
    },
    {
      greseala: {
        loc: { doc: 'laborator', nr: 5, loc: 'relația (5.12)' },
        scrie: {
          ro: 'În laborator, deplasarea este numită μ în text, dar în relația de recurență scrie "y⁽ᵏ⁾ = ρ_k(λI − A)⁻¹y⁽ᵏ⁻¹⁾", iar sistemul de sub ea are tot λI − A.',
          en: 'In the laboratory, the shift is called μ in the text, but the recurrence relation reads "y⁽ᵏ⁾ = ρ_k(λI − A)⁻¹y⁽ᵏ⁻¹⁾", and the system under it has λI − A too.',
        },
        corect: {
          ro: 'Matricea este μI − A, cu μ deplasarea. Cu λ se notează valorile proprii, iar pentru o valoare proprie λ matricea λI − A este singulară, deci inversa ei nu există.',
          en: 'The matrix is μI − A, with μ the shift. The letter λ denotes the eigenvalues, and for an eigenvalue λ the matrix λI − A is singular, so its inverse does not exist.',
        },
      },
    },
  ],

  sursa: `y ← y / ‖y‖; i ← 0; e ← 1
fie B[n,n]
pentru l = 1 : n    % B = μI − A
    pentru j = 1 : n
        b_lj ← -a_lj
    b_ll ← μ - a_ll
cât timp e > tol
    dacă i > maxiter atunci stop 'nu a convers în maxiter iterații'
    z ← S_GPP(B, y)    % (μI − A) z = y
    z ← z / ‖z‖
    e ← |1 - |z^T y||
    y ← z; i ← i + 1`,
  bucla: 7,
  variabile: {
    y: { ro: 'aproximarea curentă a vectorului propriu, de normă 1; la sfârșit, rezultatul', en: 'the current approximation of the eigenvector, of norm 1; at the end, the result' },
    i: { ro: 'câte iterații s-au făcut', en: 'how many iterations were done' },
    z: { ro: 'aproximarea următoare: soluția sistemului (μI − A) z = y, apoi același vector adus la norma 1', en: 'the next approximation: the solution of the system (μI − A) z = y, then the same vector scaled to norm 1' },
    B: { ro: 'matricea sistemului, μI − A, aceeași la fiecare iterație', en: 'the matrix of the system, μI − A, the same at every iteration' },
    e: { ro: 'cât s-a schimbat direcția la ultima iterație: 1 minus modulul cosinusului unghiului dintre z și y, deci 0 când direcția a rămas aceeași', en: 'how much the direction changed in the last iteration: 1 minus the absolute value of the cosine of the angle between z and y, so 0 when the direction stayed the same' },
  },

  intrari: [
    { nume: 'A', tip: 'matrice', descriere: { ro: 'n × n', en: 'n × n' }, ipoteze: [{ natura: 'patrata', sursa: CURS }], aleator: 'asemenea' },
    {
      nume: 'y',
      tip: 'vector',
      descriere: { ro: 'lungime n, vectorul de pornire', en: 'length n, the starting vector' },
      ipoteze: [{ natura: 'pornireDeplasata', sursa: CURS }],
      cu: ['A', 'μ'],
      dimensiune: ['A', 'linii'],
    },
    {
      nume: 'μ',
      tip: 'scalar',
      descriere: { ro: 'deplasarea', en: 'the shift' },
      ipoteze: [
        { natura: 'deplasare', sursa: CURS },
        { text: { ro: 'mai aproape de una dintre ele, repetată sau nu, decât de toate celelalte', en: 'closer to one of them, repeated or not, than to all the others' }, sursa: CURS },
      ],
      cu: 'A',
    },
    { nume: 'tol', tip: 'scalar', descriere: { ro: 'toleranța pentru e', en: 'tolerance for e' }, ipoteze: [{ natura: 'toleranta' }] },
    { nume: 'maxiter', tip: 'scalar', descriere: MAXITER, ipoteze: [{ natura: 'iteratii' }] },
  ],
  exemple: [
    {
      id: 'companion',
      titlu: { ro: 'matrice companion de ordinul 4, μ = 2.5', en: 'companion matrix of order 4, μ = 2.5' },
      explicatie: {
        ro: 'Valorile proprii sunt 3, 1 și −1 ± i, iar cea mai apropiată de 2.5 este 3. Următoarea este 1, de 1.5/0.5 = 3 ori mai departe, deci aproape de limită unghiul rămas scade de 3 ori la fiecare iterație, iar e de 3² = 9 ori. Rularea se termină după 16 iterații, la vectorul propriu al lui 3, (27, 9, 3, 1)/√820. Pentru aceeași toleranță, MP face 23 de iterații, iar MPI, 5.',
        en: 'The eigenvalues are 3, 1 and −1 ± i, and the one closest to 2.5 is 3. The next one is 1, 1.5/0.5 = 3 times farther, so near the limit the remaining angle becomes 3 times smaller at every iteration, and e 3² = 9 times. The run ends after 16 iterations, at the eigenvector of 3, (27, 9, 3, 1)/√820. For the same tolerance, MP makes 23 iterations and MPI 5.',
      },
      valori: { A: COMPANION, y: [1, 0, 0, 0], μ: 2.5, tol: 1e-15, maxiter: 50 },
      sursa: EXEMPLE,
      final: 'gata',
    },
    {
      id: 'alta-deplasare',
      titlu: { ro: 'aceeași matrice, μ = 0.9: altă valoare proprie', en: 'the same matrix, μ = 0.9: another eigenvalue' },
      explicatie: {
        ro: 'Cea mai apropiată de 0.9 este acum valoarea proprie 1, deci din aceeași pornire se ajunge la vectorul ei propriu, (0.5, 0.5, 0.5, 0.5). Sunt doar 7 iterații, pentru că următoarea valoare proprie este de 21 de ori mai departe de μ: |0.9 − 3| = 2.1 față de 0.1.',
        en: 'The one closest to 0.9 is now the eigenvalue 1, so the same start leads to its eigenvector, (0.5, 0.5, 0.5, 0.5). It takes only 7 iterations, because the next eigenvalue is 21 times farther from μ: |0.9 − 3| = 2.1 against 0.1.',
      },
      valori: { A: COMPANION, y: [1, 0, 0, 0], μ: 0.9, tol: 1e-15, maxiter: 50 },
      final: 'gata',
    },
    {
      id: 'in-plan',
      titlu: { ro: 'doi pe doi: y se rotește spre (1, −1)', en: 'two by two: y turns towards (1, −1)' },
      explicatie: {
        ro: 'Valorile proprii sunt 3 și 1, cu vectorii proprii (1, 1) și (1, −1), iar μ = 1.4 este mai aproape de 1. La fiecare iterație tangenta unghiului rămas până la (1, −1) scade de 1.6/0.4 = 4 ori: 1, 1/4, 1/16 și așa mai departe. După 6 iterații e ajunge sub 10⁻⁶. Metoda puterii ar ajunge la celălalt, (1, 1), al valorii dominante.',
        en: 'The eigenvalues are 3 and 1, with the eigenvectors (1, 1) and (1, −1), and μ = 1.4 is closer to 1. At every iteration the tangent of the angle left to (1, −1) becomes 1.6/0.4 = 4 times smaller: 1, 1/4, 1/16 and so on. After 6 iterations e gets below 10⁻⁶. The power method would reach the other one, (1, 1), of the dominant value.',
      },
      valori: { A: [[2, 1], [1, 2]], y: [1, 0], μ: 1.4, tol: 1e-6, maxiter: 50 },
      final: 'gata',
    },
    {
      id: 'mu-propriu',
      titlu: { ro: 'μ este chiar o valoare proprie', en: 'μ is exactly an eigenvalue' },
      explicatie: {
        ro: 'μ = 3 este valoare proprie a lui A, deci B = 3I − A este singulară. În S_GPP eliminarea lasă ultimul pivot 0, iar substituția se oprește la împărțirea la el, chiar la prima iterație.',
        en: 'μ = 3 is an eigenvalue of A, so B = 3I − A is singular. In S_GPP the elimination leaves the last pivot 0, and the substitution stops at the division by it, at the very first iteration.',
      },
      valori: { A: COMPANION, y: [1, 0, 0, 0], μ: 3, tol: 1e-10, maxiter: 50 },
      final: 'eroare',
    },
    {
      id: 'la-mijloc',
      titlu: { ro: 'μ la mijloc între două valori proprii', en: 'μ halfway between two eigenvalues' },
      explicatie: {
        ro: 'Valorile proprii 1 și 3 sunt amândouă la distanța 1 de μ = 2, iar (μI − A)⁻¹ are valorile proprii 1 și −1, egale în modul. y trece pe rând prin direcțiile (1, 0) și (0, 1), e rămâne 1 și bucla se oprește la maxiter.',
        en: 'The eigenvalues 1 and 3 are both at distance 1 from μ = 2, and (μI − A)⁻¹ has the eigenvalues 1 and −1, equal in absolute value. y goes in turn through the directions (1, 0) and (0, 1), e stays 1 and the loop stops at maxiter.',
      },
      valori: { A: [[2, 1], [1, 2]], y: [1, 0], μ: 2, tol: 1e-10, maxiter: 20 },
      final: 'stop',
    },
    {
      id: 'pereche-complexa',
      titlu: { ro: 'cele mai apropiate valori proprii sunt complexe', en: 'the closest eigenvalues are complex' },
      explicatie: {
        ro: 'Cele mai apropiate de μ = −1 sunt −1 + i și −1 − i, amândouă la distanța 1. Calculele sunt cu numere reale, deci y nu poate ajunge la un vector propriu complex: se rotește mereu într-un plan, fără să se apropie de o direcție. La oprire, după 51 de iterații, e = 0.849.',
        en: 'The ones closest to μ = −1 are −1 + i and −1 − i, both at distance 1. The computation is with real numbers, so y cannot reach a complex eigenvector: it keeps turning in a plane, without approaching a direction. At the stop, after 51 iterations, e = 0.849.',
      },
      valori: { A: COMPANION, y: [1, 0, 0, 0], μ: -1, tol: 1e-10, maxiter: 50 },
      final: 'stop',
    },
    {
      id: 'fara-componenta',
      titlu: { ro: 'pornire fără componentă pe vectorul căutat', en: 'start with no component on the sought vector' },
      explicatie: {
        ro: 'Cea mai apropiată de μ = 2.1 este valoarea proprie 2, cu vectorul propriu (1, 0). y = (0, 1) este chiar vectorul propriu al lui 5, iar componenta lui pe (1, 0) este 0 și rămâne 0. Rularea se încheie după o iterație la vectorul lui 5, fără niciun semnal: abia yᵀAy = 5 arată că nu este valoarea cea mai apropiată de μ.',
        en: 'The closest to μ = 2.1 is the eigenvalue 2, with the eigenvector (1, 0). y = (0, 1) is itself the eigenvector of 5, and its component on (1, 0) is 0 and stays 0. The run ends after one iteration at the vector of 5, with no signal: only yᵀAy = 5 shows that this is not the value closest to μ.',
      },
      valori: { A: [[2, 0], [0, 5]], y: [0, 1], μ: 2.1, tol: 1e-10, maxiter: 50 },
      final: 'gata',
    },
    {
      id: 'componenta-mica',
      titlu: { ro: 'componentă mică și toleranță mare: oprire prea devreme', en: 'small component and large tolerance: a stop too early' },
      explicatie: {
        ro: 'y = (0.001, 1) are o componentă nenulă pe (1, 0), deci în calcul exact șirul tinde la vectorul propriu al lui 2. Prima iterație îl mută însă doar cu 1.7°, deci e = 4.5 · 10⁻⁴ este deja sub tol = 10⁻³, iar rularea se oprește lângă vectorul lui 5. Cu tol = 10⁻⁴ sunt 5 iterații și se ajunge la cel al lui 2.',
        en: 'y = (0.001, 1) has a nonzero component on (1, 0), so in exact arithmetic the sequence tends to the eigenvector of 2. The first iteration, however, turns it by only 1.7°, so e = 4.5 · 10⁻⁴ is already below tol = 10⁻³, and the run stops near the vector of 5. With tol = 10⁻⁴ there are 5 iterations and the one of 2 is reached.',
      },
      valori: { A: [[2, 0], [0, 5]], y: [0.001, 1], μ: 2.1, tol: 1e-3, maxiter: 50 },
      final: 'gata',
    },
    {
      id: 'pornire-nula',
      titlu: { ro: 'pornire din vectorul nul', en: 'start from the zero vector' },
      explicatie: {
        ro: 'Vectorul nul nu are nicio direcție, iar norma lui este 0: algoritmul se oprește la prima linie, la împărțirea y / ‖y‖.',
        en: 'The zero vector has no direction, and its norm is 0: the algorithm stops at the first line, at the division y / ‖y‖.',
      },
      valori: { A: [[2, 1], [1, 2]], y: [0, 0], μ: 1.4, tol: 1e-6, maxiter: 50 },
      final: 'eroare',
    },
    {
      id: 'nepatrata',
      titlu: { ro: 'matrice care nu este pătrată', en: 'matrix that is not square' },
      explicatie: {
        ro: 'A este 2 × 3, deci μI − A nu există: matricea unitate este pătrată. Rularea se oprește când bucla după l cere linia 3 a lui A.',
        en: 'A is 2 × 3, so μI − A does not exist: the identity matrix is square. The run stops when the loop over l asks for row 3 of A.',
      },
      valori: { A: [[2, 1, 0], [1, 2, 1]], y: [1, 1, 1], μ: 1.4, tol: 1e-6, maxiter: 50 },
      final: 'eroare',
    },
  ],
  iesiri: ['y', 'i'],

  cost: { ro: '≈ 2n³/3 flopi pe iterație, cât un sistem rezolvat cu S_GPP; dacă B, care nu se schimbă, ar fi triangularizată o singură dată, înaintea buclei, ar rămâne ≈ 2n² pe iterație', en: '≈ 2n³/3 flops per iteration, as much as a system solved with S_GPP; if B, which does not change, were triangularized only once, before the loop, ≈ 2n² per iteration would remain' },
  // numarat pe pseudocod: inainte de bucla normarea, 3n − 1, si diagonala lui B, n; pe iteratie S_GPP,
  // 2n³/3 + 3n²/2 − 7n/6, normarea lui z, 3n − 1, si e, 2n
  estimare: (x) => {
    const n = x.forme.A[0]
    return (x.iteratii * (4 * n ** 3 + 9 * n * n + 23 * n - 6)) / 6 + 4 * n - 1
  },

  forma: '(\\mu I - A)\\, z = y^{(k-1)}, \\qquad y^{(k)} = \\dfrac{z}{\\|z\\|}, \\qquad e_k = \\left|1 - |(y^{(k)})^T y^{(k-1)}|\\right|',
  etape: [
    { linii: [1, 1], tex: 'y \\leftarrow y / \\|y\\|', text: { ro: 'vectorul de pornire se normează', en: 'the starting vector is normalized' }, notiuni: ['norma'] },
    { linii: [2, 6], tex: 'B = \\mu I - A', text: { ro: 'matricea sistemului, într-o copie, formată o singură dată: μ este constant', en: 'the matrix of the system, in a copy, formed only once: μ is constant' }, notiuni: ['deplasare', 'identitate'] },
    {
      linii: [9, 9],
      tex: '(\\mu I - A)\\, z = y',
      text: { ro: 'sistemul se rezolvă cu S_GPP: eliminare cu pivotare parțială pe o copie a lui B și substituție înapoi', en: 'the system is solved with S_GPP: elimination with partial pivoting on a copy of B and back substitution' },
      notiuni: ['spectru_transformat', 'eliminare'],
    },
    {
      linii: [10, 12],
      tex: 'z \\leftarrow \\dfrac{z}{\\|z\\|}, \\qquad e = \\bigl|1 - |z^T y|\\bigr|, \\qquad y \\leftarrow z',
      text: { ro: 'z se normează, iar e arată cât s-a mai schimbat direcția față de y, apoi z ia locul lui y', en: 'z is normalized, and e shows how much the direction still changed from y, then z takes the place of y' },
      notiuni: ['produs_scalar', 'criteriu_oprire'],
    },
  ],
  notiuni: ['metoda_puterii_inverse', 'valoare_proprie', 'subspatiu_propriu', 'convergenta_liniara', 'cat_rayleigh'],

  legaturi: [
    {
      cu: 'MPI',
      fel: 'metoda',
      schimbare: {
        ro: 'Deplasarea μ este dată și rămâne aceeași, în loc să fie luată la fiecare iterație din câtul Rayleigh al lui y, deci matricea sistemului se formează o singură dată.',
        en: 'The shift μ is given and stays the same, instead of being taken at every iteration from the Rayleigh quotient of y, so the matrix of the system is formed only once.',
      },
      castig: {
        ro: 'MPI_C ajunge, de regulă, la valoarea proprie cea mai apropiată de un μ ales dinainte, dacă este una singură, iar MPI la una care depinde de pornire, dar convergența lui MPI_C este liniară, nu pătratică, când vectorii proprii ai lui A formează o bază: pe matricea companion din exemplu, cu μ = 2.5, face 16 iterații în loc de 5. O iterație costă cu 2n² + 2n − 1 flopi mai puțin, dar tot ≈ 2n³/3.',
        en: 'MPI_C reaches, as a rule, the eigenvalue closest to a μ chosen in advance, if there is only one, and MPI one that depends on the start, but the convergence of MPI_C is linear, not quadratic, when the eigenvectors of A form a basis: on the companion matrix of the example, with μ = 2.5, it makes 16 iterations instead of 5. An iteration costs 2n² + 2n − 1 flops less, but still ≈ 2n³/3.',
      },
    },
  ],

  invariant: {
    sursa: CURS,
    tex: ({ completi: k }) => {
      const inversa = k === 1 ? '(\\mu I - A)^{-1}' : `(\\mu I - A)^{-${k}}`
      return k === 0 ? 'y^{(0)} = y / \\|y\\|' : `y^{(${k})} = \\rho_{${k}}\\, ${inversa}\\, y^{(0)}, \\quad \\rho_{${k}} > 0, \\quad \\|y^{(${k})}\\| = 1`
    },
    text: ({ completi: k }) =>
      k === 0
        ? { ro: 'y este vectorul de pornire, adus la norma 1, iar B este μI − A.', en: 'y is the starting vector, scaled to norm 1, and B is μI − A.' }
        : k === 1
          ? {
              ro: 'În calcul exact, după prima iterație, y are norma 1 și direcția vectorului de pornire înmulțit cu inversa lui μI − A. Inversa nu se calculează: în locul ei se rezolvă sistemul. Cu rotunjiri, abaterea se măsoară în fiecare sistem în parte.',
              en: 'In exact arithmetic, after the first iteration, y has norm 1 and the direction of the starting vector multiplied by the inverse of μI − A. The inverse is not computed: the system is solved instead. With rounding, the deviation is measured in each system separately.',
            }
          : {
              ro: `În calcul exact, după iterația ${k}, y are norma 1 și direcția vectorului de pornire înmulțit de ${k} ori cu inversa lui μI − A. Inversa nu se calculează: la fiecare iterație se rezolvă un sistem cu aceeași matrice. Cu rotunjiri, abaterea se măsoară în fiecare sistem în parte.`,
              en: `In exact arithmetic, after iteration ${k}, y has norm 1 and the direction of the starting vector multiplied ${k} times by the inverse of μI − A. The inverse is not computed: at every iteration a system with the same matrix is solved. With rounding, the deviation is measured in each system separately.`,
            },
    seMentine: {
      text: {
        ro: 'După iterația k, y are direcția pornirii înmulțite de k ori cu inversa lui μI − A. Sistemul rezolvat de iterația următoare dă z egal cu încă o inversă înmulțită cu y, iar împărțirea la ‖z‖ îi aduce norma la 1 fără să îi schimbe direcția.',
        en: 'After iteration k, y has the direction of the start multiplied k times by the inverse of μI − A. The system solved by the next iteration gives z equal to one more inverse times y, and the division by ‖z‖ brings its norm to 1 without changing its direction.',
      },
      formula: '(\\mu I - A)\\, z = y^{(k)} \\;\\Longrightarrow\\; z = (\\mu I - A)^{-1} y^{(k)} = \\rho_k\\, (\\mu I - A)^{-(k+1)} y^{(0)}',
    },
    // Fiecare iteratie se verifica inapoi: (μI − A) y⁽ʲ⁾ trebuie sa aiba directia si sensul lui y⁽ʲ⁻¹⁾.
    abatere: (m) => {
      const B = deplasata(tablou(m.intrari, 'A'), m.intrari.μ as number)
      // y de la intrare, apoi normat, apoi dupa fiecare iteratie
      const drum = m.drum('y').slice(1, m.completi + 2)
      let ab = Math.abs(norma2(sir(m.stare, 'y').d) - 1)
      for (let j = 1; j < drum.length; j++) {
        const w = matvec(B, vectorDin(drum[j])).d
        const rho = Math.abs(scalar(w, drum[j - 1]))
        ab = Math.max(ab, norma2(w.map((x, i) => x - rho * drum[j - 1][i])) / (norma2(B.d) || 1))
      }
      return ab
    },
  },
  scene: [
    {
      titlu: { ro: 'y pe cercul unitate', en: 'y on the unit circle' },
      text: {
        ro: 'După prima linie, y are norma 1, deci vârful lui stă pe cercul de rază 1. Liniile sunt direcțiile vectorilor proprii. Dacă iterația converge, y se apropie de cea a valorii proprii celei mai apropiate de μ, în afară de cazul în care pornește chiar de pe cealaltă; când μ este mai mic decât acea valoare, y își schimbă și sensul la fiecare iterație. Dacă nu se vede nicio linie, orice vector este vector propriu.',
        en: 'After the first line, y has norm 1, so its tip sits on the circle of radius 1. The lines are the directions of the eigenvectors. If the iteration converges, y approaches the one of the eigenvalue closest to μ, unless it starts exactly on the other one; when μ is smaller than that value, the sense of y also flips at every iteration. If no line is shown, every vector is an eigenvector.',
      },
      legenda: {
        rezultat: { ro: 'direcțiile vectorilor proprii', en: 'the directions of the eigenvectors' },
        curent: { ro: 'y la pasul curent este', en: 'y at the current step is' },
        vechi: { ro: 'y la pașii dinainte', en: 'y at the earlier steps' },
      },
      forme: vectorPeCerc('A', 'y', 'propriiReale'),
    },
  ],
  urmarite: [
    {
      nume: 'y^T A y',
      text: {
        ro: 'câtul Rayleigh al vectorului curent, pe care algoritmul nu îl calculează; când șirul ajunge la vectorul căutat, el tinde la valoarea proprie cea mai apropiată de μ',
        en: 'the Rayleigh quotient of the current vector, which the algorithm does not compute; when the sequence reaches the sought vector, it tends to the eigenvalue closest to μ',
      },
      // inainte de prima normare y nu are norma 1, iar vectorul nul nu are cat Rayleigh
      valoare: (m) => {
        const A = tablou(m.intrari, 'A')
        const y = sir(m.stare, 'y')
        const yy = scalar(y.d, y.d)
        return yy === 0 || A.m !== A.n ? null : scalar(y.d, matvec(A, y).d) / yy
      },
    },
  ],
  // doar asezarea: dupa rezolvare z se normeaza, deci ecuatia nu mai tine cu numerele curente
  ecuatie: { A: 'B', x: 'z', b: 'y', tex: '(\\mu I - A)\\, z = y' },

  numpy: [
    'lam = {y} @ A @ {y}',
    'print("lambda = y^T A y =", lam)',
    'val = np.linalg.eigvals(A)',
    'print("np.linalg.eigvals(A) =", val)',
    '# fata de valoarea proprie cea mai apropiata de mu',
    dif('lam', 'val[np.argmin(np.abs(val - mu))]'),
  ],
  verifica: (d) => {
    const A = matrice(d, 'A', 'intrari')
    const y = vector(d, 'y', 'stare')
    const mu = d.intrari.μ as number
    const tol = typeof d.intrari.tol === 'number' ? d.intrari.tol : PRAG
    const e = d.scalari.e ?? Number.NaN
    const Ay = matvec(A, y)
    const lambda = scalar(y.d, Ay.d)
    const nA = norma2(A.d) || 1
    // (μI − A) y este iteratul dinainte impartit la ‖z‖
    const w = y.d.map((v, k) => mu * v - Ay.d[k])
    const nw = norma2(w) || 1
    const eps = d.cifre ? 10 ** (1 - d.cifre) : Number.EPSILON
    const aproape = ceaMaiApropiata(A, mu)
    return [
      { text: { ro: 'λ = yᵀAy, câtul Rayleigh al lui y', en: 'λ = yᵀAy, the Rayleigh quotient of y' }, fel: 'valoare', valoare: lambda, precis: true },
      // Distanta pana la raspunsul adevarat: depinde si de vectorii proprii ai lui A si de pornire, nu numai de tol. Este
      // impartita la ‖A‖_F, ca reziduul de mai jos: valoarea proprie cautata poate fi 0.
      ...(aproape === null
        ? []
        : [
            {
              text: {
                ro: 'λ față de valoarea proprie a lui A cea mai apropiată de μ, aflată separat, cu metoda puterii aplicată lui (μI - A)⁻¹: diferența, împărțită la ‖A‖_F',
                en: 'λ against the eigenvalue of A closest to μ, found separately, with the power method applied to (μI - A)⁻¹: the difference, divided by ‖A‖_F',
              },
              fel: 'eroare' as const,
              valoare: Math.abs(lambda - aproape) / nA,
            },
          ]),
      { text: { ro: 'e = |1 - |zᵀy|| la oprire, față de tol', en: 'e = |1 - |zᵀy|| at the stop, against tol' }, fel: 'reziduu', valoare: e, prag: tol },
      {
        text: {
          ro: '‖Ay - λy‖₂ / ‖A‖_F, cât de bine e y vector propriu, față de |μ - λ| √(2 (tol + rotunjirea lui e)) / ((1 - tol) ‖A‖_F), dar cel puțin 10⁻⁹',
          en: '‖Ay - λy‖₂ / ‖A‖_F, how well y is an eigenvector, against |μ - λ| √(2 (tol + the rounding of e)) / ((1 - tol) ‖A‖_F), but at least 10⁻⁹',
        },
        fel: 'reziduu',
        valoare: norma2(diferenta(Ay, vectorDin(y.d.map((v) => lambda * v)))) / nA,
        // Partea lui w de-a lungul lui y este μ − λ, iar cea perpendiculara, tg θ ori ea, este reziduul; e = 1 − cos θ ≤ tol da
        // tg θ ≤ √(2 tol) / (1 − tol). (n + 2) ε este eroarea de rotunjire a lui e, ca la MP.
        prag: Math.max(PRAG, (Math.abs(mu - lambda) * Math.sqrt(2 * (tol + (A.n + 2) * eps))) / ((1 - tol) * nA)),
      },
      {
        text: { ro: 'e calculat din y, cu iteratul dinainte luat pe direcția lui (μI - A)y, față de e din rulare', en: 'e computed from y, with the previous iterate taken along (μI - A)y, against the e of the run' },
        fel: 'reziduu',
        valoare: Math.abs(Math.abs(1 - Math.abs(scalar(y.d, w)) / nw) - e),
        // rotunjirile din w si din sistem ii muta directia cu ε ‖A‖ / ‖w‖, mult cand μ este foarte aproape de λ
        prag: Math.max(1e-12, (10 * A.n * eps * nA) / nw),
      },
    ]
  },
  teste: {
    cost: { intrari: (n, r) => ({ A: gen.cuSpectru([5, 2, ...Array.from({ length: n }, (_, k) => 1 / (k + 1))].slice(0, n), r), y: gen.vector(n, r), μ: 5.5, tol: 1e-10, maxiter: 500 }), ordin: 3, exact: true },
    // semnul din afara diagonalei uitat: rularea se termina cu 'gata', la un vector propriu al altei matrice
    stricat: ['← -a_lj', '← a_lj'],
  },
}

export default fisa
