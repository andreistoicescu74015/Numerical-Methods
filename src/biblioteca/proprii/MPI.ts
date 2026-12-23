import { diferenta, matvec, norma2 } from '../../motor/numeric'
import { vectorDin } from '../../motor/valori'
import { matrice, PRAG, vector } from '../../motor/verificare'
import { dif, MAXITER } from '../comun'
import * as gen from '../generatoare'
import type { Algoritm } from '../tipuri'

const alg: Algoritm = {
  id: 'MPI',
  capitol: 'proprii',
  grup: 'putere',
  ordine: 20,
  fel: 'iterativ',
  notiuni: ['valoare_proprie', 'metoda_puterii', 'norma', 'produs_scalar', 'eliminare', 'pivot', 'substitutie', 'criteriu_oprire'],
  titlu: { ro: 'MPI, metoda puterii inverse', en: 'MPI, inverse power method' },
  nume: { ro: 'MPI', en: 'MPI' },
  descriere: {
    ro: 'Găsește un vector propriu al lui A pornind de la y, cu deplasarea Rayleigh: la fiecare iterație μ = yᵀAy este aproximarea unei valori proprii pe care o dă y, iar z se obține rezolvând sistemul (μI − A) z = y, în loc să se înmulțească y cu A ca la metoda puterii. Cum μ se apropie de o valoare proprie λ, matricea μI − A este aproape singulară și z crește mult pe direcția vectorului propriu al lui λ; după normare, y se aliniază cu el în câțiva pași. Sistemul se rezolvă cu eliminare gaussiană cu pivotare parțială și substituție înapoi, scrise desfășurat pe copia B = μI − A.',
    en: 'Finds an eigenvector of A starting from y, with the Rayleigh shift: at every iteration μ = yᵀAy is the eigenvalue approximation that y gives, and z is obtained by solving the system (μI − A) z = y, instead of multiplying y by A as in the power method. As μ approaches an eigenvalue λ, the matrix μI − A is nearly singular and z grows a lot along the eigenvector of λ; after normalization, y lines up with it in a few steps. The system is solved by Gaussian elimination with partial pivoting and back substitution, written out on the copy B = μI − A.',
  },
  origine: 'slide',
  curs: {
    ro: 'Curs V, slide-ul "Metoda puterii inverse", Algoritm MPI, rând cu rând: normarea, μ = yᵀAy, sistemul (μI_n − A) z = y, normarea lui z, e = |1 − |zᵀy||, y ← z. Pasul "se rezolvă sistemul" este scris desfășurat ca S_GPP, pe matricea B = μI − A și pe copia z a lui y, ca eliminarea să se vadă celulă cu celulă; liniile lui au comentariul %. Pe slide y se alege aleator; aici este o intrare. "tol > 1" de pe slide și testul i > maxiter sunt ca la MP. Exemplul este matricea companion de pe slide-ul "Exemple numerice MP/MPI", cu y⁰ = e₁ și toleranța 10⁻¹⁵: cartea cursului (tabelul 4.1, pagina 237) dă μ = 2.9411764705882, 3.0045159755566, 3.0000169808688, 3.0000000001717 și oprirea după 5 iterații, față de 23 la metoda puterii; aici ies aceleași numere. Ultima valoare din tabel, 3.0000000000000, este câtul Rayleigh al vectorului final, pe care pseudocodul nu îl mai calculează; îl calculează comparația din codul Python.',
    en: 'Course V, slide "Metoda puterii inverse", Algorithm MPI, line by line: the normalization, μ = yᵀAy, the system (μI_n − A) z = y, the normalization of z, e = |1 − |zᵀy||, y ← z. The step "solve the system" is written out as in S_GPP, on the matrix B = μI − A and on the copy z of y, so that the elimination shows cell by cell; its lines carry the % comment. On the slide y is chosen at random; here it is an input. The "tol > 1" of the slide and the test i > maxiter are as in MP. The example is the companion matrix on the slide "Exemple numerice MP/MPI", with y⁰ = e₁ and the tolerance 10⁻¹⁵: the book of the course (table 4.1, page 237) gives μ = 2.9411764705882, 3.0045159755566, 3.0000169808688, 3.0000000001717 and the stop after 5 iterations, against 23 for the power method; the same numbers come out here. The last value of the table, 3.0000000000000, is the Rayleigh quotient of the final vector, which the pseudocode no longer computes; the comparison in the Python code does.',
  },
  cost: { ro: '≈ 2n³/3 flopi pe iterație pentru eliminarea pe μI − A, plus ≈ 4n² pentru produsul Ay, aplicarea multiplicatorilor și substituție', en: '≈ 2n³/3 flops per iteration for the elimination on μI − A, plus ≈ 4n² for the product Ay, the multipliers and the substitution' },
  // numarat pe pseudocod: GPP n(n−1)(4n+1)/6, Ay 2n² − n, μ 2n − 1, diagonala n, z la eliminare
  // n(n − 1), UTRIS n², normarea 3n − 1, e 2n; inainte de bucla, normarea 3n − 1
  estimare: (x) => {
    const n = x.forme.A[0]
    return x.iteratii * ((n * (n - 1) * (4 * n + 1)) / 6 + 4 * n * n + 6 * n - 2) + 3 * n - 1
  },
  forma: '\\mu_k = (y^{(k-1)})^T A\\, y^{(k-1)}, \\qquad (\\mu_k I - A)\\, z = y^{(k-1)}, \\qquad y^{(k)} = \\dfrac{z}{\\|z\\|}',
  etape: [
    { linii: [1, 1], tex: 'y \\leftarrow y / \\|y\\|', text: { ro: 'vectorul de pornire se normează', en: 'the starting vector is normalized' } },
    { linii: [5, 6], tex: '\\mu = y^T A\\, y', text: { ro: 'câtul Rayleigh: aproximarea valorii proprii pe care o dă y', en: 'the Rayleigh quotient: the eigenvalue approximation that y gives' } },
    { linii: [7, 10], tex: 'B = \\mu I - A', text: { ro: 'matricea sistemului, într-o copie: A rămâne neschimbată', en: 'the matrix of the system, in a copy: A stays unchanged' } },
    {
      linii: [11, 27],
      tex: '(\\mu I - A)\\, z = y',
      text: { ro: 'sistemul se rezolvă ca în S_GPP: eliminare cu pivotare parțială pe B și pe z, apoi substituție înapoi; un pivot nul înseamnă că μ este exact o valoare proprie', en: 'the system is solved as in S_GPP: elimination with partial pivoting on B and on z, then back substitution; a zero pivot means that μ is exactly an eigenvalue' },
    },
    {
      linii: [28, 29],
      tex: 'z \\leftarrow \\dfrac{z}{\\|z\\|}, \\qquad e = \\bigl|1 - |z^T y|\\bigr|',
      text: { ro: 'z se normează, iar e arată cât s-a mai schimbat direcția față de y', en: 'z is normalized, and e shows how much the direction changed from y' },
    },
  ],
  practic: {
    ro: 'Cartea cursului (pagina 237) numește metoda puterii inverse cu deplasare Rayleigh cea mai bună cale de calcul al unui vector propriu: convergența este pătratică, ‖y⁽ᵏ⁺¹⁾ − γx₁‖ ≤ τ‖y⁽ᵏ⁾ − γx₁‖², iar valoarea proprie vine odată cu vectorul, ca valoarea finală a lui μ. Prețul este sistemul rezolvat la fiecare iterație, ≈ 2n³/3 flopi față de ≈ 2n² la metoda puterii; cartea notează că pentru eficiență A se aduce întâi la forma superior Hessenberg, unde sistemul costă ≈ n² operații în unitatea cărții (perechi înmulțire-adunare), adică ≈ 2n² flopi. Cu o deplasare μ constantă, cartea arată că metoda converge la vectorul propriu al valorii proprii celei mai apropiate de μ; cu deplasarea Rayleigh limita depinde de pornire și nu este neapărat valoarea dominantă. Aproape de convergență μI − A este aproape singulară și z iese foarte mare înainte de normare. Dacă μ nimerește exact o valoare proprie, sistemul este singular: un pivot iese 0 și algoritmul se oprește spunând asta (cele două linii "dacă … = 0 atunci stop" nu sunt pe slide, care nu tratează cazul). Se întâmplă fie când y este deja vectorul propriu, fie, rar, din coincidență la pornire, de exemplu pentru o matrice cu valori proprii întregi și un y cu yᵀAy/yᵀy întreg; atunci se pornește de la alt y.',
    en: 'The book of the course (page 237) calls the inverse power method with the Rayleigh shift the best way to compute an eigenvector: the convergence is quadratic, ‖y⁽ᵏ⁺¹⁾ − γx₁‖ ≤ τ‖y⁽ᵏ⁾ − γx₁‖², and the eigenvalue comes along with the vector, as the final value of μ. The price is the system solved at every iteration, ≈ 2n³/3 flops against ≈ 2n² for the power method; the book notes that for efficiency A is first brought to upper Hessenberg form, where the system costs ≈ n² operations in the unit of the book (multiply-add pairs), that is ≈ 2n² flops. With a constant shift μ, the book shows that the method converges to the eigenvector of the eigenvalue closest to μ; with the Rayleigh shift the limit depends on the start and is not necessarily the dominant eigenvalue. Near convergence μI − A is nearly singular and z comes out very large before normalization. If μ hits an eigenvalue exactly, the system is singular: a pivot comes out 0 and the algorithm stops saying so (the two lines "dacă … = 0 atunci stop" are not on the slide, which does not treat the case). This happens either when y is already the eigenvector or, rarely, by coincidence at the start, for instance for a matrix with integer eigenvalues and a y with yᵀAy/yᵀy an integer; then one starts from another y.',
  },
  iesiri: ['y', 'i'],
  numpy: [
    'mu = {y} @ A @ {y}',
    'print("mu = y^T A y =", mu)',
    'val = np.linalg.eigvals(A)',
    'print("np.linalg.eigvals(A) =", val)',
    '# fata de valoarea proprie cea mai apropiata de mu',
    dif('mu', 'val[np.argmin(np.abs(val - mu))]'),
  ],
  // doar asezarea: z este pe rand copia lui y, membrul drept transformat de eliminare si
  // solutia, iar y ramane cel initial, deci nicio ecuatie l nu se poate scrie cu numerele curente
  ecuatie: { A: 'B', x: 'z', b: 'y', tex: '(\\mu I - A)\\, z = y' },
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
  intrari: [
    {
      nume: 'A',
      tip: 'matrice',
      exemplu: [
        [2, 3, 2, -6],
        [1, 0, 0, 0],
        [0, 1, 0, 0],
        [0, 0, 1, 0],
      ],
      descriere: { ro: 'n × n', en: 'n × n' },
      natura: 'patrata',
      aleator: 'asemenea',
    },
    {
      nume: 'y',
      tip: 'vector',
      exemplu: [1, 0, 0, 0],
      descriere: { ro: 'lungime n, vectorul de pornire, nenul; de el depinde la ce vector propriu se ajunge', en: 'length n, the starting vector, nonzero; it decides which eigenvector is reached' },
      natura: 'pornireInversa',
      cu: 'A',
      dimensiune: ['A', 'linii'],
    },
    { nume: 'tol', tip: 'scalar', exemplu: 1e-15, descriere: { ro: 'toleranța pentru e, între 0 și 1', en: 'tolerance for e, between 0 and 1' }, natura: 'toleranta' },
    { nume: 'maxiter', tip: 'scalar', exemplu: 50, descriere: MAXITER, natura: 'iteratii' },
  ],
  vederi: 'deplasare',
  geometrie: 'putereInversa',
  perechi: ['MP'],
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
        text: { ro: '‖Ay - μy‖₂ / ‖A‖_F, cât de bine e y vector propriu, față de 4 tol / (1 - tol)', en: '‖Ay - μy‖₂ / ‖A‖_F, how well y is an eigenvector, against 4 tol / (1 - tol)' },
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
  },
}

export default alg
