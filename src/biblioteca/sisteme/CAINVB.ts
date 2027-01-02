import { rezolvareDirecta, vector } from '../../motor/verificare'
import type { Sursa } from '../../surse'
import { dif } from '../comun'
import type { Fisa } from '../fisa'
import * as gen from '../generatoare'

const PASII: Sursa = { doc: 'slide', curs: 'III', titlu: 'Exemplu inversare eficienta' }
const ALGORITMUL_S_GPP: Sursa = { doc: 'slide', curs: 'III', titlu: 'Rezolvarea sistemelor liniare utilizand GPP' }

const fisa: Fisa = {
  id: 'CAINVB',
  capitol: 'sisteme',
  grup: 'rezolvare',
  ordine: 56,
  fel: 'direct',
  problema: 'inversa',
  titlu: { ro: 'CAINVB, scalarul cᵀA⁻¹b fără inversă', en: 'CAINVB, the scalar cᵀA⁻¹b without the inverse' },
  nume: { ro: 'CAINVB', en: 'CAINVB' },
  rezumat: { ro: 'α = cᵀA⁻¹b, fără să formeze A⁻¹', en: 'α = cᵀA⁻¹b, without forming A⁻¹' },
  descriere: {
    ro: 'Calculează numărul α = cᵀA⁻¹b fără să formeze inversa. Vectorul x = A⁻¹b este soluția sistemului Ax = b, deci întâi se rezolvă sistemul, cu S_GPP, apoi se face produsul scalar α = cᵀx. La fel se poate evita inversa în orice expresie în care A⁻¹ înmulțește un vector: în locul ei se rezolvă un sistem.',
    en: 'Computes the number α = cᵀA⁻¹b without forming the inverse. The vector x = A⁻¹b is the solution of the system Ax = b, so the system is solved first, with S_GPP, and then the dot product α = cᵀx is taken. The inverse can be avoided in the same way in any expression in which A⁻¹ multiplies a vector: a system is solved instead.',
  },
  alegere: {
    ro: 'Când din A⁻¹ ai nevoie doar de numărul cᵀA⁻¹b: ajunge un singur sistem cu A. Dacă se cer toate elementele lui A⁻¹, se calculează inversa.',
    en: 'When all you need from A⁻¹ is the number cᵀA⁻¹b: a single system with A is enough. If all the entries of A⁻¹ are asked for, the inverse is computed.',
  },
  echivalent: [
    {
      apel: 'numpy.dot(c, numpy.linalg.solve(A, b))',
      diferenta: {
        ro: 'Face aceiași doi pași, tot cu pivotare parțială, dar x nu rămâne la îndemână: apelul întoarce doar numărul.',
        en: 'It takes the same two steps, also with partial pivoting, but x is not kept: the call returns only the number.',
      },
    },
  ],

  surse: [
    { ...PASII, ce: 'teorie', pentru: { ro: 'Pașii', en: 'The steps' } },
    { ...ALGORITMUL_S_GPP, ce: 'teorie', pentru: { ro: 'Rezolvarea sistemului', en: 'Solving the system' } },
    { doc: 'carte', loc: 'Observația 2.3', ce: 'cost' },
    { doc: 'seminar', nr: 2, loc: 'secțiunea 2.1', ce: 'problema' },
  ],
  fataDeSursa: [
    {
      linii: [1, 1],
      text: {
        ro: 'În curs, primul pas este "Se rezolva sistemul Ax = b", fără să fie numit un algoritm. Aici sistemul se rezolvă cu S_GPP, care merge, în calcul exact, pentru orice A nesingulară.',
        en: 'In the course, the first step is "Se rezolva sistemul Ax = b" (solve the system Ax = b), with no algorithm named. Here the system is solved with S_GPP, which works, in exact arithmetic, for any nonsingular A.',
      },
    },
    {
      text: {
        ro: 'În curs, despre A se spune doar că este n × n. Aici se cere și ca A să fie nesingulară, pentru că altfel A⁻¹ nu există.',
        en: 'In the course, A is only said to be n × n. Here A is also required to be nonsingular, because otherwise A⁻¹ does not exist.',
      },
    },
  ],

  sursa: `x ← S_GPP(A, b)    % x este inversa lui A înmulțită cu b
α ← c^T x`,
  traduceri: { '% x este inversa lui A înmulțită cu b': '% x is the inverse of A times b' },
  variabile: {
    x: { ro: 'soluția sistemului Ax = b, adică A⁻¹b', en: 'the solution of the system Ax = b, that is A⁻¹b' },
    α: { ro: 'numărul cᵀA⁻¹b', en: 'the number cᵀA⁻¹b' },
  },

  intrari: [
    { nume: 'A', tip: 'matrice', descriere: { ro: 'n × n', en: 'n × n' }, ipoteze: [{ natura: 'nesingulara', sursa: { doc: 'slide', curs: 'III', titlu: 'Calculul inversei unei matrice' } }] },
    { nume: 'b', tip: 'vector', descriere: { ro: 'lungime n, termenul liber', en: 'length n, the right-hand side' }, dimensiune: ['A', 'linii'] },
    { nume: 'c', tip: 'vector', descriere: { ro: 'lungime n, cu care se înmulțește soluția', en: 'length n, by which the solution is multiplied' }, dimensiune: ['A', 'linii'] },
  ],
  exemple: [
    {
      id: 'trei-necunoscute',
      titlu: { ro: 'sistem 3 × 3 cu soluția (1, 1, 1)', en: '3 × 3 system with the solution (1, 1, 1)' },
      explicatie: {
        ro: 'S_GPP rezolvă sistemul în 28 de flopi și dă x = (1, 1, 1), iar produsul scalar cu c = (1, 2, 3), încă 5 flopi, dă α = 1 + 2 + 3 = 6. Sunt 33 de flopi, fără ca A⁻¹ să fie calculată.',
        en: 'S_GPP solves the system in 28 flops and gives x = (1, 1, 1), and the dot product with c = (1, 2, 3), another 5 flops, gives α = 1 + 2 + 3 = 6. This takes 33 flops, without computing A⁻¹.',
      },
      valori: { A: [[0, 1, 2], [1, 0, 3], [4, -3, 8]], b: [3, 4, 9], c: [1, 2, 3] },
      final: 'gata',
    },
    {
      id: 'un-element-al-inversei',
      titlu: { ro: 'un singur element al inversei', en: 'a single entry of the inverse' },
      explicatie: {
        ro: 'Cu b = e_2, x este coloana 2 a lui A⁻¹, adică (7, 4, −2), iar cu c = e_1, produsul scalar alege prima ei componentă: α = 7 este elementul (1, 2) al inversei. Și pentru un singur element al lui A⁻¹ ajunge deci un sistem.',
        en: 'With b = e_2, x is column 2 of A⁻¹, that is (7, 4, −2), and with c = e_1 the dot product picks its first component: α = 7 is the entry (1, 2) of the inverse. So one system is enough also for a single entry of A⁻¹.',
      },
      valori: { A: [[0, 1, 2], [1, 0, 3], [4, -3, 8]], b: [0, 1, 0], c: [1, 0, 0] },
      final: 'gata',
    },
    {
      id: 'singulara',
      titlu: { ro: 'matrice singulară', en: 'singular matrix' },
      explicatie: {
        ro: 'Linia 2 este dublul liniei 1, deci A⁻¹ nu există și numărul cᵀA⁻¹b nu are sens. S_GPP ajunge la u_22 = 0 și se oprește la substituția înapoi, când ar trebui să împartă la el.',
        en: 'Row 2 is twice row 1, so A⁻¹ does not exist and the number cᵀA⁻¹b has no meaning. S_GPP reaches u_22 = 0 and stops in the back substitution, when it would have to divide by it.',
      },
      valori: { A: [[1, 2], [2, 4]], b: [1, 1], c: [1, 1] },
      final: 'eroare',
    },
  ],
  iesiri: ['α', 'x'],

  cost: { ro: '(4n³ + 9n² + 5n − 6)/6 ≈ 2n³/3 flopi, din care 2n − 1 pentru produsul scalar', en: '(4n³ + 9n² + 5n − 6)/6 ≈ 2n³/3 flops, of which 2n − 1 for the dot product' },
  estimare: ({ forme: { A: [n] } }) => (4 * n ** 3 + 9 * n ** 2 + 5 * n - 6) / 6,

  forma: '\\alpha = c^T A^{-1} b = c^T x, \\qquad A x = b',
  etape: [
    {
      linii: [1, 1],
      tex: 'A x = b',
      text: { ro: 'sistemul se rezolvă cu algoritmul S_GPP, iar soluția este x = A⁻¹b; S_GPP face eliminarea gaussiană cu pivotare parțială, apoi substituția înapoi', en: 'the system is solved with algorithm S_GPP, and the solution is x = A⁻¹b; S_GPP does Gaussian elimination with partial pivoting, then back substitution' },
      notiuni: ['sistem_liniar', 'calcul_inversa'],
    },
    {
      linii: [2, 2],
      tex: '\\alpha = c^T x',
      text: { ro: 'produsul scalar dintre c și soluție: n înmulțiri și n − 1 adunări', en: 'the dot product of c and the solution: n multiplications and n − 1 additions' },
      notiuni: ['produs_scalar'],
    },
  ],
  notiuni: ['identitate', 'nesingulara', 'eliminare', 'flop'],

  legaturi: [
    {
      cu: 'INV_GPP',
      fel: 'metoda',
      schimbare: {
        ro: 'Din A⁻¹ se află doar vectorul A⁻¹b, ca soluție a sistemului Ax = b, apoi se face produsul scalar cu c. INV_GPP formează toată matricea A⁻¹.',
        en: 'Only the vector A⁻¹b is found out of A⁻¹, as the solution of the system Ax = b, and then the dot product with c is taken. INV_GPP forms the whole matrix A⁻¹.',
      },
      castig: {
        ro: 'CAINVB face (4n³ + 9n² + 5n − 6)/6 ≈ 2n³/3 flopi, iar INV_GPP, ≈ 2n³, dar CAINVB dă un singur număr, nu A⁻¹. Cu inversa dată de INV_GPP și cu încă două produse, același α costă 2n³ + 2n − 1 flopi: la n = 8, 1039 față de 443.',
        en: 'CAINVB takes (4n³ + 9n² + 5n − 6)/6 ≈ 2n³/3 flops, and INV_GPP ≈ 2n³, but CAINVB gives a single number, not A⁻¹. With the inverse given by INV_GPP and two more products, the same α costs 2n³ + 2n − 1 flops: at n = 8, 1039 against 443.',
      },
    },
  ],

  // S_GPP lucreaza pe copii, deci A si b raman cele date
  ecuatie: { A: 'A', x: 'x', b: 'b' },

  numpy: ['alfa_np = c @ np.linalg.solve(A, b)', 'print("c @ np.linalg.solve(A, b) =", alfa_np)', dif('{α}', 'alfa_np')],
  verifica: (d) => {
    const [x, c] = [vector(d, 'x', 'stare').d, vector(d, 'c', 'intrari').d]
    const produse = c.map((v, i) => v * x[i])
    // fata de cei mai mari termeni ai sumei: cand ei se anuleaza, α poate fi oricat de mic fata de rotunjirile lor
    const marime = produse.reduce((s, v) => s + Math.abs(v), 0) || 1
    return [
      ...rezolvareDirecta(d),
      { text: { ro: '|α - cᵀx|, față de suma modulelor termenilor c_i x_i', en: '|α - cᵀx|, against the sum of the absolute values of the terms c_i x_i' }, fel: 'reziduu', valoare: Math.abs(d.scalari.α - produse.reduce((s, v) => s + v, 0)) / marime },
    ]
  },
  teste: {
    cost: { intrari: (n, r) => ({ A: gen.aleatoare(n, n, r), b: gen.vector(n, r), c: gen.vector(n, r) }), ordin: 3, exact: true },
    stricat: ['c^T x', 'b^T x'],
  },
}

export default fisa
