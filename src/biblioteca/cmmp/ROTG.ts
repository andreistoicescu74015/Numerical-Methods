import { identitate, matvec, produs, transpusa } from '../../motor/numeric'
import { matriceDin, vectorDin } from '../../motor/valori'
import { reziduu, vector } from '../../motor/verificare'
import type { Sursa } from '../../surse'
import { dif } from '../comun'
import { vector as tablou } from '../factori'
import type { Fisa, Forma, Moment } from '../fisa'
import * as gen from '../generatoare'

const ALGORITM: Sursa = { doc: 'slide', curs: 'IV', titlu: 'Transformari ortogonale - rotatii' }
const EXEMPLU: Sursa = { doc: 'slide', curs: 'IV', titlu: 'Transformari elementare - exemplu rotatie' }
const CARTE: Sursa = { doc: 'carte', loc: 'secțiunea 3.1' }

const matriceP = (c: number, s: number) => matriceDin([[c, s], [-s, c]])
// c și s, după ce sunt calculate amândouă
const pereche = (m: Moment): [number, number] | null => (m.scalari.c === undefined || m.scalari.s === undefined ? null : [m.scalari.c, m.scalari.s])
// perechea (c, s) refăcută din z, cum o reface algoritmul ROT
const dinZ = (z: number): [number, number] => (z === 1 ? [0, 1] : Math.abs(z) > 1 ? [1 / z, Math.sqrt(1 - (1 / z) ** 2)] : [Math.sqrt(1 - z * z), z])

const fisa: Fisa = {
  id: 'ROTG',
  capitol: 'cmmp',
  grup: 'ortogonal',
  ordine: 30,
  fel: 'direct',
  problema: 'transformare',
  titlu: { ro: 'ROTG, rotația Givens care anulează o componentă', en: 'ROTG, the Givens rotation that annihilates a component' },
  nume: { ro: 'ROTG', en: 'ROTG' },
  rezumat: { ro: 'rotația P pentru care Px = (r, 0)', en: 'the rotation P with Px = (r, 0)' },
  descriere: {
    ro: 'Pentru un vector x cu două componente, găsește rotația P = [c s; −s c], cu c² + s² = 1, pentru care Px = (r, 0): a doua componentă devine zero, iar prima devine r, cu |r| = ‖x‖. Pentru x = 0 nu este nimic de anulat: c = 1, s = 0, iar x rămâne neschimbat. Pentru x ≠ 0, c = x_1/r și s = x_2/r, iar r are semnul lui x_2 când |x_2| ≥ |x_1| și pe al lui x_1 în rest. Peste x_1 se scrie atunci r, iar peste x_2, în locul zeroului, un singur număr, z, din care algoritmul ROT reface mai târziu perechea (c, s): z = 1 când c = 0, altfel z = 1/c când |x_2| ≥ |x_1| și z = s când |x_2| < |x_1|.',
    en: 'For a vector x with two components, finds the rotation P = [c s; −s c], with c² + s² = 1, for which Px = (r, 0): the second component becomes zero, and the first becomes r, with |r| = ‖x‖. For x = 0 there is nothing to annihilate: c = 1, s = 0, and x stays unchanged. For x ≠ 0, c = x_1/r and s = x_2/r, and r has the sign of x_2 when |x_2| ≥ |x_1| and that of x_1 otherwise. Then r is written over x_1, and over x_2, in place of the zero, a single number z, from which algorithm ROT later rebuilds the pair (c, s): z = 1 when c = 0, otherwise z = 1/c when |x_2| ≥ |x_1| and z = s when |x_2| < |x_1|.',
  },
  precizie: {
    ro: 'Când componentele sunt foarte mari sau foarte mici, pătratele din ‖x‖ dau o depășire: în dublă precizie, pentru x = (10²⁰⁰, 10²⁰⁰) algoritmul se oprește la normă, iar pentru x = (10⁻²⁰⁰, 10⁻²⁰⁰) iese r = 0 și P = I, fără niciun semnal. Fără depășiri, perechea (c, s) se reface din z cu o eroare relativă de ordinul preciziei mașinii, pentru că z îl păstrează pe cel mai mic în modul dintre c și s (pe c ca 1/c); dacă s-ar păstra mereu s, c = √(1 − s²) ar pierde cifre când |s| este aproape de 1, iar pentru x = (10⁻⁸, 1) ar ieși c = 0 în loc de ≈ 10⁻⁸.',
    en: 'When the components are very large or very small, the squares in ‖x‖ overflow or underflow: in double precision, for x = (10²⁰⁰, 10²⁰⁰) the algorithm stops at the norm, and for x = (10⁻²⁰⁰, 10⁻²⁰⁰) r = 0 and P = I come out, with no signal. Without overflow and underflow, the pair (c, s) is rebuilt from z with a relative error of the order of the machine precision, because z keeps the smaller in absolute value of c and s (c as 1/c); if s were always kept, c = √(1 − s²) would lose digits when |s| is close to 1, and for x = (10⁻⁸, 1) it would give c = 0 instead of ≈ 10⁻⁸.',
  },
  alegere: {
    ro: 'Când este de anulat un singur element al unei matrice: aplicată la stânga, rotația schimbă doar două linii, deci zerourile din celelalte rămân.',
    en: 'When a single entry of a matrix is to be annihilated: applied from the left, the rotation changes only two rows, so the zeros of the others stay.',
  },
  echivalent: [
    {
      apel: 'scipy.linalg.blas.drotg(x[0], x[1])',
      diferenta: {
        ro: 'Întoarce doar c și s, cu același semn ales pentru r; r și z nu sunt printre rezultate.',
        en: 'It returns only c and s, with the same choice of sign for r; r and z are not among the results.',
      },
    },
    {
      apel: 'scipy.linalg.lapack.dlartg(x[0], x[1])',
      diferenta: {
        ro: 'Întoarce c, s și r, cu altă regulă de semn: în SciPy 1.17.1, r are semnul lui x_1 când x_1 și x_2 sunt nenule, deci c este pozitiv. Pentru x = (3, −4) dă c = 0.6, s = −0.8 și r = 5.',
        en: 'It returns c, s and r, with another sign rule: in SciPy 1.17.1, r has the sign of x_1 when x_1 and x_2 are nonzero, so c is positive. For x = (3, −4) it gives c = 0.6, s = −0.8 and r = 5.',
      },
    },
  ],

  surse: [
    { ...ALGORITM, ce: 'pseudocod' },
    { ...CARTE, ce: 'teorie', pentru: { ro: 'Cazul r = 0 și refacerea din z', en: 'The case r = 0 and the rebuilding from z' } },
    { doc: 'carte', loc: 'Algoritmul 3.4', ce: 'cost' },
  ],
  fataDeSursa: [
    {
      linii: [2, 4],
      text: {
        ro: 'Linii adăugate: când r = 0 se ia c = 1 și s = 0, ca în cartea cursului.',
        en: 'Added lines: when r = 0, c = 1 and s = 0 are taken, as in the course book.',
      },
      greseala: {
        loc: ALGORITM,
        scrie: {
          ro: 'În curs, din algoritmul ROTG lipsește cazul x = 0, în care c = x_1/r și s = x_2/r împart la 0.',
          en: 'In the course, the case x = 0, in which c = x_1/r and s = x_2/r divide by 0, is missing from algorithm ROTG.',
        },
        corect: {
          ro: 'Pentru x = 0 nu este nimic de anulat: P = I, adică c = 1 și s = 0.',
          en: 'For x = 0 there is nothing to annihilate: P = I, that is c = 1 and s = 0.',
        },
      },
    },
    {
      linii: [5, 5],
      greseala: {
        loc: ALGORITM,
        scrie: {
          ro: 'În curs, semnul lui r se alege cu testul "|x_2| > |x_1|", iar z cu testul "|x_2| ≥ |x_1|".',
          en: 'In the course, the sign of r is chosen with the test "|x_2| > |x_1|", and z with the test "|x_2| ≥ |x_1|".',
        },
        corect: {
          ro: 'Cele două teste trebuie să fie același, cu ≥, ca în cartea cursului: din z = 1/c, ROT reface un s pozitiv, deci r trebuie să aibă atunci semnul lui x_2. Cu > la semnul lui r și cu z calculat din componentele date, pentru x = (1, −1) iese s = −1/√2, iar ROT reface s = 1/√2.',
          en: 'The two tests must be the same one, with ≥, as in the course book: from z = 1/c, ROT rebuilds a positive s, so r must then have the sign of x_2. With > for the sign of r and with z computed from the given components, for x = (1, −1) s = −1/√2 comes out, and ROT rebuilds s = 1/√2.',
        },
      },
    },
    {
      linii: [9, 18],
      greseala: {
        loc: ALGORITM,
        scrie: {
          ro: 'În curs, rândurile de la "c = x_1/r, s = x_2/r, x_1 = r" până la "x_2 = z" sunt scrise sub testul "daca |x_2| > |x_1|", ca și cum s-ar executa doar când el este adevărat.',
          en: 'In the course, the rows from "c = x_1/r, s = x_2/r, x_1 = r" to "x_2 = z" are written under the test "daca |x_2| > |x_1|" (if |x_2| > |x_1|), as if they were executed only when it is true.',
        },
        corect: {
          ro: 'Se execută pentru orice x ≠ 0, după ce r și-a primit semnul.',
          en: 'They are executed for every x ≠ 0, after r has received its sign.',
        },
      },
    },
    {
      linii: [17, 17],
      greseala: {
        loc: ALGORITM,
        scrie: {
          ro: 'În curs, "x_1 = r" stă înaintea calculului lui z, deci testul "|x_2| ≥ |x_1|" de acolo compară x_2 cu r.',
          en: 'In the course, "x_1 = r" stands before the computation of z, so the test "|x_2| ≥ |x_1|" there compares x_2 with r.',
        },
        corect: {
          ro: 'x_1 = r vine după calculul lui z, pentru că testul este despre componentele date. Altfel, în calcul exact, pentru c ≠ 0 iese mereu z = s, iar ROT reface un c pozitiv: pentru x = (3, −4), 3/5 în loc de −3/5.',
          en: 'x_1 = r comes after the computation of z, because the test is about the given components. Otherwise, in exact arithmetic, z = s always comes out for c ≠ 0, and ROT rebuilds a positive c: for x = (3, −4), 3/5 instead of −3/5.',
        },
      },
    },
    {
      linii: [17, 17],
      greseala: {
        loc: CARTE,
        scrie: {
          ro: 'În cartea cursului, la procedura ROTG, pasul "4. x_1 = r" stă înaintea calculului lui z.',
          en: 'In the course book, in procedure ROTG, the step "4. x_1 = r" stands before the computation of z.',
        },
        corect: {
          ro: 'Pasul vine după calculul lui z: altfel testul |x_2| ≥ |x_1| de acolo ar compara x_2 cu r, nu cu vechiul x_1.',
          en: 'The step comes after the computation of z: otherwise the test |x_2| ≥ |x_1| there would compare x_2 with r, not with the old x_1.',
        },
      },
    },
    {
      linii: [5, 8],
      greseala: {
        loc: ALGORITM,
        scrie: {
          ro: 'În curs scrie: "Pentru a asigura stabilitate numerica, semnul lui r se alege a.i. r si cel mai mare (in modul) dintre x_k si x_i sa aiba acelasi semn!".',
          en: 'The course writes: "Pentru a asigura stabilitate numerica, semnul lui r se alege a.i. r si cel mai mare (in modul) dintre x_k si x_i sa aiba acelasi semn!" (to ensure numerical stability, the sign of r is chosen so that r and the larger, in absolute value, of x_k and x_i have the same sign).',
        },
        corect: {
          ro: 'Semnul lui r nu schimbă erorile de rotunjire: cu celălalt semn, r, c și s ies aceleași în modul. Regula face ca semnele lui c și s să se poată reface dintr-un singur număr, z. Refacerea este precisă pentru că z îl păstrează pe cel mai mic în modul dintre c și s.',
          en: 'The sign of r does not change the rounding errors: with the other sign, r, c and s come out the same in absolute value. The rule makes it possible to rebuild the signs of c and s from a single number, z. The rebuilding is accurate because z keeps the smaller in absolute value of c and s.',
        },
      },
    },
    {
      linii: [1, 18],
      text: {
        ro: 'Cartea cursului numără 6 operații pentru varianta fără z, în care r rămâne pozitiv; formulele ei au două înmulțiri, o adunare, un radical și două împărțiri, deci radicalul intră la socoteală. Aici radicalul nu este flop, iar în plus se numără înmulțirea cu semnul și, pe ramura z = 1/c, încă o împărțire.',
        en: 'The course book counts 6 operations for the version without z, in which r stays positive; its formulas have two multiplications, one addition, one square root and two divisions, so the square root is counted. Here the square root is not a flop, and the multiplication by the sign is counted in addition and, on the branch z = 1/c, one more division.',
      },
    },
  ],

  sursa: `r ← ‖x‖
dacă r = 0 atunci    % nimic de anulat: P = I
    c ← 1; s ← 0
altfel
    dacă |x_2| ≥ |x_1| atunci
        r ← sgn(x_2) r
    altfel
        r ← sgn(x_1) r
    c ← x_1 / r; s ← x_2 / r
    dacă c = 0 atunci    % calculul lui z
        z ← 1
    altfel
        dacă |x_2| ≥ |x_1| atunci
            z ← 1 / c
        altfel
            z ← s
    x_1 ← r
    x_2 ← z`,
  traduceri: {
    '% nimic de anulat: P = I': '% nothing to annihilate: P = I',
    '% calculul lui z': '% computing z',
  },
  variabile: {
    x: { ro: 'r pe prima poziție și z pe a doua, în locul zeroului; neschimbat când r = 0', en: 'r in the first position and z in the second, in place of the zero; unchanged when r = 0' },
    c: { ro: 'x_1/r, elementul de pe diagonala rotației P', en: 'x_1/r, the diagonal entry of the rotation P' },
    s: { ro: 'x_2/r, elementul de deasupra diagonalei lui P; sub ea este −s', en: 'x_2/r, the entry of P above the diagonal; below it there is −s' },
    r: { ro: 'norma lui x, cu semnul lui x_2 când |x_2| ≥ |x_1| și cu al lui x_1 în rest', en: 'the norm of x, with the sign of x_2 when |x_2| ≥ |x_1| and that of x_1 otherwise' },
    z: { ro: 'numărul din care se refac c și s: 1, 1/c sau s; când r = 0 nu se calculează', en: 'the number from which c and s are rebuilt: 1, 1/c or s; when r = 0 it is not computed' },
  },

  intrari: [{ nume: 'x', tip: 'vector', descriere: { ro: 'vectorul căruia i se anulează a doua componentă', en: 'the vector whose second component is annihilated' }, ipoteze: [{ natura: 'pereche', sursa: ALGORITM }] }],
  exemple: [
    {
      id: 'pereche-3-4',
      titlu: { ro: 'x = (3, 4): z = 1/c', en: 'x = (3, 4): z = 1/c' },
      explicatie: {
        ro: '‖x‖ = √(3² + 4²) = 5. Cum |x_2| ≥ |x_1|, r ia semnul lui x_2: r = 5, deci c = 3/5, s = 4/5 și Px = (5, 0). Tot pentru că |x_2| ≥ |x_1|, z = 1/c = 5/3. Aceleași c și s dau rotația din planul (1, 3) a vectorului (3, 2, 4), care devine (5, 2, 0). Sunt 7 flopi.',
        en: '‖x‖ = √(3² + 4²) = 5. Since |x_2| ≥ |x_1|, r takes the sign of x_2: r = 5, so c = 3/5, s = 4/5 and Px = (5, 0). Again because |x_2| ≥ |x_1|, z = 1/c = 5/3. The same c and s give the rotation in the plane (1, 3) of the vector (3, 2, 4), which becomes (5, 2, 0). This takes 7 flops.',
      },
      valori: { x: [3, 4] },
      sursa: EXEMPLU,
      final: 'gata',
    },
    {
      id: 'z-este-s',
      titlu: { ro: 'x = (4, 3): z = s', en: 'x = (4, 3): z = s' },
      explicatie: {
        ro: '|x_2| < |x_1|, deci r ia semnul lui x_1: r = 5, c = 4/5 și s = 3/5. Se păstrează z = s = 3/5; ROT reface c = √(1 − s²) = 4/5. Sunt 6 flopi, pentru că z nu mai cere o împărțire.',
        en: '|x_2| < |x_1|, so r takes the sign of x_1: r = 5, c = 4/5 and s = 3/5. z = s = 3/5 is kept; ROT rebuilds c = √(1 − s²) = 4/5. This takes 6 flops, because z needs no further division.',
      },
      valori: { x: [4, 3] },
      final: 'gata',
    },
    {
      id: 'semne-opuse',
      titlu: { ro: 'x = (3, −4): r negativ', en: 'x = (3, −4): r negative' },
      explicatie: {
        ro: 'r ia semnul lui x_2, deci r = −5, c = −3/5 și s = 4/5. Din z = 1/c = −5/3, ROT reface c = 1/z = −3/5 și s = √(1 − c²) = 4/5, cu plus: de aceea, când z = 1/c, r are semnul lui x_2.',
        en: 'r takes the sign of x_2, so r = −5, c = −3/5 and s = 4/5. From z = 1/c = −5/3, ROT rebuilds c = 1/z = −3/5 and s = √(1 − c²) = 4/5, with a plus: this is why, when z = 1/c, r has the sign of x_2.',
      },
      valori: { x: [3, -4] },
      final: 'gata',
    },
    {
      id: 'egale-in-modul',
      titlu: { ro: 'x = (1, −1): componente egale în modul', en: 'x = (1, −1): components equal in absolute value' },
      explicatie: {
        ro: '|x_2| ≥ |x_1| este adevărat și la egalitate, deci r ia semnul lui x_2: r = −√2, c = −1/√2 și s = 1/√2, iar z = 1/c = −√2. Dacă r ar lua semnul lui x_1, s ar ieși negativ, iar ROT l-ar reface din z cu plus.',
        en: '|x_2| ≥ |x_1| also holds in case of equality, so r takes the sign of x_2: r = −√2, c = −1/√2 and s = 1/√2, and z = 1/c = −√2. If r took the sign of x_1, s would come out negative, and ROT would rebuild it from z with a plus.',
      },
      valori: { x: [1, -1] },
      final: 'gata',
    },
    {
      id: 'c-nul',
      titlu: { ro: 'x = (0, 2): c = 0, z = 1', en: 'x = (0, 2): c = 0, z = 1' },
      explicatie: {
        ro: 'x_1 = 0 și x_2 ≠ 0 dau c = 0, iar 1/c nu există: se păstrează z = 1, din care ROT reface c = 0 și s = 1. Celelalte ramuri nu dau z = 1: până la rotunjiri, |1/c| este cel puțin √2, iar |s| este cel mult 1/√2.',
        en: 'x_1 = 0 and x_2 ≠ 0 give c = 0, and 1/c does not exist: z = 1 is kept, from which ROT rebuilds c = 0 and s = 1. The other branches do not give z = 1: up to rounding, |1/c| is at least √2, and |s| is at most 1/√2.',
      },
      valori: { x: [0, 2] },
      final: 'gata',
    },
    {
      id: 'vector-nul',
      titlu: { ro: 'x = (0, 0): rotația este I', en: 'x = (0, 0): the rotation is I' },
      explicatie: {
        ro: 'r = 0, deci nu este nimic de anulat și la r nu se poate împărți: c = 1 și s = 0, iar x rămâne (0, 0). În x_2 rămâne 0, din care ROT reface c = 1 și s = 0. Sunt doar cei 3 flopi ai normei.',
        en: 'r = 0, so there is nothing to annihilate and dividing by r is not possible: c = 1 and s = 0, and x stays (0, 0). x_2 stays 0, from which ROT rebuilds c = 1 and s = 0. Only the 3 flops of the norm are done.',
      },
      valori: { x: [0, 0] },
      final: 'gata',
    },
    {
      id: 'depasire-inferioara',
      titlu: { ro: 'componente foarte mici: depășire inferioară', en: 'very small components: underflow' },
      explicatie: {
        ro: 'Pătratul 10⁻⁴⁰⁰ este sub cel mai mic număr pozitiv din dubla precizie, ≈ 4.9 · 10⁻³²⁴, deci devine 0 și r = 0: algoritmul ia c = 1 și s = 0, ca la vectorul nul, iar x_2 = 10⁻²⁰⁰ rămâne neanulat, fără niciun semnal. La componente foarte mari, ca (10²⁰⁰, 10²⁰⁰), pătratul depășește superior și algoritmul se oprește la normă. În amândouă cazurile, împărțirea componentelor la |x_1| + |x_2| înaintea normei evită depășirea. O evită și funcția norm din MATLAB R2025b, deci codul MATLAB al algoritmului anulează acolo x_2.',
        en: 'The square 10⁻⁴⁰⁰ is below the smallest positive number of double precision, ≈ 4.9 · 10⁻³²⁴, so it becomes 0 and r = 0: the algorithm takes c = 1 and s = 0, as for the zero vector, and x_2 = 10⁻²⁰⁰ is not annihilated, with no signal. For very large components, such as (10²⁰⁰, 10²⁰⁰), the square overflows and the algorithm stops at the norm. In both cases, dividing the components by |x_1| + |x_2| before the norm avoids it. The function norm of MATLAB R2025b avoids it too, so the MATLAB code of the algorithm annihilates x_2 there.',
      },
      valori: { x: [1e-200, 1e-200] },
      final: 'altRezultat',
    },
    {
      id: 'o-componenta',
      titlu: { ro: 'o singură componentă', en: 'a single component' },
      explicatie: {
        ro: 'x_2 nu există, deci nu este ce anula, iar algoritmul nu poate face testul |x_2| ≥ |x_1|. Nici mai mult de două componente nu merg: ‖x‖ le-ar lua pe toate, iar pentru (3, 4, 12) ar ieși r = 13 și c² + s² = 25/169, nu 1.',
        en: 'x_2 does not exist, so there is nothing to annihilate, and the algorithm cannot do the test |x_2| ≥ |x_1|. More than two components do not work either: ‖x‖ would take them all, and for (3, 4, 12) it would give r = 13 and c² + s² = 25/169, not 1.',
      },
      valori: { x: [5] },
      final: 'eroare',
    },
  ],
  iesiri: ['x', 'c', 's'],

  cost: {
    ro: 'cel mult 7 flopi și un radical, adică 3 când r = 0, 7 când r ≠ 0, x_1 ≠ 0 și |x_2| ≥ |x_1|, iar 6 în rest',
    en: 'at most 7 flops and one square root, that is 3 when r = 0, 7 when r ≠ 0, x_1 ≠ 0 and |x_2| ≥ |x_1|, and 6 otherwise',
  },
  // ramura se citeste din scalarii de la sfarsit: |z| > 1 inseamna z = 1/c; fara o rulare, cel mai mare cost
  estimare: ({ finale }) => (!finale ? 7 : finale.r === 0 ? 3 : Math.abs(finale.z) > 1 ? 7 : 6),

  forma: 'P x = \\begin{bmatrix} c & s \\\\ -s & c \\end{bmatrix} \\begin{bmatrix} x_1 \\\\ x_2 \\end{bmatrix} = \\begin{bmatrix} r \\\\ 0 \\end{bmatrix}, \\qquad c^2 + s^2 = 1',
  etape: [
    {
      linii: [1, 1],
      tex: 'r = \\|x\\|',
      text: { ro: 'rotația păstrează lungimea, deci |r| este norma lui x; semnul se alege mai jos', en: 'the rotation keeps the length, so |r| is the norm of x; the sign is chosen below' },
      notiuni: ['norma'],
    },
    {
      linii: [2, 3],
      tex: 'x = 0: \\quad P = I',
      text: { ro: 'pentru vectorul nul nu este nimic de anulat', en: 'for the zero vector there is nothing to annihilate' },
    },
    {
      linii: [5, 8],
      tex: 'r = \\pm\\|x\\|',
      text: { ro: 'r ia semnul componentei cu modulul mai mare; la egalitate, pe al lui x_2; așa, semnele lui c și s se pot reface din z', en: 'r takes the sign of the component with the larger absolute value; on ties, that of x_2; this way, the signs of c and s can be rebuilt from z' },
    },
    {
      linii: [9, 9],
      tex: 'c = x_1 / r, \\qquad s = x_2 / r',
      text: { ro: 'cele două numere care dau rotația: cx_1 + sx_2 = r și −sx_1 + cx_2 = 0', en: 'the two numbers that give the rotation: cx_1 + sx_2 = r and −sx_1 + cx_2 = 0' },
      notiuni: ['rotatie'],
    },
    {
      linii: [10, 16],
      tex: 'z = \\begin{cases} 1, & c = 0 \\\\ 1/c, & |x_2| \\ge |x_1| \\\\ s, & |x_2| < |x_1| \\end{cases}',
      text: { ro: 'un singur număr din care ROT reface perechea (c, s)', en: 'a single number from which ROT rebuilds the pair (c, s)' },
      notiuni: ['anulare'],
    },
    {
      linii: [17, 18],
      tex: 'x \\leftarrow (r, z)^T',
      text: { ro: 'vectorul transformat este (r, 0); în locul zeroului se păstrează z', en: 'the transformed vector is (r, 0); z is kept in place of the zero' },
      notiuni: ['memorie'],
    },
  ],
  notiuni: ['ortogonala', 'depasire'],

  legaturi: [
    {
      cu: 'RFG',
      fel: 'metoda',
      schimbare: {
        ro: 'Anulează o singură componentă, cu o rotație dată de două numere, c și s; RFG anulează toate componentele de sub poziția k, cu un reflector dat de vectorul u.',
        en: 'It annihilates a single component, with a rotation given by two numbers, c and s; RFG annihilates all the components below position k, with a reflector given by the vector u.',
      },
      castig: {
        ro: 'Aplicată la stânga unei matrice, o rotație schimbă doar două linii, deci zerourile din celelalte rămân: se potrivește matricelor cu structură, ca cele Hessenberg, unde este puțin de anulat. Pentru o coloană plină este nevoie de câte o rotație pentru fiecare zero, iar triangularizarea unei matrice pline mari costă de aproximativ 1.5 ori cât cea cu reflectori.',
        en: 'Applied to a matrix from the left, a rotation changes only two rows, so the zeros of the others stay: it suits structured matrices, such as Hessenberg ones, where there is little to annihilate. A full column needs one rotation for every zero, and triangularizing a large full matrix costs about 1.5 times as much as with reflectors.',
      },
      intrari: (v) => ({ x: v.x, k: 1 }),
    },
  ],

  vederi: [
    {
      nume: 'P',
      text: { ro: 'rotația ca matrice; algoritmul nu o formează, o ține în c și s', en: 'the rotation as a matrix; the algorithm never forms it, it holds it in c and s' },
      calcul: (m) => {
        const p = pereche(m)
        return p && matriceP(...p)
      },
    },
    {
      nume: 'Px',
      text: { ro: 'vectorul transformat, (r, 0); în grilă, pe locul zeroului se scrie z', en: 'the transformed vector, (r, 0); in the grid, z is written in place of the zero' },
      calcul: (m) => {
        const p = pereche(m)
        const x = tablou(m.intrari, 'x')
        return p && x.n === 2 ? matvec(matriceP(...p), x) : null
      },
    },
  ],
  scene: [
    {
      titlu: { ro: 'rotația lui x', en: 'the rotation of x' },
      text: {
        ro: 'Rotația duce x pe prima axă fără să îi schimbe lungimea: Px este pe cercul cu centrul în origine care trece prin x. Pe axa x₁ cercul are două puncte; semnul lui r spune care dintre ele este Px. Imaginea apare după ce algoritmul calculează c și s; când r = 0, rotația este matricea unitate și x rămâne pe loc.',
        en: 'The rotation takes x onto the first axis without changing its length: Px lies on the circle centred at the origin that passes through x. The circle has two points on the x₁ axis; the sign of r tells which one is Px. The image appears after the algorithm computes c and s; when r = 0, the rotation is the identity matrix and x stays in place.',
      },
      legenda: {
        data: { ro: 'vectorul x', en: 'the vector x' },
        rezultat: { ro: 'vectorul rotit, Px', en: 'the rotated vector, Px' },
        ajutor: { ro: 'vectorii cu aceeași lungime ca x', en: 'the vectors with the same length as x' },
      },
      forme: (m) => {
        const x = tablou(m.intrari, 'x').d
        if (x.length !== 2) return null
        const raza = Math.hypot(x[0], x[1])
        const intrare: Forma = { fel: 'vector', la: [x[0], x[1]], rol: 'data', nume: 'x' }
        // r = 0 si la componente foarte mici: P = I, deci x nu se roteste
        if (raza === 0 || m.scalari.r === 0) return [intrare]
        const p = pereche(m)
        const rotit: Forma[] = p ? [{ fel: 'vector', la: [p[0] * x[0] + p[1] * x[1], 0], rol: 'rezultat', nume: 'Px' }] : []
        return [{ fel: 'cerc', centru: [0, 0], raza, rol: 'ajutor' }, intrare, ...rotit]
      },
    },
  ],

  numpy: [
    '# P x trebuie sa fie (r, 0), cu |r| = norma lui x',
    'P = np.array([[{c}, {s}], [-{s}, {c}]])',
    dif('P @ x', 'np.array([{x}[0], 0.0])'),
    dif('abs({x}[0])', 'np.linalg.norm(x)'),
  ],
  verifica: (d) => {
    const x0 = vector(d, 'x', 'intrari')
    const [r, z] = vector(d, 'x', 'stare').d
    const { c, s } = d.scalari
    const P = matriceP(c, s)
    return [
      reziduu({ ro: 'PᵀP față de I', en: 'PᵀP against I' }, produs(transpusa(P), P), identitate(2)),
      reziduu({ ro: 'Px față de (r, 0)', en: 'Px against (r, 0)' }, matvec(P, x0), vectorDin([r, 0])),
      reziduu({ ro: 'perechea refăcută din z față de (c, s)', en: 'the pair rebuilt from z against (c, s)' }, vectorDin(dinZ(z)), vectorDin([c, s])),
    ]
  },
  teste: {
    forme: [{ x: [2, 1] }],
    // lungimea lui x este mereu 2, deci costul nu creste cu n
    cost: { intrari: (_, r) => ({ x: gen.vector(2, r) }), ordin: 0, exact: true },
    stricat: ['s ← x_2 / r', 's ← x_1 / r'],
  },
}

export default fisa
