import { diferenta, matvec, norma2 } from '../../motor/numeric'
import { vectorDin } from '../../motor/valori'
import { matrice, PRAG, vector } from '../../motor/verificare'
import type { Sursa } from '../../surse'
import { dif, MAXITER } from '../comun'
import { matrice as tablou, matriceDeplasata, vector as sir } from '../factori'
import type { Fisa } from '../fisa'
import * as gen from '../generatoare'
import { vectorPeCerc } from '../plan'

const CURS: Sursa = { doc: 'slide', curs: 'V', titlu: 'Metoda puterii inverse' }
const EXEMPLE: Sursa = { doc: 'slide', curs: 'V', titlu: 'Exemple numerice MP/MPI' }

const fisa: Fisa = {
  id: 'MPI',
  capitol: 'proprii',
  grup: 'putere',
  ordine: 20,
  fel: 'iterativ',
  problema: 'valoriProprii',
  titlu: { ro: 'MPI, metoda puterii inverse', en: 'MPI, inverse power method' },
  nume: { ro: 'MPI', en: 'MPI' },
  rezumat: { ro: 'o valoare proprie și un vector al ei', en: 'an eigenvalue and its eigenvector' },
  descriere: {
    ro: 'Găsește un vector propriu al lui A, împreună cu valoarea lui proprie, pornind de la y. La fiecare iterație, câtul Rayleigh μ = yᵀAy aproximează o valoare proprie și servește ca deplasare: z se obține rezolvând sistemul (μI − A) z = y, în loc să se înmulțească y cu A ca la metoda puterii. Când μ se apropie de o valoare proprie λ, matricea μI − A este aproape singulară și z crește mult pe direcția vectorului propriu al lui λ; după normare, y se aliniază cu el, de obicei în câțiva pași. Când converge, șirul ajunge la un vector propriu; la care anume, depinde de pornire. Sistemul se rezolvă cu eliminare gaussiană cu pivotare parțială și substituție înapoi, scrise desfășurat pe copia B = μI − A. Iterația se oprește, ca la metoda puterii, când e = |1 − |zᵀy|| nu mai trece de tol.',
    en: 'Finds an eigenvector of A, together with its eigenvalue, starting from y. At every iteration, the Rayleigh quotient μ = yᵀAy approximates an eigenvalue and serves as the shift: z is obtained by solving the system (μI − A) z = y, instead of multiplying y by A as in the power method. When μ approaches an eigenvalue λ, the matrix μI − A is nearly singular and z grows a lot along the eigenvector of λ; after normalization, y lines up with it, usually in a few steps. When it converges, the sequence reaches an eigenvector; which one depends on the start. The system is solved by Gaussian elimination with partial pivoting and back substitution, written out on the copy B = μI − A. The iteration stops, as in the power method, when e = |1 − |zᵀy|| no longer exceeds tol.',
  },
  precizie: {
    ro: 'La oprirea cu e ≤ tol, până la rotunjiri, ‖Ay − λy‖₂ ≤ 4 tol / (1 − tol) · ‖A‖₂, unde λ = yᵀAy se calculează din vectorul de la oprire: reziduul este cel mult de ordinul lui tol, nu al lui √tol ca la metoda puterii. Când y este deja aproape vector propriu, μ poate fi, până la rotunjiri, chiar valoarea proprie, iar rularea se poate opri cu mesajul despre sistemul singular, deși y este bun: pentru A = [2 1; 1 2], y = (2, 1) și tol = 10⁻¹⁰ se întâmplă după 3 iterații, cu ‖Ay − λy‖₂ ≈ 2.6 · 10⁻¹³.',
    en: 'At the stop with e ≤ tol, up to rounding, ‖Ay − λy‖₂ ≤ 4 tol / (1 − tol) · ‖A‖₂, where λ = yᵀAy is computed from the vector at the stop: the residual is at most of the order of tol, not of √tol as in the power method. When y is already nearly an eigenvector, μ can be, up to rounding, the eigenvalue itself, and the run can stop with the message about the singular system, although y is good: for A = [2 1; 1 2], y = (2, 1) and tol = 10⁻¹⁰ this happens after 3 iterations, with ‖Ay − λy‖₂ ≈ 2.6 · 10⁻¹³.',
  },
  alegere: {
    ro: 'Când y este deja aproape de un vector propriu, al oricărei valori proprii: în general ajung puține iterații până la el. Deplasarea se ia din y la fiecare iterație, pe când la MPI_C se alege dinainte.',
    en: 'When y is already near an eigenvector, of any eigenvalue: in general few iterations are enough to reach it. The shift is taken from y at every iteration, while with MPI_C it is chosen in advance.',
  },
  echivalent: [
    {
      apel: 'scipy.sparse.linalg.eigs(A, k=1, sigma=mu)',
      diferenta: {
        ro: 'Deplasarea sigma se dă la apel și rămâne aceeași, deci matricea A − sigma I se factorizează o singură dată, iar vectorul întors este al valorii proprii celei mai apropiate de sigma. Lucrează cu până la 20 de vectori deodată (metoda Arnoldi), nu doar cu ultimul, și cere n ≥ 3.',
        en: 'The shift sigma is given at the call and stays the same, so the matrix A − sigma I is factorized only once, and the vector returned is the one of the eigenvalue closest to sigma. It works with up to 20 vectors at once (the Arnoldi method), not only with the last one, and needs n ≥ 3.',
      },
    },
  ],

  surse: [
    { ...CURS, ce: 'pseudocod' },
    { doc: 'carte', loc: 'secțiunea 4.3.2', ce: 'cost', pentru: { ro: 'Costul pe o matrice superior Hessenberg', en: 'The cost on an upper Hessenberg matrix' } },
  ],
  fataDeSursa: [
    {
      linii: [1, 1],
      text: {
        ro: 'Vectorul de pornire y este o intrare, ca rularea să se poată repeta; în curs se alege la întâmplare, în algoritm.',
        en: 'The starting vector y is an input, so that the run can be repeated; in the course it is chosen at random, inside the algorithm.',
      },
    },
    {
      linii: [1, 1],
      greseala: {
        loc: CURS,
        scrie: {
          ro: 'În curs scrie "Se alege aleator un vector y ∈ Cⁿ".',
          en: 'In the course it says "Se alege aleator un vector y ∈ Cⁿ" (a vector y ∈ Cⁿ is chosen at random).',
        },
        corect: {
          ro: 'Este y ∈ Rⁿ, pentru că A este reală, iar deplasarea și oprirea folosesc yᵀAy și zᵀy. Pentru vectori complecși sunt necesare yᴴAy și zᴴy, cu elementele primului vector conjugate.',
          en: 'It is y ∈ Rⁿ, because A is real and the shift and the stop use yᵀAy and zᵀy. Complex vectors need yᴴAy and zᴴy, with the entries of the first vector conjugated.',
        },
      },
    },
    {
      linii: [2, 2],
      text: { ro: 'Linie adăugată: declarația lui B, copia în care se formează matricea sistemului.', en: 'Added line: the declaration of B, the copy in which the matrix of the system is formed.' },
    },
    {
      linii: [3, 3],
      greseala: {
        loc: CURS,
        scrie: {
          ro: 'În curs scrie "Fie A ∈ Rⁿˣⁿ, tol> 1".',
          en: 'In the course it says "Fie A ∈ Rⁿˣⁿ, tol> 1" (let A ∈ Rⁿˣⁿ, tol > 1).',
        },
        corect: {
          ro: 'Condiția este tol < 1: e pornește de la 1, deci cu tol ≥ 1 bucla nu s-ar executa niciodată.',
          en: 'The condition is tol < 1: e starts from 1, so with tol ≥ 1 the loop would never run.',
        },
      },
    },
    {
      linii: [4, 4],
      text: {
        ro: 'Mesajul și oprirea sunt o singură instrucțiune; în curs sunt două. Testul i > maxiter este cel din curs și lasă să treacă maxiter + 1 iterații.',
        en: 'The message and the stop are a single instruction; in the course they are two. The test i > maxiter is the one of the course and lets maxiter + 1 iterations through.',
      },
    },
    {
      linii: [5, 6],
      text: { ro: 'În curs, μ = yᵀAy este un singur pas; aici produsul Ay se calculează întâi, în z.', en: 'In the course, μ = yᵀAy is a single step; here the product Ay is computed first, in z.' },
    },
    {
      linii: [7, 27],
      text: {
        ro: 'În curs, "se rezolvă sistemul (μIₙ − A)z = y" este un singur pas. Aici este scris desfășurat, cu pașii lui S_GPP, ca să se vadă celulă cu celulă: B = μI − A, copia z a lui y, eliminarea cu pivotare parțială pe amândouă și substituția înapoi.',
        en: 'In the course, "the system (μIₙ − A)z = y is solved" is a single step. Here it is written out, with the steps of S_GPP, so that it shows cell by cell: B = μI − A, the copy z of y, the elimination with partial pivoting on both and the back substitution.',
      },
    },
    {
      linii: [14, 14],
      text: {
        ro: 'Linie adăugată: un pivot 0, adică μ egal, până la rotunjiri, cu o valoare proprie, oprește rularea cu un mesaj, nu cu o împărțire la zero.',
        en: 'Added line: a pivot 0, that is μ equal, up to rounding, to an eigenvalue, stops the run with a message, not with a division by zero.',
      },
    },
    {
      linii: [23, 23],
      text: { ro: 'Linie adăugată, din același motiv ca linia 14: ultimul pivot, b_nn, la care bucla eliminării nu ajunge.', en: 'Added line, for the same reason as line 14: the last pivot, b_nn, which the loop of the elimination does not reach.' },
    },
    {
      text: {
        ro: 'În curs, metoda puterii inverse păstrează ipotezele metodei puterii: o valoare proprie dominantă și vectori proprii care formează o bază. Aici nu sunt cerute: pentru A = [0 1; 1 0], fără valoare dominantă, șirul pornit din (2, 1) ajunge la un vector propriu, iar pentru A = [2 1; 0 2], fără o bază de vectori proprii, ajunge și cel pornit din (1, 1). Se cere în schimb o valoare proprie reală.',
        en: 'In the course, the inverse power method keeps the hypotheses of the power method: a dominant eigenvalue and eigenvectors that form a basis. They are not required here: for A = [0 1; 1 0], with no dominant eigenvalue, the sequence started from (2, 1) reaches an eigenvector, and for A = [2 1; 0 2], with no basis of eigenvectors, so does the one started from (1, 1). A real eigenvalue is required instead.',
      },
    },
    {
      greseala: {
        loc: CURS,
        scrie: {
          ro: 'În curs scrie "Complexitate per iteratie ≈ rezolvare sistem liniar ≈ n³/3".',
          en: 'In the course it says "Complexitate per iteratie ≈ rezolvare sistem liniar ≈ n³/3" (complexity per iteration ≈ solving a linear system ≈ n³/3).',
        },
        corect: {
          ro: 'Costul este ≈ 2n³/3, cât numără cursul însuși la rezolvarea unui sistem cu S_GPP și cât ies flopii numărați pe liniile algoritmului MPI. n³/3 iese doar când o înmulțire și o adunare se numără împreună, ca o singură operație de tipul α · β + γ, altă unitate decât cea a cursului la S_GPP.',
          en: 'The cost is ≈ 2n³/3, which is what the course itself counts for solving a system with S_GPP and what the flops counted on the lines of algorithm MPI give. n³/3 comes out only when a multiplication and an addition count together, as a single operation of the type α · β + γ, another unit than the one of the course at S_GPP.',
        },
      },
    },
    {
      greseala: {
        loc: { doc: 'carte', loc: 'Tabelul 4.1' },
        scrie: {
          ro: 'În tabelul din cartea cursului, la metoda puterii inverse, pentru e la k = 2 scrie "0.2003991735561".',
          en: 'In the table of the course book, at the inverse power method, for e at k = 2 it says "0.2003991735561".',
        },
        corect: {
          ro: 'Valoarea este 0.0200399173556.',
          en: 'The value is 0.0200399173556.',
        },
      },
    },
  ],

  sursa: `y ← y / ‖y‖; i ← 0; e ← 1
fie B[n,n]
cât timp e > tol
    dacă i > maxiter atunci stop 'nu a convers în maxiter iterații'
    z ← A y
    μ ← y^T z
    pentru l = 1 : n    % B = μI − A
        pentru j = 1 : n
            b_lj ← -a_lj
        b_ll ← μ - a_ll
    z ← y    % B z = y ca în S_GPP: GPP pe B și z, apoi UTRIS
    pentru k = 1 : n-1
        l_k ← argmax_{l=k:n} |b_lk|
        dacă b_{l_k, k} = 0 atunci stop 'μI − A singulară: μ e valoare proprie'
        pentru j = k : n
            b_kj ↔ b_{l_k, j}
        z_k ↔ z_{l_k}
        pentru l = k+1 : n
            b_lk ← b_lk / b_kk
            z_l ← z_l - b_lk z_k
            pentru j = k+1 : n
                b_lj ← b_lj - b_lk b_kj
    dacă b_nn = 0 atunci stop 'μI − A singulară: μ e valoare proprie'
    pentru k = n : -1 : 1
        pentru j = k+1 : n
            z_k ← z_k - b_kj z_j
        z_k ← z_k / b_kk
    z ← z / ‖z‖
    e ← |1 - |z^T y||
    y ← z; i ← i + 1`,
  traduceri: {
    '% B z = y ca în S_GPP: GPP pe B și z, apoi UTRIS': '% B z = y as in S_GPP: GPP on B and z, then UTRIS',
    "'μI − A singulară: μ e valoare proprie'": "'μI − A is singular: μ is an eigenvalue'",
  },
  variabile: {
    y: { ro: 'aproximarea curentă a vectorului propriu, de normă 1; la sfârșit, rezultatul', en: 'the current approximation of the eigenvector, of norm 1; at the end, the result' },
    z: {
      ro: 'aproximarea următoare: soluția sistemului (μI − A) z = y, apoi același vector adus la norma 1; până la soluție ține produsul Ay, apoi copia lui y pe care lucrează eliminarea',
      en: 'the next approximation: the solution of the system (μI − A) z = y, then the same vector scaled to norm 1; before the solution it holds the product Ay, then the copy of y on which the elimination works',
    },
    μ: {
      ro: 'deplasarea: câtul Rayleigh yᵀAy al vectorului de la începutul iterației; la sfârșit, o aproximare a valorii proprii găsite, cu o iterație în urma lui y',
      en: 'the shift: the Rayleigh quotient yᵀAy of the vector at the start of the iteration; at the end, an approximation of the eigenvalue found, one iteration behind y',
    },
    B: { ro: 'matricea sistemului, μI − A; după eliminare, factorul superior triunghiular, cu multiplicatorii sub diagonală', en: 'the matrix of the system, μI − A; after the elimination, the upper triangular factor, with the multipliers below the diagonal' },
    l_k: { ro: 'linia pivotului la pasul k al eliminării', en: 'the row of the pivot at step k of the elimination' },
    e: { ro: 'cât s-a schimbat direcția la ultima iterație: 1 minus modulul cosinusului unghiului dintre z și y, deci 0 când direcția a rămas aceeași', en: 'how much the direction changed in the last iteration: 1 minus the absolute value of the cosine of the angle between z and y, so 0 when the direction stayed the same' },
    i: { ro: 'câte iterații s-au făcut', en: 'how many iterations were done' },
  },

  intrari: [
    {
      nume: 'A',
      tip: 'matrice',
      descriere: { ro: 'matricea căreia i se caută un vector propriu', en: 'the matrix whose eigenvector is sought' },
      // y si μ raman reale, deci sirul nu poate ajunge la un vector propriu complex
      ipoteze: [{ natura: 'patrata' }, { natura: 'cuValoareReala' }],
      aleator: 'asemenea',
    },
    {
      nume: 'y',
      tip: 'vector',
      descriere: { ro: 'lungime n, vectorul de pornire', en: 'length n, the starting vector' },
      ipoteze: [{ natura: 'pornireInversa' }],
      cu: 'A',
      dimensiune: ['A', 'linii'],
    },
    { nume: 'tol', tip: 'scalar', descriere: { ro: 'toleranța pentru e', en: 'tolerance for e' }, ipoteze: [{ natura: 'toleranta' }] },
    { nume: 'maxiter', tip: 'scalar', descriere: MAXITER, ipoteze: [{ natura: 'iteratii' }] },
  ],
  exemple: [
    {
      id: 'companion',
      titlu: { ro: 'matrice companion de ordinul 4', en: 'companion matrix of order 4' },
      explicatie: {
        ro: 'Valorile proprii sunt 3, −1 ± i și 1. Pornind din e₁, μ trece prin 2, 2.941176, 3.004516, 3.000017 și 3.0000000002, iar rularea se termină după 5 iterații, la vectorul propriu al lui 3; metoda puterii are nevoie de 23 pentru aceeași toleranță, 10⁻¹⁵.',
        en: 'The eigenvalues are 3, −1 ± i and 1. Starting from e₁, μ goes through 2, 2.941176, 3.004516, 3.000017 and 3.0000000002, and the run ends after 5 iterations, at the eigenvector of 3; the power method needs 23 for the same tolerance, 10⁻¹⁵.',
      },
      valori: { A: [[2, 3, 2, -6], [1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0]], y: [1, 0, 0, 0], tol: 1e-15, maxiter: 50 },
      sursa: EXEMPLE,
      final: 'gata',
    },
    {
      id: 'in-plan',
      titlu: { ro: 'doi pe doi: limita nu este a valorii dominante', en: 'two by two: the limit is not that of the dominant eigenvalue' },
      explicatie: {
        ro: 'Valorile proprii sunt (5 ± √5)/2, adică ≈ 3.618 și ≈ 1.382. Din (1, 0), μ trece prin 2, 1.5, 1.38235 și 1.381966, iar y ajunge după 4 iterații la vectorul propriu al celei mai mici, (0.851, −0.526). Din (0, 1) s-ar ajunge la cel al lui 3.618.',
        en: 'The eigenvalues are (5 ± √5)/2, that is ≈ 3.618 and ≈ 1.382. From (1, 0), μ goes through 2, 1.5, 1.38235 and 1.381966, and y reaches after 4 iterations the eigenvector of the smaller one, (0.851, −0.526). From (0, 1) it would reach the one of 3.618.',
      },
      valori: { A: [[2, 1], [1, 3]], y: [1, 0], tol: 1e-6, maxiter: 50 },
      final: 'gata',
    },
    {
      id: 'defectiva',
      titlu: { ro: 'valoare care se repetă, fără destui vectori proprii', en: 'eigenvalue that repeats, with too few eigenvectors' },
      explicatie: {
        ro: 'Valoarea proprie 2 se repetă, dar toți vectorii ei proprii sunt pe o singură direcție, (1, 0), iar convergența nu mai este pătratică: unghiul rămas este 45°, 18.4°, 9.0°, 4.5°, 2.2° și de aici se înjumătățește la fiecare iterație. Rularea se termină după 9 iterații, la 0.07° de (1, 0).',
        en: 'The eigenvalue 2 repeats, but all its eigenvectors are along a single direction, (1, 0), and the convergence is no longer quadratic: the remaining angle is 45°, 18.4°, 9.0°, 4.5°, 2.2° and from here on it halves at every iteration. The run ends after 9 iterations, at 0.07° from (1, 0).',
      },
      valori: { A: [[2, 1], [0, 2]], y: [1, 1], tol: 1e-6, maxiter: 50 },
      final: 'gata',
    },
    {
      id: 'mu-exact-la-sfarsit',
      titlu: { ro: 'μ ajunge exact valoare proprie: y este deja bun', en: 'μ becomes exactly an eigenvalue: y is already good' },
      explicatie: {
        ro: 'Valorile proprii sunt 3 și 1. După 3 iterații, y este −(1, 1)/√2 cu 12 zecimale corecte, dar e = 1.29 · 10⁻⁹ este încă peste tol. La a patra, μ se rotunjește exact la 3, ultimul pivot iese 0 și algoritmul se oprește cu mesajul despre sistemul singular. Rezultatul este bun; cu tol = 10⁻⁶ rularea s-ar fi terminat după a treia iterație.',
        en: 'The eigenvalues are 3 and 1. After 3 iterations, y is −(1, 1)/√2 to 12 decimals, but e = 1.29 · 10⁻⁹ is still above tol. At the fourth, μ rounds exactly to 3, the last pivot comes out 0 and the algorithm stops with the message about the singular system. The result is good; with tol = 10⁻⁶ the run would have ended after the third iteration.',
      },
      valori: { A: [[2, 1], [1, 2]], y: [2, 1], tol: 1e-10, maxiter: 50 },
      final: 'stop',
    },
    {
      id: 'mu-exact-la-pornire',
      titlu: { ro: 'μ nimerește o valoare proprie la pornire', en: 'μ hits an eigenvalue at the start' },
      explicatie: {
        ro: 'Valorile proprii sunt 6 și −2, cu vectorii proprii (1, 1) și (1, 2). y = (−1, 1) nu este vector propriu, dar câtul lui Rayleigh este yᵀAy/yᵀy = −4/2 = −2, chiar o valoare proprie: sistemul este singular și algoritmul se oprește la prima iterație. Se pornește de la alt y: din (1, 0) ajunge în 6 iterații la vectorul propriu al lui 6.',
        en: 'The eigenvalues are 6 and −2, with the eigenvectors (1, 1) and (1, 2). y = (−1, 1) is not an eigenvector, but its Rayleigh quotient is yᵀAy/yᵀy = −4/2 = −2, exactly an eigenvalue: the system is singular and the algorithm stops at the first iteration. One starts from another y: from (1, 0) it reaches the eigenvector of 6 in 6 iterations.',
      },
      valori: { A: [[14, -8], [16, -10]], y: [-1, 1], tol: 1e-10, maxiter: 50 },
      final: 'stop',
    },
    {
      id: 'la-mijloc',
      titlu: { ro: 'μ la mijloc între două valori proprii', en: 'μ halfway between two eigenvalues' },
      explicatie: {
        ro: 'Valorile proprii 1 și 3 sunt la aceeași distanță de μ = 2. y trece din (1, 0) în (0, −1) și înapoi, μ rămâne 2 și e rămâne 1, iar bucla se oprește la maxiter. Există deci porniri din care șirul nu converge, chiar și pentru o matrice simetrică. Din (2, 1), cu aceeași toleranță, ajunge în 3 iterații la vectorul propriu al lui 3.',
        en: 'The eigenvalues 1 and 3 are at the same distance from μ = 2. y goes from (1, 0) to (0, −1) and back, μ stays 2 and e stays 1, and the loop stops at maxiter. So there are starts from which the sequence does not converge, even for a symmetric matrix. From (2, 1), with the same tolerance, it reaches the eigenvector of 3 in 3 iterations.',
      },
      valori: { A: [[2, 1], [1, 2]], y: [1, 0], tol: 1e-6, maxiter: 20 },
      final: 'stop',
    },
    {
      id: 'fara-valori-reale',
      titlu: { ro: 'fără valori proprii reale', en: 'no real eigenvalues' },
      explicatie: {
        ro: 'Valorile proprii sunt ±i. A rotește orice vector cu 90°, deci μ = yᵀAy = 0, iar z iese perpendicular pe y: e rămâne 1 și bucla se oprește la maxiter. Calculele sunt cu numere reale, deci y nu poate ajunge la un vector propriu, care este complex.',
        en: 'The eigenvalues are ±i. A rotates every vector by 90°, so μ = yᵀAy = 0, and z comes out perpendicular to y: e stays 1 and the loop stops at maxiter. The computation is with real numbers, so y cannot reach an eigenvector, which is complex.',
      },
      valori: { A: [[0, -1], [1, 0]], y: [1, 0], tol: 1e-6, maxiter: 20 },
      final: 'stop',
    },
    {
      id: 'pornire-nula',
      titlu: { ro: 'pornire din vectorul nul', en: 'start from the zero vector' },
      explicatie: {
        ro: 'Vectorul nul nu are nicio direcție, iar norma lui este 0: algoritmul se oprește la prima linie, la împărțirea y / ‖y‖.',
        en: 'The zero vector has no direction, and its norm is 0: the algorithm stops at the first line, at the division y / ‖y‖.',
      },
      valori: { A: [[2, 1], [1, 3]], y: [0, 0], tol: 1e-6, maxiter: 50 },
      final: 'eroare',
    },
    {
      id: 'nepatrata',
      titlu: { ro: 'matrice care nu este pătrată', en: 'matrix that is not square' },
      explicatie: {
        ro: 'A este 2 × 3, deci Ay are 2 componente, iar y are 3: yᵀAy nu există și algoritmul nu poate calcula deplasarea. Un vector propriu are sens doar pentru o matrice pătrată, pentru că Av = λv cere ca Av să aibă lungimea lui v.',
        en: 'A is 2 × 3, so Ay has 2 components, while y has 3: yᵀAy does not exist and the algorithm cannot compute the shift. An eigenvector makes sense only for a square matrix, because Av = λv asks Av to have the length of v.',
      },
      valori: { A: [[2, 1, 0], [1, 2, 1]], y: [1, 1, 1], tol: 1e-6, maxiter: 50 },
      final: 'eroare',
    },
  ],
  iesiri: ['y', 'i'],

  cost: { ro: '≈ 2n³/3 flopi pe iterație pentru eliminarea pe μI − A, plus ≈ 4n² pentru produsul Ay, aplicarea multiplicatorilor pe z și substituție; pe o matrice superior Hessenberg, o eliminare care sare peste zerouri ar rezolva sistemul în ≈ 2n²', en: '≈ 2n³/3 flops per iteration for the elimination on μI − A, plus ≈ 4n² for the product Ay, applying the multipliers to z and the substitution; on an upper Hessenberg matrix, an elimination that skips the zeros would solve the system in ≈ 2n²' },
  // numarat pe pseudocod: GPP n(n−1)(4n+1)/6, Ay 2n² − n, μ 2n − 1, diagonala n, z la eliminare
  // n(n − 1), UTRIS n², normarea 3n − 1, e 2n; inainte de bucla, normarea 3n − 1
  estimare: (x) => {
    const n = x.forme.A[0]
    return x.iteratii * ((n * (n - 1) * (4 * n + 1)) / 6 + 4 * n * n + 6 * n - 2) + 3 * n - 1
  },

  forma: '\\mu_k = (y^{(k-1)})^T A\\, y^{(k-1)}, \\qquad (\\mu_k I - A)\\, z = y^{(k-1)}, \\qquad y^{(k)} = \\dfrac{z}{\\|z\\|}',
  etape: [
    { linii: [1, 1], tex: 'y \\leftarrow y / \\|y\\|', text: { ro: 'vectorul de pornire se normează', en: 'the starting vector is normalized' }, notiuni: ['norma'] },
    {
      linii: [5, 6],
      tex: '\\mu = y^T A\\, y',
      text: { ro: 'câtul Rayleigh: aproximarea valorii proprii pe care o dă y', en: 'the Rayleigh quotient: the eigenvalue approximation that y gives' },
      notiuni: ['cat_rayleigh', 'matvec'],
    },
    { linii: [7, 10], tex: 'B = \\mu I - A', text: { ro: 'matricea sistemului, într-o copie: A rămâne neschimbată', en: 'the matrix of the system, in a copy: A stays unchanged' }, notiuni: ['identitate', 'deplasare'] },
    {
      linii: [11, 27],
      tex: '(\\mu I - A)\\, z = y',
      text: {
        ro: 'sistemul se rezolvă ca în S_GPP, pe B și pe z; întâi eliminare cu pivotare parțială, apoi substituție înapoi; un pivot 0 înseamnă că μI − A este singulară, deci că μ este, până la rotunjiri, o valoare proprie',
        en: 'the system is solved as in S_GPP, on B and on z; first elimination with partial pivoting, then back substitution; a pivot 0 means that μI − A is singular, so that μ is, up to rounding, an eigenvalue',
      },
      notiuni: ['pivot', 'substitutie'],
    },
    {
      linii: [28, 30],
      tex: 'z \\leftarrow \\dfrac{z}{\\|z\\|}, \\qquad e = \\bigl|1 - |z^T y|\\bigr|, \\qquad y \\leftarrow z',
      text: {
        ro: 'z se normează, apoi ia locul lui y; între timp, e arată cât s-a mai schimbat direcția de la y la z',
        en: 'z is normalized, then takes the place of y; in between, e shows how much the direction still changed from y to z',
      },
      notiuni: ['produs_scalar', 'criteriu_oprire'],
    },
  ],
  notiuni: ['valoare_proprie', 'metoda_puterii_inverse', 'convergenta_patratica', 'eliminare'],

  legaturi: [
    {
      cu: 'MP',
      fel: 'metoda',
      schimbare: {
        ro: 'În loc să înmulțească y cu A, fiecare iterație rezolvă sistemul (μI − A) z = y, cu deplasarea μ = yᵀAy luată din nou din vectorul curent.',
        en: 'Instead of multiplying y by A, every iteration solves the system (μI − A) z = y, with the shift μ = yᵀAy taken again from the current vector.',
      },
      castig: {
        ro: 'Pe matricea companion din exemplul de pornire ajung 5 iterații în loc de 23, dar o iterație costă ≈ 2n³/3 flopi, nu ≈ 2n². Valoarea proprie vine odată cu vectorul. Aproape de un vector propriu, convergența este pătratică: eroarea este cel mult proporțională cu pătratul celei dinainte. Excepția este o valoare proprie care se repetă și are mai puțini vectori proprii liniar independenți decât numărul de repetări: acolo convergența este, în general, doar liniară. Vectorul propriu la care se ajunge depinde de pornire.',
        en: 'On the companion matrix of the starting example 5 iterations are enough instead of 23, but an iteration costs ≈ 2n³/3 flops, not ≈ 2n². The eigenvalue comes along with the vector. Near an eigenvector the convergence is quadratic: the error is at most proportional to the square of the one before. The exception is an eigenvalue that repeats and has fewer linearly independent eigenvectors than the number of times it repeats: there the convergence is, in general, only linear. Which eigenvector is reached depends on the start.',
      },
    },
  ],

  vederi: [matriceDeplasata('A', 'μ', 'z', 'y')],
  // cursul scrie doar trecerea de la o iteratie la alta; produsul tuturor inverselor este aceeasi trecere, desfasurata
  invariant: {
    tex: ({ completi: k }) => {
      const inversa = (j: number): string => `(\\mu_{${j}} I - A)^{-1}`
      const sir = k === 1 ? inversa(1) : k === 2 ? `${inversa(2)} ${inversa(1)}` : `${inversa(k)} \\cdots ${inversa(1)}`
      return k === 0 ? 'y^{(0)} = y / \\|y\\|' : `y^{(${k})} = \\rho_{${k}}\\, ${sir}\\, y^{(0)}, \\quad \\rho_{${k}} > 0, \\quad \\|y^{(${k})}\\| = 1`
    },
    text: ({ completi: k }) =>
      k === 0
        ? { ro: 'y este vectorul de pornire, adus la norma 1.', en: 'y is the starting vector, scaled to norm 1.' }
        : k === 1
          ? {
              ro: 'În calcul exact, după prima iterație, y are norma 1 și direcția vectorului de pornire înmulțit cu inversa lui μ_1 I − A, unde μ_1 este câtul Rayleigh al pornirii. Inversa nu se calculează: în locul ei se rezolvă sistemul. Cu rotunjiri, abaterea se măsoară în fiecare sistem în parte.',
              en: 'In exact arithmetic, after the first iteration, y has norm 1 and the direction of the starting vector multiplied by the inverse of μ_1 I − A, where μ_1 is the Rayleigh quotient of the start. The inverse is not computed: the system is solved instead. With rounding, the deviation is measured in each system separately.',
            }
          : {
              ro: `În calcul exact, după iterația ${k}, y are norma 1 și direcția vectorului de pornire înmulțit pe rând cu inversele matricelor μ_j I − A, j = 1 : ${k}, unde μ_j este câtul Rayleigh al vectorului de la începutul iterației j. Inversele nu se calculează: în locul fiecăreia se rezolvă un sistem. Cu rotunjiri, abaterea se măsoară în fiecare sistem în parte.`,
              en: `In exact arithmetic, after iteration ${k}, y has norm 1 and the direction of the starting vector multiplied in turn by the inverses of the matrices μ_j I − A, j = 1 : ${k}, where μ_j is the Rayleigh quotient of the vector at the start of iteration j. The inverses are not computed: a system is solved in place of each. With rounding, the deviation is measured in each system separately.`,
            },
    seMentine: {
      text: {
        ro: 'După iterația k, y are direcția pornirii înmulțite cu primele k inverse. Trecerea următoare ia deplasarea din acest y, iar sistemul rezolvat dă z egal cu încă o inversă înmulțită cu y; împărțirea la ‖z‖ îi aduce norma la 1 fără să îi schimbe direcția.',
        en: 'After iteration k, y has the direction of the start multiplied by the first k inverses. The next pass takes the shift from this y, and the system solved gives z equal to one more inverse times y; the division by ‖z‖ brings its norm to 1 without changing its direction.',
      },
      formula: '(\\mu_{k+1} I - A)\\, z = y^{(k)} \\;\\Longrightarrow\\; z = (\\mu_{k+1} I - A)^{-1} y^{(k)}, \\qquad \\mu_{k+1} = (y^{(k)})^T A\\, y^{(k)}',
    },
    // Fiecare iteratie se verifica inapoi: (μ_jI − A) y⁽ʲ⁾ trebuie sa aiba directia si sensul lui y⁽ʲ⁻¹⁾. Refacuta
    // inainte, cu inversele, verificarea ar pierde cifre tocmai cand μI − A este aproape singulara.
    abatere: (m) => {
      const A = tablou(m.intrari, 'A')
      // y de la intrare, apoi normat, apoi dupa fiecare iteratie
      const drum = m.drum('y').slice(1, m.completi + 2)
      let ab = Math.abs(norma2(sir(m.stare, 'y').d) - 1)
      for (let j = 1; j < drum.length; j++) {
        const [p, y] = [vectorDin(drum[j - 1]), drum[j]]
        const mu = matvec(A, p).d.reduce((s, x, i) => s + x * p.d[i], 0)
        const w = matvec(A, vectorDin(y)).d.map((x, i) => mu * y[i] - x)
        const rho = Math.abs(w.reduce((s, x, i) => s + x * p.d[i], 0))
        ab = Math.max(ab, norma2(w.map((x, i) => x - rho * p.d[i])) / (norma2(A.d) || 1))
      }
      return ab
    },
  },
  scene: [
    {
      titlu: { ro: 'y pe cercul unitate', en: 'y on the unit circle' },
      text: {
        ro: 'După prima linie, y are norma 1, deci vârful lui stă pe cercul de rază 1. Liniile sunt direcțiile vectorilor proprii; când A are o valoare proprie dominantă, linia plină este a ei. Dacă iterația converge, y se apropie de o linie; când sunt două, pornirea hotărăște de care. Dacă nu se vede nicio linie, orice vector este vector propriu.',
        en: 'After the first line, y has norm 1, so its tip sits on the circle of radius 1. The lines are the directions of the eigenvectors; when A has a dominant eigenvalue, the solid line is the one of that eigenvalue. If the iteration converges, y approaches a line; when there are two, the start decides which. If no line is shown, every vector is an eigenvector.',
      },
      legenda: {
        rezultat: { ro: 'direcțiile vectorilor proprii', en: 'the directions of the eigenvectors' },
        curent: { ro: 'y la pasul curent este', en: 'y at the current step is' },
        vechi: { ro: 'y la pașii dinainte', en: 'y at the earlier steps' },
      },
      forme: vectorPeCerc('A', 'y', 'propriiReale'),
    },
    {
      titlu: { ro: 'y pe cercul unitate, cu valori proprii complexe', en: 'y on the unit circle, with complex eigenvalues' },
      text: {
        ro: 'După prima linie, y are norma 1, deci vârful lui stă pe cercul de rază 1. A nu are valori proprii reale, deci nu există vectori proprii reali spre care y să se întoarcă, iar iterația nu converge.',
        en: 'After the first line, y has norm 1, so its tip sits on the circle of radius 1. A has no real eigenvalues, so there are no real eigenvectors for y to turn towards, and the iteration does not converge.',
      },
      legenda: {
        curent: { ro: 'y la pasul curent este', en: 'y at the current step is' },
        vechi: { ro: 'y la pașii dinainte', en: 'y at the earlier steps' },
      },
      forme: vectorPeCerc('A', 'y', 'propriiComplexe'),
    },
  ],
  urmarite: [
    {
      nume: 'y^T A y',
      text: {
        ro: 'câtul Rayleigh al vectorului curent: aproximarea unei valori proprii, deplasarea iterației următoare',
        en: 'the Rayleigh quotient of the current vector: the approximation of an eigenvalue, the shift of the next iteration',
      },
      sursa: EXEMPLE,
      // inainte de prima normare y nu are norma 1, iar vectorul nul nu are cat Rayleigh
      valoare: (m) => {
        const A = tablou(m.intrari, 'A')
        const y = sir(m.stare, 'y')
        const yy = y.d.reduce((s, x) => s + x * x, 0)
        if (yy === 0 || A.m !== A.n) return null
        const Ay = matvec(A, y)
        return y.d.reduce((s, x, i) => s + x * Ay.d[i], 0) / yy
      },
    },
  ],
  // doar asezarea: z este pe rand copia lui y, membrul drept transformat de eliminare si
  // solutia, iar y ramane cel initial, deci nicio ecuatie l nu se poate scrie cu numerele curente
  ecuatie: { A: 'B', x: 'z', b: 'y', tex: '(\\mu I - A)\\, z = y' },

  numpy: [
    'mu = {y} @ A @ {y}',
    'print("mu = y^T A y =", mu)',
    'val = np.linalg.eigvals(A)',
    'print("np.linalg.eigvals(A) =", val)',
    '# fata de valoarea proprie cea mai apropiata de mu',
    dif('mu', 'val[np.argmin(np.abs(val - mu))]'),
  ],
  verifica: (d) => {
    const A = matrice(d, 'A', 'intrari')
    const y = vector(d, 'y', 'stare')
    const Ay = matvec(A, y)
    const mu = y.d.reduce((s, v, k) => s + v * Ay.d[k], 0)
    const tol = typeof d.intrari.tol === 'number' ? d.intrari.tol : PRAG
    return [
      { text: { ro: 'μ = yᵀAy, câtul Rayleigh al lui y la oprire', en: 'μ = yᵀAy, the Rayleigh quotient of y at the stop' }, fel: 'valoare', valoare: mu, precis: true },
      { text: { ro: 'e = |1 - |zᵀy|| la oprire, față de tol', en: 'e = |1 - |zᵀy|| at the stop, against tol' }, fel: 'reziduu', valoare: d.scalari.e ?? Number.NaN, prag: tol },
      {
        text: { ro: '‖Ay - μy‖₂ / ‖A‖_F, cât de bine e y vector propriu, față de 4 tol / (1 - tol), dar cel puțin 10⁻⁹', en: '‖Ay - μy‖₂ / ‖A‖_F, how well y is an eigenvector, against 4 tol / (1 - tol), but at least 10⁻⁹' },
        fel: 'reziduu',
        valoare: norma2(diferenta(Ay, vectorDin(y.d.map((v) => mu * v)))) / (norma2(A.d) || 1),
        // (μ_k I - A) y este iteratul dinainte impartit la ‖z‖. Partea lui de-a lungul lui y este
        // μ_k - μ, cel mult 2 ‖A‖ sin θ pentru doi vectori unitate la unghiul θ; partea perpendiculara
        // este reziduul, tg θ ori ea. Cu e = 1 - cos θ ≤ tol, sin θ tg θ ≤ 2 tol / (1 - tol).
        prag: Math.max(PRAG, (4 * tol) / (1 - tol)),
      },
    ]
  },
  teste: {
    // un μ care ajunge exact pe o valoare proprie face sistemul singular; algoritmul o spune si se opreste
    stopAdmis: true,
    // la fiecare iteratie se rezolva un sistem n x n
    cost: { intrari: (n, r) => ({ A: gen.cuSpectru([5, 2, ...Array.from({ length: n }, (_, k) => 1 / (k + 1))].slice(0, n), r), y: gen.vector(n, r), tol: 1e-10, maxiter: 500 }), ordin: 3, exact: true },
    // semnul din afara diagonalei uitat: rularea se termina cu 'gata', la un vector propriu al altei matrice
    stricat: ['← -a_lj', '← a_lj'],
  },
}

export default fisa
