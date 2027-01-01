// Câte valori proprii au cel mai mare modul și dacă este vreuna reală, judecat pe polinomul caracteristic. Un polinom este
// aici lista coeficienților lui, întregi (BigInt), de la cel al puterii celei mai mari.
import { ROTUNJIRI } from './_comun'
import { caIntregi, cmmdc } from './_exact'

type Polinom = bigint[]

// Câte valori proprii diferite au cel mai mare modul: 'una', care este atunci reală și dominantă; 'maiMulte', o pereche
// complexă; 'egale', tot mai multe, dar între ele și una reală, cu exact același modul, ca r și -r; 'nule', când toate
// valorile proprii sunt 0; 'nesigur', când dubla precizie nu poate hotărî.
export type Spectru = 'una' | 'maiMulte' | 'egale' | 'nule' | 'nesigur'

// det(xI - A), pentru A cu elemente întregi (Faddeev-Leverrier); împărțirile sunt exacte
function caracteristic(A: bigint[][]): Polinom {
  const c: Polinom = [1n]
  for (let M = A, k = 1; ; k++) {
    c.push(-M.reduce((s, l, i) => s + l[i], 0n) / BigInt(k))
    if (k === A.length) return c
    const B = M.map((l, i) => l.map((x, j) => (i === j ? x + c[k] : x)))
    M = A.map((l) => B[0].map((_, j) => l.reduce((s, x, i) => s + x * B[i][j], 0n)))
  }
}

// câtul și restul împărțirii lui p · q_0ᵏ la q, k = grad p - grad q + 1, cu care coeficienții ies întregi
function imparte(p: Polinom, q: Polinom): [Polinom, Polinom] {
  const cat: Polinom = []
  let r = p
  while (r.length >= q.length) {
    const f = r[0]
    cat.forEach((x, i) => (cat[i] = x * q[0]))
    cat.push(f)
    r = r.map((x, i) => x * q[0] - (q[i] ?? 0n) * f).slice(1)
  }
  return [cat, r]
}
// Cel mai mare divizor comun al lui p, cu primul coeficient 1, și q, grad q ≤ grad p, prin șirul subrezultanților:
// restul fiecărei împărțiri se împarte exact la un număr știut, deci coeficienții nu cresc peste măsură.
function divizorComun(p: Polinom, q: Polinom): Polinom {
  let [g, h] = [1n, 1n]
  for (;;) {
    const d = BigInt(p.length - q.length)
    const rest = imparte(p, q)[1]
    const i = rest.findIndex((x) => x !== 0n)
    if (i < 0) return q.map((x) => x / q[0])
    if (i === rest.length - 1) return [1n]
    ;[p, q] = [q, rest.slice(i).map((x) => x / (g * h ** d))]
    g = p[0]
    h = d ? g ** d / h ** (d - 1n) : h
  }
}
// p fără rădăcinile pe care le are și q
function faraCele(p: Polinom, q: Polinom): Polinom {
  const d = p.length > q.length ? divizorComun(p, q) : divizorComun(q, p)
  return d.length > 1 ? faraCele(imparte(p, d)[0], q) : p
}
const derivata = (p: Polinom): Polinom => p.slice(0, -1).map((x, i) => x * BigInt(p.length - 1 - i))
// rădăcinile lui p, fiecare o singură dată
const distincte = (p: Polinom): Polinom => imparte(p, divizorComun(p, derivata(p)))[0]

// Σ rᵏ pe rădăcinile r ale lui p (primul coeficient 1), k = 1 : cate, din identitățile lui Newton; și înapoi
function sume(p: Polinom, cate: number): bigint[] {
  const s: bigint[] = []
  for (let k = 1; k <= cate; k++) s.push(-s.reduce((t, x, i) => t + x * (p[k - 1 - i] ?? 0n), BigInt(k) * (p[k] ?? 0n)))
  return s
}
function dinSume(s: bigint[]): Polinom {
  const p: Polinom = [1n]
  for (let k = 1; k <= s.length; k++) p.push(-p.reduce((t, x, i) => t + x * s[k - 1 - i], 0n) / BigInt(k))
  return p
}
// polinoamele cu rădăcinile -r_i, r_i² și r_i r_j, i < j, unde r sunt rădăcinile lui p
const opuse = (p: Polinom): Polinom => p.map((x, k) => (k % 2 ? -x : x))
const patrate = (p: Polinom): Polinom => dinSume(sume(p, 2 * (p.length - 1)).filter((_, i) => i % 2))
function produse(p: Polinom): Polinom {
  const m = p.length - 1
  const s = sume(p, m * (m - 1))
  return dinSume(Array.from({ length: (m * (m - 1)) / 2 }, (_, k) => (s[k] ** 2n - s[2 * k + 1]) / 2n))
}

const modul = (x: bigint): bigint => (x < 0n ? -x : x)
const biti = (x: bigint): number => modul(x).toString(2).length
// un număr b cu toate rădăcinile lui p de modul sub 2ᵇ
const margine = (p: Polinom): number => 1 + Math.max(0, ...p.slice(1).map((x, i) => Math.ceil(biti(x) / (i + 1))))

// Fie ρ cel mai mare modul al unei rădăcini a lui E sau a polinoamelor din S, când ρ este el însuși o rădăcină: 1 dacă
// este numai a lui E, -1 dacă este numai din S. Intervalul (jos, sus] în care este ρ se înjumătățește. Un punct mutat în
// originea axei lasă, dacă este cel puțin ρ, toate rădăcinile cu partea reală cel mult 0, deci toți coeficienții cel
// puțin 0; dacă este sub ρ, lasă o rădăcină pozitivă, deci și un coeficient negativ. Când doar una dintre părți are un
// coeficient negativ, ρ este a ei. 0: după `pasi` înjumătățiri tot nu se vede.
function alCuiEste(E: Polinom, S: Polinom[], pasi: number): number {
  let toate = [E, ...S]
  const b = Math.max(...toate.map(margine))
  toate = toate.map((p) => p.map((x, i) => x << BigInt(b * (p.length - 1 - i))))
  for (let k = 0; k < pasi; ) {
    toate = toate.map((p) => p.map((x, i) => x << BigInt(i)))
    const mutate = toate.map((p) => {
      const t = [...p]
      for (let i = t.length - 1; i > 0; i--) for (let j = 1; j <= i; j++) t[j] += t[j - 1]
      return t
    })
    const [negE, ...neg] = mutate.map((p) => p.some((x) => x < 0n))
    const negS = neg.includes(true)
    if (negE !== negS) return negE ? 1 : -1
    if (negE) toate = mutate
    // de la prima oară când `jos` nu mai este 0, lungimea intervalului este cel mult jos / 2ᵏ
    if (negE || k > 0) k++
  }
  return 0
}

// Pentru rădăcinile r ale lui p, ρ² = max |r|² este rădăcina lui E, cu rădăcinile r², sau a unuia din S, cu rădăcinile
// r_i r_j și -r_i r_j, i < j. Când o singură rădăcină r are modulul ρ, ea este reală, r² = ρ², iar toate produsele au
// modulul mai mic. Când sunt mai multe, două dintre ele sunt r și conjugata ei, cu produsul ρ², sau r și -r, cu
// produsul -ρ². Deci răspunsul este 'una' exact când ρ² nu este o rădăcină din S.
const cuSemn = (p: Polinom): Polinom[] => [p, opuse(p)]
const alCuiEsteRo = (p: Polinom, pasi: number): number => alCuiEste(patrate(p), cuSemn(produse(p)), pasi)

function judeca(c: Polinom, pasi: number): Spectru {
  const p = [...c]
  while (p.at(-1) === 0n) p.pop()
  if (p.length === 1) return 'nule'
  const r = alCuiEsteRo(p, PASI)
  if (r) return r > 0 ? 'una' : 'maiMulte'
  // ρ² poate fi și a lui E, și din S: o rădăcină multiplă se ia o singură dată, iar cele comune rămân doar în S
  const q = distincte(p)
  const S = cuSemn(produse(q))
  const din = alCuiEste(S.reduce(faraCele, patrate(q)), S, pasi)
  return din > 0 ? 'una' : din < 0 ? 'egale' : 'nesigur'
}

// după atâtea înjumătățiri, două module care diferă cu mai mult de 10⁻¹⁴ din ele sunt deosebite
const PASI = 45

// La fiecare schimbare, pagina întreabă de mai multe ori despre aceeași matrice, iar la zecimale judecata ține câteva
// milisecunde la ordinul 8 și peste două secunde la ordinul 20: ultimul răspuns se păstrează.
let ultima: { matrice: string; raspuns: Spectru } | undefined
export function spectru(A: number[][]): Spectru {
  const matrice = A.join(';')
  if (ultima?.matrice !== matrice) ultima = { matrice, raspuns: calculeaza(A) }
  return ultima.raspuns
}

// Polinomul caracteristic al lui A înmulțite cu un număr pozitiv, ca elementele să fie întregi: Z, fără el când matricea
// scrisă și cea păstrată sunt aceeași
function cuIntregi(A: number[][]): { c: Polinom; Z?: bigint[][] } {
  // întregi sau zecimale care se păstrează exact, ca 0.5 și 0.375
  const f = [1, 1024].find((x) => A.every((l) => l.every((a) => Number.isSafeInteger(a * x))))
  if (f) return { c: caracteristic(A.map((l) => l.map((a) => BigInt(a * f)))) }
  // altfel, elementele cu 60 de cifre binare
  const doi = 2 ** Math.floor(Math.log2(Math.max(...A.flat().map(Math.abs))))
  const Z = A.map((l) => l.map((a) => BigInt(Math.round((a / doi) * 2 ** 60))))
  return { c: caracteristic(Z), Z }
}

function calculeaza(A: number[][]): Spectru {
  const n = A.length
  const { c, Z } = cuIntregi(A)
  if (!Z) return judeca(c, Infinity)
  // Când fiecare element se schimbă cu cel mult 2⁻⁵⁰ din el, coeficientul c_k se schimbă cu cel mult n C(n, k) Rᵏ 2⁻⁵⁰,
  // unde R este cea mai mare sumă a modulelor de pe o linie.
  const R = Z.map((l) => l.reduce((s, x) => s + modul(x), 0n)).reduce((a, b) => (a > b ? a : b))
  let binom = 1n
  const schimbare = c.map((_, k) => {
    if (k === 0) return 0n
    binom = (binom * BigInt(n - k + 1)) / BigInt(k)
    return ((BigInt(n) * binom * R ** BigInt(k)) >> 50n) + 1n
  })
  const v = judeca(c, PASI)
  if (v !== 'nule' && c.every((x, k) => k === 0 || modul(x) <= schimbare[k])) return 'nesigur'
  // Că toate sunt 0 și o egalitate exactă vin din structura matricei, ca urma 0 la [0.6 0.8; 0.8 -0.6], nu din rotunjiri.
  // Se confirmă pe elementele întregi, pentru că unul foarte mic față de celelalte nu are nicio cifră din cele 60.
  if (v !== 'una' && v !== 'maiMulte') return judeca(caracteristic(caIntregi(A)), PASI) === v ? v : 'nesigur'
  // Răspunsul este sigur când rămâne același cu toți coeficienții la capătul schimbării lor care ridică sau coboară
  // cel mai mult polinomul, pe amândouă jumătățile axei reale: acolo s-ar uni sau s-ar despărți două valori apropiate.
  // Când valoarea dominantă își schimbă semnul, ea a trecut pe lângă una de același modul și de semn opus.
  const semn = (p: Polinom) => (v === 'una' ? alCuiEste(p, [opuse(p)], PASI) : 0)
  const capete = [1n, -1n].flatMap((s) => [1n, -1n].map((t) => c.map((x, k) => x + s * t ** BigInt(k) * schimbare[k])))
  return capete.every((p) => alCuiEsteRo(p, PASI) === (v === 'una' ? 1 : -1) && semn(p) === semn(c)) ? v : 'nesigur'
}

// Are p, cu primul coeficient pozitiv, o rădăcină reală cel puțin 0? Da, când p(0) ≤ 0. Altfel răspunde șirul lui Sturm: p,
// derivata lui, apoi, de fiecare dată, restul împărțirii ultimelor două, cu semnul schimbat. De la 0 la infinit, numărul
// schimbărilor de semn din șir scade exact cu câte rădăcini diferite are p între ele.
function areRadacinaPozitiva(p: Polinom): boolean {
  if (p[p.length - 1] <= 0n) return true
  const sir = [p]
  for (let q = derivata(p); q.length; ) {
    const [ultim, impartiri] = [sir[sir.length - 1], sir[sir.length - 1].length - q.length + 1]
    sir.push(q)
    // `imparte` dă restul înmulțit cu q_0 la puterea numărului de împărțiri, care poate fi negativ
    const rest = imparte(ultim, q)[1].map((x) => (q[0] < 0n && impartiri % 2 ? x : -x))
    const i = rest.findIndex((x) => x !== 0n)
    const d = rest.reduce(cmmdc, 0n)
    q = i < 0 ? [] : rest.slice(i).map((x) => x / d)
  }
  const schimbari = (semne: bigint[]) => semne.filter((x) => x !== 0n).filter((x, i, l) => i > 0 && (x < 0n) !== (l[i - 1] < 0n)).length
  return schimbari(sir.map((q) => q[q.length - 1])) > schimbari(sir.map((q) => q[0]))
}

// Cu cât se pot schimba coeficienții polinomului caracteristic al lui Z când fiecare element se schimbă cu cel mult 2⁻⁵⁰
// din el. Coeficientul c_k este, până la semn, suma minorilor principali de ordin k, iar un minor nu depășește produsul
// normelor euclidiene ale liniilor lui (inegalitatea lui Hadamard). Cu liniile schimbate pe rând, un minor se schimbă cu cel
// mult k 2⁻⁵⁰ din produsul acesta. La norma fiecărei linii se adună cât să acopere și rotunjirea elementelor la întregi.
function catSeSchimba(Z: bigint[][]): bigint[] {
  let sume = [1n]
  for (const l of Z) {
    const norma = BigInt(Math.ceil(Math.hypot(...l.map(Number)))) + (BigInt(Z.length) << 50n)
    // sumele produselor de câte k norme
    sume = [...sume, 0n].map((x, k) => x + (k ? sume[k - 1] * norma : 0n))
  }
  return sume.map((x, k) => (k ? ((BigInt(k) * x) >> 50n) + 1n : 0n))
}

// Are A, de ordin par, o valoare proprie reală? La un ordin impar are mereu. Polinomul caracteristic de grad par este
// pozitiv departe de 0, deci are o rădăcină reală exact când coboară undeva până la 0. Răspunsul este sigur când rămâne
// același cu polinomul ridicat sau coborât, pe fiecare jumătate a axei, cât îl pot schimba rotunjirile; altfel, null.
export function areValoareReala(A: number[][]): boolean | null {
  let { c, Z } = cuIntregi(A)
  let mutare = Z && catSeSchimba(Z)
  if (mutare) {
    // Coeficienții au mii de cifre binare la ordinul 20, mult peste cele schimbate de rotunjiri. Se păstrează cele de
    // deasupra, cu rădăcinile împărțite la 2ᵇ, iar ce se taie, sub o unitate, trece la mutare.
    const [b, cifre] = [margine(c), BigInt(64 + A.length * biti(BigInt(A.length)))]
    const scurt = (x: bigint, k: number) => (x << cifre) >> BigInt(b * k)
    mutare = mutare.map((x, k) => (k ? scurt(x, k) + 2n : 0n))
    c = c.map(scurt)
  }
  const areMutat = (s: bigint) => [1n, -1n].some((t) => areRadacinaPozitiva(c.map((x, k) => t ** BigInt(k) * x + s * (mutare?.[k] ?? 0n))))
  return areMutat(1n) ? true : areMutat(-1n) ? null : false
}

// Cea mai mică și cea mai mare valoare proprie a lui A simetrice. O rotație Jacobi face 0 elementele (p, q) și (q, p) și
// micșorează suma pătratelor celor din afara diagonalei; după câteva treceri, pe diagonală sunt valorile proprii.
function capeteleSpectrului(A: number[][]): [number, number] {
  const S = A.map((l) => [...l])
  const neglijabil = 1e-17 * Math.max(...A.flat().map(Math.abs))
  for (let trecere = 0, roteste = true; roteste && trecere < 50; trecere++) {
    roteste = false
    for (let p = 0; p < S.length; p++)
      for (let q = p + 1; q < S.length; q++) {
        if (Math.abs(S[p][q]) <= neglijabil) continue
        roteste = true
        const r = (S[q][q] - S[p][p]) / (2 * S[p][q])
        const t = (r < 0 ? -1 : 1) / (Math.abs(r) + Math.hypot(r, 1))
        const c = 1 / Math.hypot(t, 1)
        for (const l of S) [l[p], l[q]] = [c * (l[p] - t * l[q]), c * (t * l[p] + l[q])]
        for (let k = 0; k < S.length; k++) [S[p][k], S[q][k]] = [c * (S[p][k] - t * S[q][k]), c * (t * S[p][k] + S[q][k])]
        S[p][q] = S[q][p] = 0
      }
  }
  const valori = S.map((l, i) => l[i])
  return [Math.min(...valori), Math.max(...valori)]
}

// A simetrică are sigur o valoare proprie dominantă când capetele spectrului nu sunt opuse: valorile ei proprii sunt reale,
// deci două diferite au același modul doar ca λ și -λ. Două apropiate, de același semn, nu contează: cea mai mare este
// dominantă și dacă sunt egale. Schimbarea elementelor cu câteva rotunjiri mută fiecare capăt cu cel mult atâtea rotunjiri din
// ‖A‖; pragul lasă loc și rotunjirilor din rotații.
export function capeteNeopuse(A: number[][]): boolean {
  const [jos, sus] = capeteleSpectrului(A)
  return Math.abs(jos + sus) > 16 * A.length * ROTUNJIRI * Math.hypot(...A.flat())
}

// Polinomul m de cel mai mic grad, cu primul coeficient 1, pentru care m(A)y = 0: linia j este [Aʲy | e_j], din care se
// scad cele dinainte, până când prima parte iese 0.
function anulator(A: bigint[][], y: bigint[]): Polinom {
  const n = A.length
  const linii: bigint[][] = []
  for (let v = y; ; v = A.map((l) => l.reduce((s, x, i) => s + x * v[i], 0n))) {
    let l = [...v, ...Array.from({ length: n + 1 }, (_, k) => (k === linii.length ? 1n : 0n))]
    for (const sus of linii) {
      const p = sus.findIndex((x) => x !== 0n)
      l = l.map((x, k) => x * sus[p] - l[p] * sus[k])
    }
    const d = l.reduce(cmmdc, 0n)
    l = l.map((x) => x / d)
    if (l.every((x, k) => k >= n || x === 0n)) {
      const m = l.slice(n, n + linii.length + 1).reverse()
      return m.map((x) => x / m[0])
    }
    linii.push(l)
  }
}

// Vectorul nenul y nu are nicio componentă pentru valoarea proprie dominantă λ a lui A (care trebuie să existe): λ nu
// este o rădăcină a lui m, deci este una dintre cele pe care polinomul caracteristic le are în plus.
export function faraComponentaDominanta(A: number[][], y: number[]): boolean {
  const Z = caIntregi(A)
  const m = anulator(Z, caIntregi([y])[0])
  const inPlus = faraCele(caracteristic(Z), m)
  return inPlus.length > 1 && alCuiEste(patrate(inPlus), [patrate(m)], Infinity) > 0
}
