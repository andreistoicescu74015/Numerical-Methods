import { identitate, matvec, produs, transpusa } from '../../motor/numeric'
import { matriceDin, vectorDin, type Matrice } from '../../motor/valori'
import { reziduu, vector } from '../../motor/verificare'
import type { Sursa } from '../../surse'
import { dif } from '../comun'
import { vector as tablou } from '../factori'
import type { Fisa, Forma, Moment } from '../fisa'
import * as gen from '../generatoare'

const ALGORITM: Sursa = { doc: 'slide', curs: 'IV', titlu: 'Transformari ortogonale - rotatii' }
const EXEMPLU: Sursa = { doc: 'slide', curs: 'IV', titlu: 'Transformari elementare - exemplu rotatie' }

const matriceP = (c: number, s: number): Matrice => matriceDin([[c, s], [-s, c]])
// c si s, dupa ce sunt refacute amandoua
const rotatia = ({ scalari: { c, s } }: Moment): Matrice | null => (c === undefined || s === undefined ? null : matriceP(c, s))
// perechea (c, s) pastrata in z
const dinZ = (z: number): [number, number] => (z === 1 ? [0, 1] : Math.abs(z) > 1 ? [1 / z, Math.sqrt(1 - (1 / z) ** 2)] : [Math.sqrt(1 - z * z), z])

const fisa: Fisa = {
  id: 'ROT',
  capitol: 'cmmp',
  grup: 'ortogonal',
  ordine: 40,
  fel: 'direct',
  problema: 'transformare',
  titlu: { ro: 'ROT, aplicarea unei rotații Givens', en: 'ROT, applying a Givens rotation' },
  nume: { ro: 'ROT', en: 'ROT' },
  rezumat: { ro: 'Py, cu rotația P refăcută din z', en: 'Py, with the rotation P rebuilt from z' },
  descriere: {
    ro: 'Aplică pe un vector y cu două componente rotația P = [c s; −s c] construită de ROTG, care o păstrează într-un singur număr, z. Întâi se refac c și s: pentru z = 1, c = 0 și s = 1; pentru |z| > 1, c = 1/z și s = √(1 − c²); în rest, s = z și c = √(1 − s²). Radicalii se iau cu plus, pentru că ROTG alege semnul lui r astfel încât s să fie pozitiv când z = 1/c, iar c să fie pozitiv când z = s. Apoi y_1 devine cy_1 + sy_2, iar y_2 devine cy_2 − sy_1. A doua formulă are nevoie de vechiul y_1, de aceea el se păstrează în t.',
    en: 'Applies to a vector y with two components the rotation P = [c s; −s c] built by ROTG, which keeps it in a single number, z. First c and s are rebuilt: for z = 1, c = 0 and s = 1; for |z| > 1, c = 1/z and s = √(1 − c²); otherwise, s = z and c = √(1 − s²). The square roots are taken with a plus, because ROTG chooses the sign of r so that s is positive when z = 1/c, and c is positive when z = s. Then y_1 becomes cy_1 + sy_2, and y_2 becomes cy_2 − sy_1. The second formula needs the old y_1, which is why it is kept in t.',
  },
  precizie: {
    ro: 'Când z este dat de ROTG, sub radical este cel puțin 1/2, până la rotunjiri, deci nu se scad numere apropiate, iar c și s se refac cu o eroare relativă de ordinul preciziei mașinii.',
    en: 'When z is given by ROTG, the number under the square root is at least 1/2, up to rounding, so no close numbers are subtracted, and c and s are rebuilt with a relative error of the order of the machine precision.',
  },
  echivalent: [
    {
      apel: 'scipy.linalg.blas.drot(y[0], y[1], c, s)',
      diferenta: {
        ro: 'Face doar a doua parte: primește c și s, nu z. În locul celor două numere poate primi doi vectori, deci rotește cu un singur apel două linii întregi ale unei matrice.',
        en: 'It does only the second part: it receives c and s, not z. In place of the two numbers it can receive two vectors, so it rotates two whole rows of a matrix with a single call.',
      },
    },
  ],

  surse: [
    { ...ALGORITM, ce: 'pseudocod' },
    { doc: 'carte', loc: 'secțiunea 3.1', ce: 'teorie', pentru: { ro: 'Refacerea perechii (c, s)', en: 'The rebuilding of the pair (c, s)' } },
    { doc: 'carte', loc: 'Algoritmul 3.3', ce: 'cost' },
  ],
  fataDeSursa: [
    {
      linii: [4, 5],
      text: {
        ro: '"altfel daca |z| > 1" din curs ocupă aici două linii, iar ce urmează este scris sub ele.',
        en: '"altfel daca |z| > 1" (else if |z| > 1) of the course takes two lines here, and what follows is written under them.',
      },
    },
    {
      linii: [2, 12],
      text: {
        ro: 'Cartea cursului numără 6 operații, pentru rotația cu c și s date. Aici se numără și refacerea lor: 3 flopi când |z| > 1 și cel mult 2 în rest, fără radical, care nu este flop. Diferența 1 − s² cu s = 0 sau s = −1 este una de numere întregi și nu se numără.',
        en: 'The course book counts 6 operations, for the rotation with c and s given. Here their rebuilding is counted too: 3 flops when |z| > 1 and at most 2 otherwise, without the square root, which is not a flop. The difference 1 − s² with s = 0 or s = −1 is one of integers and is not counted.',
      },
    },
  ],

  sursa: `% refacerea perechii (c, s)
dacă z = 1 atunci
    c ← 0; s ← 1
altfel
    dacă |z| > 1 atunci
        c ← 1 / z; s ← √(1 - c^2)
    altfel
        s ← z; c ← √(1 - s^2)
% rotația lui y
t ← y_1
y_1 ← c t + s y_2
y_2 ← c y_2 - s t`,
  traduceri: {
    '% refacerea perechii (c, s)': '% rebuilding the pair (c, s)',
    '% rotația lui y': '% the rotation of y',
  },
  variabile: {
    y: { ro: 'vectorul rotit, Py', en: 'the rotated vector, Py' },
    c: { ro: 'elementul de pe diagonala rotației P', en: 'the diagonal entry of the rotation P' },
    s: { ro: 'elementul de deasupra diagonalei lui P; sub ea este −s', en: 'the entry of P above the diagonal; below it there is −s' },
    t: { ro: 'vechiul y_1, de care are nevoie și a doua formulă', en: 'the old y_1, which the second formula needs too' },
  },

  intrari: [
    { nume: 'z', tip: 'scalar', descriere: { ro: 'numărul în care ROTG păstrează rotația', en: 'the number in which ROTG keeps the rotation' }, aleator: 'rotatiePastrata' },
    { nume: 'y', tip: 'vector', descriere: { ro: 'vectorul care se rotește', en: 'the vector to rotate' }, ipoteze: [{ natura: 'pereche', sursa: ALGORITM }] },
  ],
  exemple: [
    {
      id: 'pereche-3-4',
      titlu: { ro: 'z = 5/3: |z| > 1, deci z este 1/c', en: 'z = 5/3: |z| > 1, so z is 1/c' },
      explicatie: {
        ro: 'ROTG dă z = 5/3 pentru x = (3, 4). Cum |z| > 1, c = 1/z = 3/5 și s = √(1 − 9/25) = 4/5, iar rotația duce y = (3, 4), chiar vectorul din care a fost construită, în (5, 0). În dublă precizie a doua componentă iese −4.4 · 10⁻¹⁶, din rotunjiri. Aceleași c și s dau rotația din planul (1, 3) a vectorului (3, 2, 4), care devine (5, 2, 0). Sunt 9 flopi.',
        en: 'ROTG gives z = 5/3 for x = (3, 4). Since |z| > 1, c = 1/z = 3/5 and s = √(1 − 9/25) = 4/5, and the rotation takes y = (3, 4), the very vector it was built from, to (5, 0). In double precision the second component comes out −4.4 · 10⁻¹⁶, from rounding. The same c and s give the rotation in the plane (1, 3) of the vector (3, 2, 4), which becomes (5, 2, 0). This takes 9 flops.',
      },
      valori: { z: 5 / 3, y: [3, 4] },
      sursa: EXEMPLU,
      final: 'gata',
    },
    {
      id: 'z-este-s',
      titlu: { ro: 'z = 3/5: |z| < 1, deci z este s', en: 'z = 3/5: |z| < 1, so z is s' },
      explicatie: {
        ro: 'ROTG dă z = 3/5 pentru x = (4, 3). Aici s = z = 3/5 și c = √(1 − 9/25) = 4/5. Pe alt vector, y = (1, 2), rezultatul este (4/5 + 6/5, 8/5 − 3/5) = (2, 1): nu apare niciun zero, dar lungimea √5 se păstrează. Sunt 8 flopi.',
        en: 'ROTG gives z = 3/5 for x = (4, 3). Here s = z = 3/5 and c = √(1 − 9/25) = 4/5. On another vector, y = (1, 2), the result is (4/5 + 6/5, 8/5 − 3/5) = (2, 1): no zero appears, but the length √5 is kept. This takes 8 flops.',
      },
      valori: { z: 3 / 5, y: [1, 2] },
      final: 'gata',
    },
    {
      id: 'sfert-de-cerc',
      titlu: { ro: 'z = 1: rotație cu un sfert de cerc', en: 'z = 1: rotation by a quarter of a circle' },
      explicatie: {
        ro: 'ROTG dă z = 1 când x_1 = 0 și x_2 ≠ 0, pentru că atunci c = 0 și 1/c nu există. Cu c = 0 și s = 1, y = (3, 4) devine (4, −3).',
        en: 'ROTG gives z = 1 when x_1 = 0 and x_2 ≠ 0, because then c = 0 and 1/c does not exist. With c = 0 and s = 1, y = (3, 4) becomes (4, −3).',
      },
      valori: { z: 1, y: [3, 4] },
      final: 'gata',
    },
    {
      id: 'rotatia-unitate',
      titlu: { ro: 'z = 0: rotația este I', en: 'z = 0: the rotation is I' },
      explicatie: {
        ro: 'z = 0 rămâne de la un vector cu x_2 = 0, la care nu este nimic de anulat: s = 0 și c = 1, deci P = I și y rămâne (3, 4).',
        en: 'z = 0 is left by a vector with x_2 = 0, where there is nothing to annihilate: s = 0 and c = 1, so P = I and y stays (3, 4).',
      },
      valori: { z: 0, y: [3, 4] },
      final: 'gata',
    },
    {
      id: 'z-negativ',
      titlu: { ro: 'z negativ: c < 0, s > 0', en: 'negative z: c < 0, s > 0' },
      explicatie: {
        ro: 'Pentru x = (3, −4), ROTG ia r = −5, deci c = −3/5, s = 4/5 și z = 1/c = −5/3. Din z iese c cu semnul lui, iar s cu plus, cum era, și y = (3, −4) devine (−5, 0), până la rotunjiri.',
        en: 'For x = (3, −4), ROTG takes r = −5, so c = −3/5, s = 4/5 and z = 1/c = −5/3. From z, c comes out with its sign and s with a plus, as it was, and y = (3, −4) becomes (−5, 0), up to rounding.',
      },
      valori: { z: -5 / 3, y: [3, -4] },
      final: 'gata',
    },
    {
      id: 'alta-regula-de-semn',
      titlu: { ro: 'z calculat cu altă regulă de semn', en: 'z computed with another sign rule' },
      explicatie: {
        ro: 'Pentru x = (3, −4), cu r = 5 în loc de −5, rotația care anulează a doua componentă are c = 3/5 și s = −4/5, iar 1/c = 5/3. Din z = 5/3 se reface însă s = 4/5, cu plus. Matricea este tot o rotație, dar alta: y = (3, −4) devine (−1.4, −4.8), nu (5, 0), și nimic nu semnalează asta.',
        en: 'For x = (3, −4), with r = 5 instead of −5, the rotation that annihilates the second component has c = 3/5 and s = −4/5, and 1/c = 5/3. From z = 5/3, however, s = 4/5 is rebuilt, with a plus. The matrix is still a rotation, but another one: y = (3, −4) becomes (−1.4, −4.8), not (5, 0), and nothing signals it.',
      },
      valori: { z: 5 / 3, y: [3, -4] },
      final: 'gata',
    },
    {
      id: 'o-componenta',
      titlu: { ro: 'o singură componentă', en: 'a single component' },
      explicatie: {
        ro: 'O rotație plană amestecă două componente. y_2 nu există, deci y_1 nu se poate calcula. La un vector mai lung s-ar schimba doar primele două componente.',
        en: 'A plane rotation mixes two components. y_2 does not exist, so y_1 cannot be computed. In a longer vector only the first two components would change.',
      },
      valori: { z: 5 / 3, y: [5] },
      final: 'eroare',
    },
  ],
  iesiri: ['y', 'c', 's'],

  cost: {
    ro: 'cel mult 9 flopi și un radical, adică 6 pentru rotație și 3 pentru refacerea lui c și s când |z| > 1, cel mult 2 în rest',
    en: 'at most 9 flops and one square root, that is 6 for the rotation and 3 for rebuilding c and s when |z| > 1, at most 2 otherwise',
  },
  // 1 − s² cu s intreg, 0 sau −1, este un calcul cu numere intregi, fara flopi
  estimare: ({ scalari: { z } }) => (Math.abs(z) > 1 ? 9 : Number.isInteger(z) ? 6 : 8),

  forma: 'y \\leftarrow P y = \\begin{bmatrix} c & s \\\\ -s & c \\end{bmatrix} \\begin{bmatrix} y_1 \\\\ y_2 \\end{bmatrix}, \\qquad c^2 + s^2 = 1',
  etape: [
    {
      linii: [2, 8],
      tex: '(c, s) = \\begin{cases} (0, 1), & z = 1 \\\\ (1/z,\\, \\sqrt{1 - c^2}), & |z| > 1 \\\\ (\\sqrt{1 - s^2},\\, z), & |z| \\le 1, \\; z \\ne 1 \\end{cases}',
      text: { ro: 'dintre c și s, z păstrează unul; celălalt iese din c² + s² = 1, cu plus', en: 'z keeps one of c and s; the other comes from c² + s² = 1, with a plus' },
      notiuni: ['rotatie'],
    },
    {
      linii: [10, 12],
      tex: 'y_1 \\leftarrow c\\, y_1 + s\\, y_2, \\qquad y_2 \\leftarrow c\\, y_2 - s\\, y_1',
      text: { ro: 'înmulțirea cu P, fără să fie formată; în a doua formulă y_1 este cel vechi, ținut în t. Cu −s în loc de s, aceleași linii dau Pᵀy, care anulează efectul lui P', en: 'the multiplication by P, which is not formed; in the second formula y_1 is the old one, kept in t. With −s in place of s, the same lines give Pᵀy, which undoes P' },
    },
  ],
  notiuni: ['ortogonala', 'memorie'],

  legaturi: [
    {
      cu: 'ROTG',
      fel: 'continua',
      schimbare: {
        ro: 'Pornește de la z, dat de ROTG, și aplică aceeași rotație pe alt vector; ROTG o construiește și o aplică doar pe vectorul din care a construit-o.',
        en: 'It starts from z, given by ROTG, and applies the same rotation to another vector; ROTG builds it and applies it only to the vector it was built from.',
      },
      castig: {
        ro: 'O rotație construită de ROTG și păstrată într-un singur număr se aplică oricărei alte perechi, cu cel mult 9 flopi și un radical. Pe două linii ale unei matrice, c și s se refac o singură dată, deci fiecare coloană costă apoi 6 flopi.',
        en: 'A rotation built by ROTG and kept in a single number is applied to any other pair, with at most 9 flops and one square root. On two rows of a matrix, c and s are rebuilt only once, so every column then costs 6 flops.',
      },
      // vectorul de lungime 1 pe care rotatia il duce pe prima axa: Pᵀ(1, 0) = (c, s)
      intrari: (v) => ({ x: dinZ(v.z as number) }),
    },
  ],

  vederi: [
    {
      nume: 'P',
      text: { ro: 'rotația ca matrice, cu c și s refăcute din z; algoritmul nu o formează', en: 'the rotation as a matrix, with c and s rebuilt from z; the algorithm never forms it' },
      calcul: rotatia,
    },
  ],
  scene: [
    {
      titlu: { ro: 'rotația lui y', en: 'the rotation of y' },
      text: {
        ro: 'Rotația păstrează lungimea, deci Py este pe cercul cu centrul în origine care trece prin y. Unghiul nu depinde de y: este cel care duce vectorul (c, s) pe direcția pozitivă a axei x₁. Imaginea apare după ce algoritmul reface c și s.',
        en: 'The rotation keeps the length, so Py lies on the circle centred at the origin that passes through y. The angle does not depend on y: it is the one that takes the vector (c, s) onto the positive direction of the x₁ axis. The image appears after the algorithm rebuilds c and s.',
      },
      legenda: {
        data: { ro: 'vectorul y', en: 'the vector y' },
        rezultat: { ro: 'vectorul rotit, Py', en: 'the rotated vector, Py' },
        ajutor: { ro: 'vectorii cu aceeași lungime ca y', en: 'the vectors with the same length as y' },
      },
      forme: (m) => {
        const y = tablou(m.intrari, 'y')
        if (y.n !== 2) return null
        const raza = Math.hypot(...y.d)
        const intrare: Forma = { fel: 'vector', la: [y.d[0], y.d[1]], rol: 'data', nume: 'y' }
        const P = rotatia(m)
        if (raza === 0 || !P) return [intrare]
        const [a, b] = matvec(P, y).d
        return [
          { fel: 'cerc', centru: [0, 0], raza, rol: 'ajutor' },
          intrare,
          { fel: 'vector', la: [a, b], rol: 'rezultat', nume: 'Py' },
        ]
      },
    },
  ],

  numpy: [
    '# matricea rotatiei, cu c si s refacute din z',
    'P = np.array([[{c}, {s}], [-{s}, {c}]])',
    'print("P @ y =", P @ y)',
    dif('{y}', 'P @ y'),
    dif('P.T @ P', 'np.eye(2)'),
  ],
  verifica: (d) => {
    const { c, s } = d.scalari
    const P = matriceP(c, s)
    return [
      reziduu({ ro: 'PᵀP față de I', en: 'PᵀP against I' }, produs(transpusa(P), P), identitate(2)),
      reziduu({ ro: '(c, s) față de perechea păstrată în z', en: '(c, s) against the pair kept in z' }, vectorDin([c, s]), vectorDin(dinZ(d.intrari.z as number))),
      reziduu({ ro: 'y la sfârșit față de Py', en: 'y at the end against Py' }, vector(d, 'y', 'stare'), matvec(P, vector(d, 'y', 'intrari'))),
    ]
  },
  teste: {
    forme: [{ y: [2, 1] }],
    // lungimea lui y este mereu 2, deci costul nu creste cu n
    cost: { intrari: (_, r) => ({ z: 2 * r() - 1, y: gen.vector(2, r) }), ordin: 0, exact: true },
    stricat: ['y_1 ← c t + s y_2', 'y_1 ← c t - s y_2'],
  },
}

export default fisa
