import { SPD_NEDOMINANTA } from '../../contraexemple'
import { iterativ } from '../../motor/verificare'
import type { Sursa } from '../../surse'
import { fataDeSolve, MAXITER } from '../comun'
import type { Fisa } from '../fisa'
import * as gen from '../generatoare'
import { COMUNE, desen, FATA_DE_S_GPP, iteratie, MESAJ_ITERATII, NUMAI_ATUNCI, OPRIRE_CURS, PORNIRE, REPETARE, REZIDUU_ADAUGAT, REZIDUU_PORNIRE, TEST_OPRIRE, TOLERANTA } from './_iterative'

const METODA: Sursa = { doc: 'slide', curs: 'III', titlu: 'Metoda Gauss-Seidel' }
const EXEMPLU: Sursa = { doc: 'slide', curs: 'III', titlu: 'Metoda Gauss-Seidel - exemplu' }
const LABIRINT: Sursa = { doc: 'slide', curs: 'III', titlu: 'Aplicatie -soarecele si labirintul' }

const fisa: Fisa = {
  id: 'GS',
  capitol: 'sisteme',
  grup: 'iterative',
  ordine: 20,
  fel: 'iterativ',
  problema: 'sistem',
  titlu: { ro: 'GS, metoda Gauss-Seidel', en: 'GS, the Gauss-Seidel method' },
  nume: { ro: 'Gauss-Seidel', en: 'Gauss-Seidel' },
  rezumat: { ro: 'x din Ax = b, cu x_i nou folosit imediat', en: 'x from Ax = b, each new x_i used at once' },
  descriere: {
    ro: `Rezolvă Ax = b prin aproximări succesive, ca metoda Jacobi, dar fiecare componentă nouă se folosește imediat: la ecuația i, necunoscutele x_1, ..., x_(i-1) au deja valorile din trecerea curentă. De aceea x se actualizează pe loc, fără un al doilea vector. O iterație este o trecere prin toate ecuațiile. ${REPETARE.ro}`,
    en: `Solves Ax = b by successive approximations, like the Jacobi method, but every new component is used at once: in equation i, the unknowns x_1, ..., x_(i-1) already hold the values of the current sweep. This is why x is updated in place, without a second vector. One iteration is a sweep through all equations. ${REPETARE.en}`,
  },
  alegere: {
    ro: 'Când A este mare, cu multe zerouri, simetrică și pozitiv definită: în calcul exact, Gauss-Seidel converge din orice pornire, pe când Jacobi poate să diveargă.',
    en: 'When A is large, with many zeros, symmetric and positive definite: in exact arithmetic, Gauss-Seidel converges from any start, while Jacobi can diverge.',
  },

  surse: [
    { ...METODA, ce: 'teorie', pentru: { ro: 'Formula iterației și convergența', en: 'The iteration formula and the convergence' } },
    { ...EXEMPLU, ce: 'teorie', pentru: { ro: 'Testul de oprire', en: 'The stopping test' } },
  ],
  fataDeSursa: [
    {
      linii: [1, 3],
      text: { ro: `Linii adăugate: reziduul de pornire și bucla. ${OPRIRE_CURS.ro}`, en: `Added lines: the starting residual and the loop. ${OPRIRE_CURS.en}` },
    },
    {
      linii: [4, 5],
      text: {
        ro: 'Un singur vector, x, scris pe loc: când se calculează x_i, componentele dinaintea lui sunt deja cele noi, iar cele de după el sunt încă cele vechi. În curs, ele sunt scrise ca doi vectori, x⁽ᵏ⁺¹⁾ și x⁽ᵏ⁾.',
        en: 'A single vector, x, written in place: when x_i is computed, the components before it are already the new ones, and those after it are still the old ones. In the course, they are written as two vectors, x⁽ᵏ⁺¹⁾ and x⁽ᵏ⁾.',
      },
    },
    { linii: [6, 6], text: REZIDUU_ADAUGAT },
    {
      text: {
        ro: 'În curs, la descompunerea A = L − U se spune despre U doar că este strict superior triunghiulară. Rezultă U = L − A: elementele de deasupra diagonalei lui A, cu semnul schimbat, ca în L⁻¹U din exemplu.',
        en: 'In the course, for the splitting A = L − U, all that is said of U is that it is strictly upper triangular. It follows that U = L − A: the entries of A above the diagonal, with the opposite sign, as in L⁻¹U of the example.',
      },
    },
    {
      greseala: {
        loc: EXEMPLU,
        scrie: {
          ro: 'În curs, valorile exemplului sunt trunchiate la două zecimale, nu rotunjite: "L⁻¹U = [0 −0.18; 0 −0.11]", "L⁻¹b = [0.68; −0.74]" și, la a doua aproximare, "x² = [0.84; −0.64]".',
          en: 'In the course, the values of the example are truncated to two decimals, not rounded: "L⁻¹U = [0 −0.18; 0 −0.11]", "L⁻¹b = [0.68; −0.74]" and, for the second approximation, "x² = [0.84; −0.64]".',
        },
        corect: {
          ro: 'Rotunjite, −0.18, −0.11, 0.68 și 0.84 sunt −0.19, −0.12, 0.69 și 0.85.',
          en: 'Rounded, −0.18, −0.11, 0.68 and 0.84 are −0.19, −0.12, 0.69 and 0.85.',
        },
      },
    },
    {
      greseala: {
        loc: LABIRINT,
        scrie: {
          ro: 'În curs scrie, la sistemul de ordinul 10 al labirintului, "datorita raritatii A, G-S este mai avantajoasa decat GPP".',
          en: 'The course writes, for the system of order 10 of the maze, "datorita raritatii A, G-S este mai avantajoasa decat GPP" (owing to the sparsity of A, G-S is more advantageous than GPP).',
        },
        corect: {
          ro: 'La numărul de operații, pe sistemul acesta nu este așa: și dacă ar sări peste zerouri, cele 18 treceri ar costa 18 · 82 = 1476 de flopi, fără testul de oprire, iar S_GPP rezolvă sistemul cu 805, trecând și prin zerouri.',
          en: 'In the number of operations, on this system it is not so: even skipping the zeros, the 18 sweeps would cost 18 · 82 = 1476 flops, without the stopping test, while S_GPP solves the system with 805, going through the zeros too.',
        },
      },
    },
    {
      greseala: {
        loc: LABIRINT,
        scrie: {
          ro: 'În curs, linia 2 a matricei labirintului este "−1 5 −1 −1 −1 −1 0 0 0 0".',
          en: 'In the course, row 2 of the matrix of the maze is "−1 5 −1 −1 −1 −1 0 0 0 0".',
        },
        corect: {
          ro: 'Elementul de pe coloana 6 este 0, ca în exemplul cu labirintul al algoritmului GS. Din intersecția 2 niciun drum nu duce direct la 6, iar soluția dată este a matricei cu 0 acolo.',
          en: 'The entry in column 6 is 0, as in the maze example of algorithm GS. No path leads from intersection 2 straight to 6, and the solution given is that of the matrix with 0 there.',
        },
      },
    },
    {
      greseala: {
        loc: LABIRINT,
        scrie: {
          ro: 'În curs, a noua componentă a soluției labirintului este notată p_4: "p_8 = 0.52, p_4 = 0.52, p_10 = 0.45".',
          en: 'In the course, the ninth component of the solution of the maze is labelled p_4: "p_8 = 0.52, p_4 = 0.52, p_10 = 0.45".',
        },
        corect: {
          ro: 'A noua componentă este p_9 = 0.52.',
          en: 'The ninth component is p_9 = 0.52.',
        },
      },
    },
    {
      greseala: {
        loc: LABIRINT,
        scrie: {
          ro: 'În curs, soluția labirintului este trunchiată la două zecimale: "p_4 = 0.29" și "p_6 = 0.29".',
          en: 'In the course, the solution of the maze is truncated to two decimals: "p_4 = 0.29" and "p_6 = 0.29".',
        },
        corect: {
          ro: 'Amândouă sunt ≈ 0.298, deci rotunjite sunt 0.30.',
          en: 'Both are ≈ 0.298, so rounded they are 0.30.',
        },
      },
    },
    {
      text: {
        ro: 'La exemplul cu labirintul, tol = 2 · 10⁻⁴ este ales aici, ca să iasă cele 18 treceri din curs: reziduul relativ este ≈ 2.6 · 10⁻⁴ după 17 treceri și ≈ 1.6 · 10⁻⁴ după 18.',
        en: 'In the example of the maze, tol = 2 · 10⁻⁴ is chosen here, so that the 18 sweeps of the course come out: the relative residual is ≈ 2.6 · 10⁻⁴ after 17 sweeps and ≈ 1.6 · 10⁻⁴ after 18.',
      },
    },
  ],

  sursa: `r ← A x - b; e ← ‖r‖ / ‖b‖; k ← 0
cât timp e > tol
    dacă k ≥ maxiter atunci stop 'nu a convers în maxiter iterații'
    pentru i = 1 : n
        x_i ← (b_i - Σ_{j=1}^{i-1} a_ij x_j - Σ_{j=i+1}^{n} a_ij x_j) / a_ii
    r ← A x - b; e ← ‖r‖ / ‖b‖; k ← k + 1`,
  traduceri: MESAJ_ITERATII,
  variabile: COMUNE,

  intrari: [
    {
      nume: 'A',
      tip: 'matrice',
      descriere: { ro: 'n × n', en: 'n × n' },
      ipoteze: [
        { natura: 'diagonalaNenula', sursa: METODA },
        { natura: 'dominanta', suficienta: true, sursa: METODA },
        { natura: 'spd', suficienta: true, sursa: METODA },
        {
          text: {
            ro: `cu raza spectrală ρ(L⁻¹U) sub 1, unde L este triunghiul inferior al lui A, cu tot cu diagonală, iar U = L − A; ${NUMAI_ATUNCI.ro}`,
            en: `with the spectral radius ρ(L⁻¹U) below 1, where L is the lower triangle of A, including the diagonal, and U = L − A; ${NUMAI_ATUNCI.en}`,
          },
          suficienta: true,
          sursa: METODA,
        },
      ],
      aleator: 'dominanta',
    },
    { nume: 'b', tip: 'vector', descriere: { ro: 'lungime n', en: 'length n' }, ipoteze: [{ natura: 'nenul' }], dimensiune: ['A', 'linii'] },
    { nume: 'x', tip: 'vector', descriere: PORNIRE, dimensiune: ['A', 'coloane'] },
    { nume: 'tol', tip: 'scalar', descriere: TOLERANTA, ipoteze: [{ natura: 'toleranta' }] },
    { nume: 'maxiter', tip: 'scalar', descriere: MAXITER, ipoteze: [{ natura: 'iteratii' }] },
  ],
  exemple: [
    {
      id: 'dominanta',
      titlu: { ro: 'strict diagonal dominantă: converge', en: 'strictly diagonally dominant: converges' },
      explicatie: {
        ro: 'A = [16 3; 7 −11] este strict diagonal dominantă, deci metoda converge din orice pornire. Cu b = (11, 13) și x pornit din (1, 1), x trece prin (0.5, −0.8636) și (0.8494, −0.6413), iar după 7 treceri este, la patru zecimale, soluția (0.8122, −0.6650). L⁻¹U = [0 −0.1875; 0 −0.1193] are raza spectrală ≈ 0.119, deci de la a doua trecere reziduul scade de ≈ 8.4 ori la fiecare trecere.',
        en: 'A = [16 3; 7 −11] is strictly diagonally dominant, so the method converges from any start. With b = (11, 13) and x started at (1, 1), x goes through (0.5, −0.8636) and (0.8494, −0.6413), and after 7 sweeps it is, to four decimals, the solution (0.8122, −0.6650). L⁻¹U = [0 −0.1875; 0 −0.1193] has the spectral radius ≈ 0.119, so from the second sweep on the residual shrinks ≈ 8.4 times at every sweep.',
      },
      valori: { A: [[16, 3], [7, -11]], b: [11, 13], x: [1, 1], tol: 1e-6, maxiter: 100 },
      sursa: EXEMPLU,
      final: 'gata',
    },
    {
      id: 'raza-peste-1',
      titlu: { ro: 'ρ(L⁻¹U) > 1: diverge', en: 'ρ(L⁻¹U) > 1: diverges' },
      explicatie: {
        ro: 'A nu este nici strict diagonal dominantă, nici pozitiv definită, iar L⁻¹U = [0 −2; 0 6] are raza spectrală 6, peste 1. De la a doua trecere, distanța până la soluția (1, 1) se înmulțește cu 6 la fiecare trecere, iar bucla se oprește la maxiter.',
        en: 'A is neither strictly diagonally dominant nor positive definite, and L⁻¹U = [0 −2; 0 6] has the spectral radius 6, above 1. From the second sweep on, the distance to the solution (1, 1) is multiplied by 6 at every sweep, and the loop stops at maxiter.',
      },
      valori: { A: [[1, 2], [3, 1]], b: [3, 4], x: [0, 0], tol: 1e-6, maxiter: 30 },
      final: 'stop',
    },
    {
      id: 'pozitiv-definita',
      titlu: { ro: 'pozitiv definită, nu dominantă: converge', en: 'positive definite, not dominant: converges' },
      explicatie: {
        ro: 'A este simetrică și pozitiv definită, o condiție care ajunge, deși nu este strict diagonal dominantă. Metoda converge, dar încet: ρ(L⁻¹U) ≈ 0.854, iar reziduul relativ ajunge sub 10⁻⁶ după 70 de treceri. Jacobi pe aceeași matrice diverge.',
        en: 'A is symmetric and positive definite, a condition that is enough, although it is not strictly diagonally dominant. The method converges, but slowly: ρ(L⁻¹U) ≈ 0.854, and the relative residual gets below 10⁻⁶ after 70 sweeps. Jacobi on the same matrix diverges.',
      },
      valori: { A: SPD_NEDOMINANTA, b: [1, 1, 1], x: [0, 0, 0], tol: 1e-6, maxiter: 500 },
      final: 'gata',
    },
    {
      id: 'labirint',
      titlu: { ro: 'șoarecele și labirintul: ordinul 10, cu 54 de zerouri', en: 'the mouse and the maze: order 10, with 54 zeros' },
      explicatie: {
        ro: 'Un șoarece pornește din intersecția i a unui labirint și alege de fiecare dată unul dintre drumuri, toate cu aceeași probabilitate; x_i este probabilitatea să ajungă la hrană. Ecuația i spune că x_i este media valorilor de la capătul drumurilor din intersecția i: 1 la hrană, 0 la o ieșire fără hrană, x_j la intersecția j. A nu este strict diagonal dominantă (pe linia 5, 6 este egal cu suma celorlalte module), dar este simetrică și pozitiv definită, deci metoda converge. Toleranța 2 · 10⁻⁴ este aleasă ca să iasă 18 treceri. Din x = 0, după ele fiecare componentă are o eroare sub 1.2 · 10⁻⁴: șansa este ≈ 0.09 din intersecția 1 și ≈ 0.52 din 8 și din 9. La un ordin atât de mic, S_GPP este mai ieftină: 805 flopi, față de 7961 aici.',
        en: 'A mouse starts from intersection i of a maze and chooses one of the paths each time, all with the same probability; x_i is the probability that it reaches the food. Equation i says that x_i is the mean of the values at the ends of the paths from intersection i: 1 at the food, 0 at an exit without food, x_j at intersection j. A is not strictly diagonally dominant (in row 5, 6 equals the sum of the other absolute values), but it is symmetric and positive definite, so the method converges. The tolerance 2 · 10⁻⁴ is chosen so that 18 sweeps come out. From x = 0, after them every component has an error below 1.2 · 10⁻⁴: the chance is ≈ 0.09 from intersection 1 and ≈ 0.52 from 8 and from 9. At such a small order S_GPP is cheaper: 805 flops, against 7961 here.',
      },
      valori: {
        A: [
          [4, -1, -1, 0, 0, 0, 0, 0, 0, 0],
          [-1, 5, -1, -1, -1, 0, 0, 0, 0, 0],
          [-1, -1, 5, 0, -1, -1, 0, 0, 0, 0],
          [0, -1, 0, 5, -1, 0, -1, -1, 0, 0],
          [0, -1, -1, -1, 6, -1, 0, -1, -1, 0],
          [0, 0, -1, 0, -1, 5, 0, 0, -1, -1],
          [0, 0, 0, -1, 0, 0, 4, -1, 0, 0],
          [0, 0, 0, -1, -1, 0, -1, 5, -1, 0],
          [0, 0, 0, 0, -1, -1, 0, -1, 5, -1],
          [0, 0, 0, 0, 0, -1, 0, 0, -1, 4],
        ],
        b: [0, 0, 0, 0, 0, 0, 1, 1, 1, 1],
        x: Array<number>(10).fill(0),
        tol: 2e-4,
        maxiter: 100,
      },
      sursa: LABIRINT,
      final: 'gata',
    },
    {
      id: 'zero-pe-diagonala',
      titlu: { ro: 'un zero pe diagonală', en: 'a zero on the diagonal' },
      explicatie: {
        ro: 'Ecuația 2 nu îl conține pe x_2, deci nu se poate rezolva pentru el: algoritmul se oprește la împărțirea la a_22 = 0. A este totuși nesingulară, cu soluția (1, 1). Cu cele două ecuații schimbate între ele, diagonala devine (1, 1), iar metoda ajunge la soluție într-o singură trecere. Fără această schimbare L nu are inversă, deci matricea de iterație L⁻¹U nu există.',
        en: 'Equation 2 does not contain x_2, so it cannot be solved for it: the algorithm stops at the division by a_22 = 0. A is nonsingular nonetheless, with the solution (1, 1). With the two equations swapped, the diagonal becomes (1, 1) and the method reaches the solution in a single sweep. Without this swap L has no inverse, so the iteration matrix L⁻¹U does not exist.',
      },
      valori: { A: [[2, 1], [1, 0]], b: [3, 1], x: [0, 0], tol: 1e-6, maxiter: 30 },
      final: 'eroare',
    },
    {
      id: 'b-nul',
      titlu: { ro: 'termen liber nul', en: 'zero right-hand side' },
      explicatie: {
        ro: 'Testul de oprire împarte la ‖b‖ = 0, deci algoritmul se oprește înaintea primei treceri. Când b = 0 și A este nesingulară, singura soluție este x = 0 și nu este nimic de calculat.',
        en: 'The stopping test divides by ‖b‖ = 0, so the algorithm stops before the first sweep. When b = 0 and A is nonsingular, the only solution is x = 0 and there is nothing to compute.',
      },
      valori: { A: [[16, 3], [7, -11]], b: [0, 0], x: [1, 1], tol: 1e-6, maxiter: 100 },
      final: 'eroare',
    },
  ],
  iesiri: ['x', 'k'],

  cost: { ro: '≈ 2n² flopi pe iterație, plus ≈ 2n² pentru reziduu', en: '≈ 2n² flops per iteration, plus ≈ 2n² for the residual' },
  // reziduul se calculeaza o data la pornire si o data dupa fiecare iteratie
  estimare: (x) => (4 * x.iteratii + 2) * x.forme.A[0] ** 2,

  forma: 'L\\, x^{(k+1)} = U x^{(k)} + b, \\qquad A = L - U',
  etape: [
    { linii: [1, 1], tex: 'r = A x - b, \\qquad e = \\|r\\| / \\|b\\|', text: REZIDUU_PORNIRE, notiuni: ['norma'] },
    {
      linii: [4, 5],
      tex: 'x_i^{(k+1)} = \\Bigl(b_i - \\sum_{j=1}^{i-1} a_{ij}\\, x_j^{(k+1)} - \\sum_{j=i+1}^{n} a_{ij}\\, x_j^{(k)}\\Bigr) / a_{ii}',
      text: {
        ro: 'ecuația i rezolvată pentru x_i; în forma matriceală, L este triunghiul inferior al lui A cu tot cu diagonală, iar U are elementele de deasupra diagonalei, cu semnul schimbat',
        en: 'equation i solved for x_i; in the matrix form, L is the lower triangle of A including the diagonal and U has the entries above the diagonal, with the opposite sign',
      },
      notiuni: ['gauss_seidel'],
    },
    { linii: [6, 6], tex: 'r = A x - b, \\qquad e = \\|r\\| / \\|b\\|', text: TEST_OPRIRE, notiuni: ['criteriu_oprire', 'conditionare'] },
  ],
  notiuni: ['metode_iterative', 'diagonal_dominanta', 'pozitiv_definita', 'eroare_iteratie'],

  legaturi: [
    {
      cu: 'JACOBI',
      fel: 'metoda',
      schimbare: {
        ro: 'O componentă nouă se folosește chiar în trecerea în care a fost calculată, nu abia în următoarea.',
        en: 'A new component is used in the very sweep in which it was computed, not only in the next one.',
      },
      castig: {
        ro: 'O trecere costă la fel și nu mai este nevoie de un al doilea vector, dar de la trei necunoscute în sus sunt și matrice pe care Jacobi converge și Gauss-Seidel nu. Gauss-Seidel converge sigur și când A este simetrică și pozitiv definită, unde Jacobi poate să diveargă. La două necunoscute ρ(L⁻¹U) = ρ(D⁻¹N)², deci, când metodele converg, Gauss-Seidel ajunge la aceeași toleranță cu aproximativ jumătate din treceri.',
        en: 'A sweep costs the same and a second vector is no longer needed, but from three unknowns up there are also matrices on which Jacobi converges and Gauss-Seidel does not. Gauss-Seidel is also certain to converge when A is symmetric and positive definite, where Jacobi can diverge. With two unknowns ρ(L⁻¹U) = ρ(D⁻¹N)², so, when the methods converge, Gauss-Seidel reaches the same tolerance in about half the sweeps.',
      },
    },
    FATA_DE_S_GPP,
  ],

  vederi: iteratie('gs'),
  scene: desen({
    ro: 'Fiecare ecuație a_i1 x₁ + a_i2 x₂ = b_i este o dreaptă; când sistemul are o singură soluție, ea este punctul în care se taie cele două. La Gauss-Seidel, x₁ se schimbă înaintea lui x₂, deci drumul merge orizontal, apoi vertical: fiecare mișcare duce x pe dreapta unei ecuații.',
    en: 'Each equation a_i1 x₁ + a_i2 x₂ = b_i is a line; when the system has a single solution, it is the point where the two lines meet. In Gauss-Seidel, x₁ changes before x₂, so the path goes horizontally, then vertically: each move takes x onto the line of one equation.',
  }),
  ecuatie: { A: 'A', x: 'x', b: 'b', linie: 'i' },

  numpy: fataDeSolve('A', '{x}'),
  verifica: (d) => iterativ(d),
  teste: {
    cost: { intrari: (n, r) => ({ A: gen.dominanta(n, r), b: gen.vector(n, r), x: Array<number>(n).fill(0), tol: 1e-8, maxiter: 500 }), ordin: 2 },
    // o iteratie care ajunge la capat a gasit solutia, oricum ar fi scrisa, deci linia stricata nu trebuie sa convearga
    stricat: ['- Σ_{j=i+1}^{n}', '+ Σ_{j=i+1}^{n}'],
  },
}

export default fisa
