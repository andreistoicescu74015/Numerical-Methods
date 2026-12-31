import { diferenta, matvec, norma2 } from '../../motor/numeric'
import { vectorDin } from '../../motor/valori'
import { matrice, PRAG, valoareDominanta, vector } from '../../motor/verificare'
import type { Sursa } from '../../surse'
import { dif, MAXITER } from '../comun'
import { matrice as tablou, vector as sir } from '../factori'
import type { Fisa } from '../fisa'
import * as gen from '../generatoare'

const CURS: Sursa = { doc: 'slide', curs: 'V', titlu: 'Metoda puterii' }
const EXEMPLE: Sursa = { doc: 'slide', curs: 'V', titlu: 'Exemple numerice MP/MPI' }

const fisa: Fisa = {
  id: 'MP',
  capitol: 'proprii',
  grup: 'putere',
  ordine: 10,
  fel: 'iterativ',
  problema: 'valoriProprii',
  titlu: { ro: 'MP, metoda puterii', en: 'MP, power method' },
  nume: { ro: 'MP', en: 'MP' },
  rezumat: { ro: 'un vector propriu al valorii proprii dominante', en: 'an eigenvector of the dominant eigenvalue' },
  descriere: {
    ro: 'Găsește un vector propriu al valorii proprii dominante: cea nenulă, cu modulul strict mai mare decât al oricărei valori proprii diferite de ea. Vectorul y se înmulțește repetat cu A și se normează, y ← Ay / ‖Ay‖. Dacă pornirea are o componentă pe direcția vectorilor proprii ai acestei valori, direcția lui y se apropie de a unuia dintre ei; când vectorii proprii ai lui A formează o bază, cu atât mai repede cu cât celelalte valori proprii au modulul mai mic față de al celei dominante. Iterația se oprește când doi vectori consecutivi au practic aceeași direcție: e = |1 − |zᵀy|| nu mai trece de tol.',
    en: 'Finds an eigenvector of the dominant eigenvalue: the nonzero one whose absolute value is strictly larger than that of every eigenvalue different from it. The vector y is repeatedly multiplied by A and normalized, y ← Ay / ‖Ay‖. If the start has a component along the eigenvectors of this value, the direction of y approaches that of one of them; when the eigenvectors of A form a basis, the faster the smaller the other eigenvalues are in absolute value compared with the dominant one. The iteration stops when two consecutive vectors have practically the same direction: e = |1 − |zᵀy|| no longer exceeds tol.',
  },
  precizie: {
    ro: 'Testul e ≤ tol spune că doi vectori consecutivi au aproape aceeași direcție, nu că y este aproape de un vector propriu. Când următoarea valoare proprie are modulul foarte aproape de al celei dominante sau când acesteia, dacă se repetă, îi lipsesc vectori proprii, rularea se poate încheia departe de orice vector propriu: pentru A = [1 0; 0 0.999], y = (1, 1) și tol = 10⁻⁶ se oprește după o iterație, la aproape 45° de (1, 0).',
    en: 'The test e ≤ tol says that two consecutive vectors have almost the same direction, not that y is close to an eigenvector. When the next eigenvalue is very close to the dominant one in absolute value, or when the dominant one repeats and lacks eigenvectors, the run can end far from every eigenvector: for A = [1 0; 0 0.999], y = (1, 1) and tol = 10⁻⁶ it stops after one iteration, almost 45° away from (1, 0).',
  },
  echivalent: [
    {
      apel: 'scipy.sparse.linalg.eigs(A, k=1)',
      diferenta: {
        ro: 'Întoarce și valoarea proprie, iar vectorul, tot de normă 1, este complex ca tip și poate avea semnul opus. Lucrează cu până la 20 de vectori deodată (metoda Arnoldi), nu doar cu ultimul, și cere n ≥ 3.',
        en: 'It also returns the eigenvalue, and the vector, again of norm 1, has a complex type and may have the opposite sign. It works with up to 20 vectors at once (the Arnoldi method), not only with the last one, and needs n ≥ 3.',
      },
    },
    {
      apel: 'numpy.linalg.eig(A)',
      diferenta: {
        ro: 'Întoarce toate valorile proprii, într-o ordine oarecare, și câte un vector propriu de normă 1 pentru fiecare, pe coloane; cel căutat este în coloana valorii cu modulul cel mai mare.',
        en: 'It returns all the eigenvalues, in no particular order, and an eigenvector of norm 1 for each of them, as columns; the one sought is in the column of the value with the largest absolute value.',
      },
    },
  ],

  surse: [{ ...CURS, ce: 'pseudocod' }],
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
      text: {
        ro: 'În curs, y se alege din Cⁿ, deși A este reală și oprirea folosește zᵀy; corect este din Rⁿ. Pentru vectori complecși, cosinusul unghiului dintre z și y cere zᴴy, cu elementele lui z conjugate.',
        en: 'In the course, y is chosen in Cⁿ, although A is real and the stop uses zᵀy; the correct choice is in Rⁿ. For complex vectors, the cosine of the angle between z and y needs zᴴy, with the entries of z conjugated.',
      },
      greseala: CURS,
    },
    {
      linii: [2, 2],
      text: {
        ro: 'În curs scrie "tol > 1"; corect este tol < 1: e pornește de la 1, deci cu tol ≥ 1 bucla nu s-ar executa niciodată.',
        en: 'The course writes "tol > 1"; the correct condition is tol < 1: e starts from 1, so with tol ≥ 1 the loop would never run.',
      },
      greseala: CURS,
    },
    {
      linii: [2, 2],
      text: {
        ro: 'În cartea cursului, toleranța metodei puterii este tot "tol > 1"; corect este tol < 1, cum scrie ea la metoda puterii inverse.',
        en: 'In the course book, the tolerance of the power method is again "tol > 1"; the correct condition is tol < 1, as it writes at the inverse power method.',
      },
      greseala: { doc: 'carte', loc: 'Algoritmul 4.1' },
    },
    {
      linii: [3, 3],
      text: {
        ro: 'Mesajul și oprirea sunt o singură instrucțiune; în curs sunt două. Testul i > maxiter este cel din curs și lasă să treacă maxiter + 1 iterații.',
        en: 'The message and the stop are a single instruction; in the course they are two. The test i > maxiter is the one of the course and lets maxiter + 1 iterations through.',
      },
    },
    {
      text: {
        ro: 'În curs, coloana metodei puterii din tabelul șirului yᵀAy este decalată cu o iterație: la k = 1 stă 3.148148148148148, valoarea de la k = 2, iar la k = 22, cea de la k = 23. La k = 1 valoarea corectă este 3.2.',
        en: 'In the course, the column of the power method in the table of the sequence yᵀAy is shifted by one iteration: at k = 1 stands 3.148148148148148, the value of k = 2, and at k = 22, that of k = 23. At k = 1 the correct value is 3.2.',
      },
      greseala: EXEMPLE,
    },
    {
      text: {
        ro: 'În tabelul din cartea cursului, valoarea lui e la iterația 8 a metodei puterii este 0.0000014882055; corect este 0.0000014282055.',
        en: 'In the table of the course book, the value of e at iteration 8 of the power method is 0.0000014882055; the correct one is 0.0000014282055.',
      },
      greseala: { doc: 'carte', loc: 'Tabelul 4.1' },
    },
  ],

  sursa: `y ← y / ‖y‖; i ← 0; e ← 1
cât timp e > tol
    dacă i > maxiter atunci stop 'nu a convers în maxiter iterații'
    z ← A y
    z ← z / ‖z‖
    e ← |1 - |z^T y||
    y ← z; i ← i + 1`,
  variabile: {
    y: { ro: 'aproximarea curentă a vectorului propriu, de normă 1; la sfârșit, rezultatul', en: 'the current approximation of the eigenvector, of norm 1; at the end, the result' },
    z: { ro: 'aproximarea următoare: Ay, apoi același vector adus la norma 1', en: 'the next approximation: Ay, then the same vector scaled to norm 1' },
    e: { ro: 'cât s-a schimbat direcția la ultima iterație: 1 minus modulul cosinusului dintre z și y, deci 0 când direcția a rămas aceeași', en: 'how much the direction changed in the last iteration: 1 minus the absolute value of the cosine between z and y, so 0 when the direction stayed the same' },
    i: { ro: 'câte iterații s-au făcut', en: 'how many iterations were done' },
  },

  intrari: [
    {
      nume: 'A',
      tip: 'matrice',
      descriere: { ro: 'n × n', en: 'n × n' },
      ipoteze: [
        { natura: 'cuValoareDominanta', sursa: CURS },
        // Ipoteza demonstratiei din curs, nu si a convergentei: cand vectorii proprii nu formeaza o baza, sirul tinde
        // tot la un vector propriu al valorii dominante. Daca ei ii lipsesc vectori proprii, unghiul scade doar ca 1/k.
        { text: { ro: 'cu vectorii proprii care formează o bază', en: 'with eigenvectors that form a basis' }, suficienta: true, sursa: CURS },
      ],
      aleator: 'asemenea',
    },
    {
      nume: 'y',
      tip: 'vector',
      descriere: { ro: 'lungime n, vectorul de pornire', en: 'length n, the starting vector' },
      ipoteze: [{ natura: 'pornire', sursa: CURS }],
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
        ro: 'Valorile proprii sunt 3, −1 ± i și 1, cu modulele 3, √2, √2 și 1, deci |λ₂/λ₁| = √2/3 ≈ 0.47. Pornind din e₁, metoda ajunge sub toleranța 10⁻¹⁵ după 23 de iterații, iar yᵀAy trece prin 2, 3.2, 3.148, 2.892 și se apropie de 3.',
        en: 'The eigenvalues are 3, −1 ± i and 1, with the absolute values 3, √2, √2 and 1, so |λ₂/λ₁| = √2/3 ≈ 0.47. Starting from e₁, the method gets below the tolerance 10⁻¹⁵ after 23 iterations, and yᵀAy goes through 2, 3.2, 3.148, 2.892 and approaches 3.',
      },
      valori: { A: [[2, 3, 2, -6], [1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0]], y: [1, 0, 0, 0], tol: 1e-15, maxiter: 50 },
      sursa: EXEMPLE,
      final: 'gata',
    },
    {
      id: 'in-plan',
      titlu: { ro: 'doi pe doi: y se rotește spre (1, 1)', en: 'two by two: y turns towards (1, 1)' },
      explicatie: {
        ro: 'Valorile proprii sunt 3 și 1, cu vectorii proprii (1, 1) și (1, −1). La fiecare iterație y se rotește spre (1, 1), iar tangenta unghiului rămas scade de trei ori, cât raportul 3/1: 1, 1/3, 1/9 și așa mai departe. După 7 iterații e ajunge sub 10⁻⁶.',
        en: 'The eigenvalues are 3 and 1, with the eigenvectors (1, 1) and (1, −1). At every iteration y turns towards (1, 1), and the tangent of the remaining angle shrinks three times, as the ratio 3/1: 1, 1/3, 1/9 and so on. After 7 iterations e gets below 10⁻⁶.',
      },
      valori: { A: [[2, 1], [1, 2]], y: [1, 0], tol: 1e-6, maxiter: 50 },
      final: 'gata',
    },
    {
      id: 'raport-aproape-1',
      titlu: { ro: 'valori proprii apropiate: oprire departe de rezultat', en: 'close eigenvalues: a stop far from the result' },
      explicatie: {
        ro: 'Valorile proprii sunt 1 și 0.999, iar y = (1, 1) are componente egale pe vectorii lor proprii, (1, 0) și (0, 1). O iterație rotește y cu mai puțin de 0.03°, deci e = 1.25 · 10⁻⁷ este deja sub tol, iar rularea se termină cu y la 44.97° de (1, 0), fără niciun semnal.',
        en: 'The eigenvalues are 1 and 0.999, and y = (1, 1) has equal components along their eigenvectors, (1, 0) and (0, 1). One iteration turns y by less than 0.03°, so e = 1.25 · 10⁻⁷ is already below tol, and the run ends with y at 44.97° from (1, 0), with no signal.',
      },
      valori: { A: [[1, 0], [0, 0.999]], y: [1, 1], tol: 1e-6, maxiter: 50 },
      final: 'gata',
    },
    {
      id: 'fara-dominanta',
      titlu: { ro: 'fără valoare proprie dominantă', en: 'no dominant eigenvalue' },
      explicatie: {
        ro: 'Valorile proprii 1 și −1 au același modul, deci niciuna nu este dominantă. y sare între (1, 0) și (0, 1), e rămâne 1 și bucla se oprește la maxiter: șirul nu converge.',
        en: 'The eigenvalues 1 and −1 have the same absolute value, so neither is dominant. y jumps between (1, 0) and (0, 1), e stays 1 and the loop stops at maxiter: the sequence does not converge.',
      },
      valori: { A: [[0, 1], [1, 0]], y: [1, 0], tol: 1e-6, maxiter: 20 },
      final: 'stop',
    },
    {
      id: 'dominanta-defectiva',
      titlu: { ro: 'valoare dominantă fără destui vectori proprii', en: 'dominant eigenvalue with too few eigenvectors' },
      explicatie: {
        ro: 'Valoarea proprie 2 se repetă, dar toți vectorii ei proprii sunt pe o singură direcție, (1, 0): vectorii proprii ai lui A nu formează o bază. După k iterații y are direcția (1 + k/2, 1), deci unghiul rămas scade doar ca 2/k, nu de același număr de ori la fiecare iterație. Rularea se termină după 37 de iterații, la 2.9° de (1, 0), cu yᵀAy = 2.051 în loc de 2.',
        en: 'The eigenvalue 2 repeats, but all its eigenvectors are along a single direction, (1, 0): the eigenvectors of A do not form a basis. After k iterations y has the direction (1 + k/2, 1), so the remaining angle decreases only like 2/k, not by the same factor at every iteration. The run ends after 37 iterations, at 2.9° from (1, 0), with yᵀAy = 2.051 instead of 2.',
      },
      valori: { A: [[2, 1], [0, 2]], y: [1, 1], tol: 1e-6, maxiter: 50 },
      final: 'gata',
    },
    {
      id: 'pornire-gresita',
      titlu: { ro: 'pornire fără componentă dominantă', en: 'start with no dominant component' },
      explicatie: {
        ro: 'y = (1, −1) este chiar vectorul propriu al valorii proprii 1, deci, scris în baza vectorilor proprii, are coeficientul γ₁ = 0 pe cel dominant, (1, 0). Ay = y, iar metoda se oprește imediat, fără niciun semnal, pe un vector propriu care nu este al valorii dominante 2.',
        en: 'y = (1, −1) is the eigenvector of the eigenvalue 1 itself, so, written in the basis of the eigenvectors, it has the coefficient γ₁ = 0 on the dominant one, (1, 0). Ay = y, and the method stops at once, with no signal, on an eigenvector that is not the one of the dominant eigenvalue 2.',
      },
      valori: { A: [[2, 1], [0, 1]], y: [1, -1], tol: 1e-6, maxiter: 20 },
      final: 'gata',
    },
  ],
  iesiri: ['y', 'i'],

  cost: { ro: '≈ 2n² flopi pe iterație', en: '≈ 2n² flops per iteration' },
  estimare: (x) => 2 * x.iteratii * x.forme.A[0] ** 2,

  forma: 'y^{(k)} = \\dfrac{A\\, y^{(k-1)}}{\\|A\\, y^{(k-1)}\\|}, \\qquad e_k = \\left|1 - |(y^{(k)})^T y^{(k-1)}|\\right|',
  etape: [
    { linii: [1, 1], tex: 'y \\leftarrow y / \\|y\\|', text: { ro: 'vectorul de pornire se normează', en: 'the starting vector is normalized' }, notiuni: ['norma'] },
    {
      linii: [4, 5],
      tex: 'z = \\dfrac{A y}{\\|A y\\|}',
      text: { ro: 'o iterație: un produs matrice-vector și o normare', en: 'one iteration: a matrix-vector product and a normalization' },
      notiuni: ['metoda_puterii', 'matvec'],
    },
    {
      linii: [6, 7],
      tex: 'e = \\bigl|1 - |z^T y|\\bigr|, \\qquad y \\leftarrow z',
      text: {
        ro: 'z și y au norma 1, deci zᵀy este cosinusul unghiului dintre ei; e arată cât s-a mai schimbat direcția, apoi z ia locul lui y',
        en: 'z and y have norm 1, so zᵀy is the cosine of the angle between them; e shows how much the direction still changed, then z takes the place of y',
      },
      notiuni: ['produs_scalar', 'criteriu_oprire'],
    },
  ],
  notiuni: ['valoare_proprie', 'convergenta_liniara'],

  // relatia cu MPI este scrisa in fisa lui
  legaturi: [],

  invariant: {
    sursa: CURS,
    tex: ({ completi: k }) => {
      const putere = k === 1 ? 'A\\, ' : `A^{${k}} `
      return k === 0 ? 'y^{(0)} = y / \\|y\\|' : `y^{(${k})} = ${putere}y^{(0)} / \\|${putere}y^{(0)}\\|`
    },
    text: ({ completi: k }) =>
      k === 0
        ? { ro: 'y este vectorul de pornire, adus la norma 1.', en: 'y is the starting vector, scaled to norm 1.' }
        : k === 1
          ? {
              ro: 'După prima iterație, y are norma 1 și direcția vectorului de pornire înmulțit cu A: împărțirea la normă nu schimbă direcția.',
              en: 'After the first iteration, y has norm 1 and the direction of the starting vector multiplied by A: the division by the norm does not change the direction.',
            }
          : {
              ro: `După iterația ${k}, y are norma 1 și direcția vectorului de pornire înmulțit cu puterea ${k} a lui A: împărțirile la normă nu schimbă direcția.`,
              en: `After iteration ${k}, y has norm 1 and the direction of the starting vector multiplied by the power ${k} of A: the divisions by the norm do not change the direction.`,
            },
    seMentine: {
      text: {
        ro: 'După iterația k, y are direcția vectorului de pornire înmulțit cu puterea k a lui A. Linia z ← A y îl mai înmulțește o dată cu A, deci z are direcția dată de puterea k + 1, iar împărțirea la ‖z‖ îi aduce norma la 1 fără să îi schimbe direcția.',
        en: 'After iteration k, y has the direction of the starting vector multiplied by the power k of A. The line z ← A y multiplies it by A once more, so z has the direction given by the power k + 1, and the division by ‖z‖ brings its norm to 1 without changing its direction.',
      },
      formula: 'A\\, \\dfrac{A^k y^{(0)}}{\\|A^k y^{(0)}\\|} = \\dfrac{A^{k+1} y^{(0)}}{\\|A^k y^{(0)}\\|}',
    },
    // Fiecare iteratie se verifica separat: A y⁽ʲ⁻¹⁾ trebuie sa fie lungimea ei ori y⁽ʲ⁾, deci y⁽ʲ⁾ are si norma 1. Puterea
    // lui A aplicata direct pe pornire ar da alta directie cand rotunjirile aduc in y o componenta care nu era in el,
    // deci ar arata ca gresita o rulare corecta cu putine cifre.
    abatere: (m) => {
      const A = tablou(m.intrari, 'A')
      // y de la intrare, apoi normat, apoi dupa fiecare iteratie
      const drum = m.drum('y').slice(1, m.completi + 2)
      let ab = Math.abs(norma2(drum[0]) - 1)
      for (let j = 1; j < drum.length; j++) {
        const Ay = matvec(A, vectorDin(drum[j - 1])).d
        const lungime = norma2(Ay)
        ab = Math.max(ab, norma2(Ay.map((x, i) => x - lungime * drum[j][i])) / (norma2(A.d) || 1))
      }
      return ab
    },
  },
  urmarite: [
    {
      nume: 'y^T A y',
      text: {
        ro: 'câtul Rayleigh al vectorului curent: aproximarea valorii proprii dominante, pe care algoritmul nu o calculează',
        en: 'the Rayleigh quotient of the current vector: the approximation of the dominant eigenvalue, which the algorithm does not compute',
      },
      sursa: EXEMPLE,
      // inainte de prima normare y nu are norma 1, iar vectorul nul nu are cat Rayleigh
      valoare: (m) => {
        const y = sir(m.stare, 'y')
        const Ay = matvec(tablou(m.intrari, 'A'), y)
        const yy = y.d.reduce((s, x) => s + x * x, 0)
        return yy === 0 ? null : y.d.reduce((s, x, i) => s + x * Ay.d[i], 0) / yy
      },
    },
  ],

  numpy: [
    'lam = {y} @ A @ {y}',
    'print("lambda = y^T A y =", lam)',
    'val = np.linalg.eigvals(A)',
    'print("np.linalg.eigvals(A) =", val)',
    dif('abs(lam)', 'np.max(np.abs(val))'),
  ],
  verifica: (d) => {
    const A = matrice(d, 'A', 'intrari')
    const y = vector(d, 'y', 'stare')
    const Ay = matvec(A, y)
    const lambda = y.d.reduce((s, v, k) => s + v * Ay.d[k], 0)
    const tol = typeof d.intrari.tol === 'number' ? d.intrari.tol : PRAG
    const dominanta = valoareDominanta(A)
    return [
      { text: { ro: 'λ = yᵀAy, câtul Rayleigh al lui y', en: 'λ = yᵀAy, the Rayleigh quotient of y' }, fel: 'valoare', valoare: lambda, precis: true },
      // distanta pana la raspunsul adevarat: depinde si de matrice, nu numai de tol, deci niciun prag nu e bun pentru
      // toate; lipseste cand nu exista o valoare dominanta sau cand cea separata nu se poate afla destul de precis
      ...(dominanta === null
        ? []
        : [
            {
              text: {
                ro: '|λ| față de cea mai mare valoare proprie în modul, aflată separat cu metoda puterii și iterația inversă cu deplasare Rayleigh: abaterea relativă; când y se apropie de un vector propriu al ei, scade odată cu tol (ca tol pentru A simetrică, ca √tol pentru celelalte matrice cu o bază de vectori proprii)',
                en: '|λ| against the largest eigenvalue in absolute value, found separately with the power method and inverse iteration with the Rayleigh shift: the relative gap; when y approaches an eigenvector of it, the gap shrinks with tol (like tol for a symmetric A, like √tol for the other matrices with a basis of eigenvectors)',
              },
              fel: 'eroare' as const,
              valoare: Math.abs(Math.abs(lambda) - Math.abs(dominanta)) / Math.abs(dominanta),
            },
          ]),
      { text: { ro: 'e = |1 - |zᵀy|| la oprire, față de tol', en: 'e = |1 - |zᵀy|| at the stop, against tol' }, fel: 'reziduu', valoare: d.scalari.e ?? Number.NaN, prag: tol },
      {
        text: { ro: '‖Ay - λy‖₂ / ‖A‖_F, cât de bine e y vector propriu, față de √(2 tol)', en: '‖Ay - λy‖₂ / ‖A‖_F, how well y is an eigenvector, against √(2 tol)' },
        fel: 'reziduu',
        valoare: norma2(diferenta(Ay, vectorDin(y.d.map((v) => lambda * v)))) / (norma2(A.d) || 1),
        // y = Ap / ‖Ap‖ cu p iteratul dinainte, deci ‖Ay - λy‖ ≤ ‖A‖ sin θ, cu θ unghiul dintre p si
        // y; e = 1 - cos θ ≤ tol da sin θ ≤ √(2 tol). (n + 2) ε este eroarea de rotunjire a lui e, cu ε
        // precizia aritmeticii in care s-a rulat: 10^(1 - t) la t cifre, ca la `pragCifre`.
        prag: Math.sqrt(2 * (tol + (A.n + 2) * (d.cifre ? 10 ** (1 - d.cifre) : Number.EPSILON))),
      },
    ]
  },
  teste: {
    cost: { intrari: (n, r) => ({ A: gen.cuSpectru([5, 2, ...Array.from({ length: n - 2 }, (_, k) => 1 / (k + 1))], r), y: gen.vector(n, r), tol: 1e-10, maxiter: 500 }), ordin: 2 },
    // "z ← A y + y" nu ar fi buna: A si A + I au aceiasi vectori proprii, deci reziduurile raman mici
    stricat: ['z / ‖z‖', 'z / ‖y‖'],
  },
}

export default fisa
