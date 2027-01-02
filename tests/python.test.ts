import { spawnSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { aleatoare, definitiiDin, intrariDinDefinitii } from '../src/intrari'
import { BIBLIOTECA, algoritm } from '../src/biblioteca'
import { urma, type Intrari } from '../src/motor/interpretor'
import { parseaza } from '../src/motor/parser'
import { emitePython, type OptiuniPython } from '../src/motor/python'
import { linii } from '../src/motor/valori'
import { estePatrata, type Natura } from '../src/natura'
import { deCalcul, generator, SURSA as SURSA_CU_APELURI } from './ajutor'
import fixturi from './fixturi'

const RADACINA = join(__dirname, '..')

// testul care ruleaza fisierele generate se sare cand nu exista Python cu NumPy
const faraPython = spawnSync('python', ['-c', 'import numpy'], { encoding: 'utf8' }).status !== 0

// ce tipareste ca JSON un cod care foloseste python/verifica_export.py si primeste `date` ca argument
function python(cod: string, date: unknown): unknown {
  const rez = spawnSync('python', ['-c', cod, JSON.stringify(date)], { encoding: 'utf8', cwd: join(RADACINA, 'python') })
  expect(rez.status, rez.stderr).toBe(0)
  return JSON.parse(rez.stdout)
}

type Valoare = number | number[] | number[][]

const tipDin = (v: Valoare): 'matrice' | 'vector' | 'scalar' => (typeof v === 'number' ? 'scalar' : Array.isArray(v[0]) ? 'matrice' : 'vector')

// ca in aplicatie: n este numarul de linii doar cand algoritmul din biblioteca cere o matrice patrata
function optiuni(nume: string, intrari: Intrari, iesiri?: string[]): OptiuniPython {
  const alg = algoritm(nume)
  const patrata = estePatrata(alg?.intrari.find((i) => i.tip === 'matrice')?.natura)
  return { nume, intrari: Object.entries(intrari).map(([n, v]) => ({ nume: n, tip: tipDin(v) })), iesiri, patrata, exemplu: intrari, numpy: alg?.numpy }
}

// intrarile de o anumita natura ale unui algoritm din biblioteca: tolerantele, numarul maxim de iteratii
const cuNatura = (id: string, natura: Natura): string[] => (algoritm(id)?.intrari ?? []).filter((i) => i.natura === natura).map((i) => i.nume)

function emite(id: string): string {
  const alg = algoritm(id)!
  return emitePython(parseaza(alg.sursa), optiuni(alg.id, Object.fromEntries(alg.intrari.map((i) => [i.nume, i.exemplu])), alg.iesiri)).cod
}

// Programe scrise de mana, ca traducerea sa fie incercata si in afara bibliotecii: atribuiri pe
// blocuri, argmax oarecare, pozitii pastrate in scalari si in tablouri, sume in conditii, bucle
// cu pas, produse intre tablouri.
// `asteptat`: rezultatele cerute, cand nu sunt cele ale interpretorului; `neunice`, ca in `Teste`.
const PROPRII: { nume: string; sursa: string; intrari: Intrari; iesiri?: string[]; asteptat?: Record<string, unknown>; neunice?: string[] }[] = [
  {
    nume: 'rezolvare_cu_apeluri',
    sursa: SURSA_CU_APELURI,
    intrari: { A: [[1, 2, 1], [2, 1, 2], [1, 1, 2]], b: [4, 5, 4] },
    iesiri: ['x'],
  },
  {
    // p vine de la GPP ca pozitii, apoi programul scrie in el o valoare: in Python trece la valori
    nume: 'apel_pozitii_scrise',
    sursa: '[U, p] ← GPP(A)\np_1 ← 1\nd ← b\npentru k = 1 : n-1\n    d_k ↔ d_{p_k}',
    intrari: { A: [[0.01, 1, 1], [1, 2, 0], [2, 0, 1]], b: [4, 5, 4] },
    iesiri: ['d', 'p'],
  },
  {
    // argumentul este o expresie, calculata de apelant
    nume: 'apel_cu_expresie',
    sursa: 'x ← UTRIS(U, b - A x)',
    intrari: { U: [[2, 1, -1], [0, 3, 2], [0, 0, 4]], A: [[1, 2, 1], [2, 1, 2], [1, 1, 2]], b: [4, 5, 4], x: [1, 1, 1] },
    iesiri: ['x'],
  },
  {
    // SQR intoarce x si r; cu o singura tinta se ia prima iesire, ca in interpretor
    nume: 'apel_cu_o_tinta',
    sursa: 'x0 ← SQR(A, b)\nc ← b\nc_1 ← c_1 + 1\nx ← SQR(A, c)\nh ← A(1, :) x - A(1, :) x0',
    intrari: { A: [[1, 0], [0, 1], [1, 1], [1, -1]], b: [1, 3, 3, -1] },
  },
  {
    nume: 'eliminare_pe_linii',
    sursa: `pentru k = 1 : n-1
    pentru i = k+1 : n
        c ← a_ik / a_kk
        A(i, k:n) ← A(i, k:n) - c A(k, k:n)`,
    intrari: { A: [[2, 1, 1], [4, 3, 3], [8, 7, 9]] },
  },
  {
    nume: 'pozitii',
    sursa: `fie q[n]
pentru k = 1 : n
    j ← argmax_{i=1:n} (x_i - k)^2
    q_k ← j
s ← 0
pentru k = 1 : n
    s ← s + k q_k`,
    intrari: { x: [3, 1, 4, 1.5] },
    iesiri: ['q', 's', 'j'],
  },
  {
    nume: 'conditie_cu_suma',
    sursa: `t ← 0; k ← 0
cât timp Σ_{i=1}^{n} x_i^2 > 1
    x ← x / 2
    k ← k + 1
v ← max_{i=1:n} |x_i|
pentru i = n : -2 : 1
    t ← t + x_i`,
    intrari: { x: [3, -4, 1, 2, 5] },
    iesiri: ['x', 'k', 'v', 't'],
  },
  {
    nume: 'produse',
    sursa: `C ← A B
D ← A^T A
w ← A^T y
P ← y y^T
s ← y^T A x
G ← A B - 2 P`,
    intrari: { A: [[1, 2], [0, 1], [3, -1]], B: [[1, 0, 2], [2, 1, 0]], x: [1, -2], y: [2, 0.5, -1] },
    iesiri: ['C', 'D', 'w', 'P', 's', 'G'],
  },
  {
    nume: 'permutare_data',
    sursa: `pentru k = 1 : n
    b_k ↔ b_{p_k}
z ← b(2:n)`,
    intrari: { b: [10, 20, 30, 40], p: [2, 3, 4, 4] },
    iesiri: ['b', 'z'],
  },
  {
    // un tablou de pozitii copiat, folosit ca indice si apoi ca valoare
    nume: 'tablou_de_pozitii',
    sursa: `fie p[n]
pentru k = 1 : n
    p_k ← argmax_{i=k:n} x_i
q ← p
s ← 0
pentru k = 1 : n
    s ← s + x_{q_k}
w ← 2 p
fie t[n]
t ← x
q(1:2) ← t(3:4)
dacă p_1 = 3 atunci v ← p_2 + 0.5
altfel v ← 0`,
    intrari: { x: [1, 3, 4, 2] },
    iesiri: ['p', 'q', 's', 'w', 'v'],
  },
  // Cazurile de mai jos au dat candva rezultate gresite in Python fara nicio eroare.
  {
    // un contor de bucla scris intr-un tablou nu il face tablou de pozitii: valorile lui se impart apoi
    nume: 'contor_in_tablou',
    sursa: `fie b[n]
pentru i = 1 : n
    b_i ← i
pentru i = 1 : n
    b_i ← b_i / a_ii
fie t[n]
pentru i = 1 : n
    t_i ← i
t ← h t
pentru i = 1 : n
    a_ii ← i
y ← A b`,
    intrari: { A: [[2, 1], [1, 4]], h: 0.5 },
    iesiri: ['b', 't', 'A', 'y'],
  },
  {
    // un scalar care primeste o pozitie si apoi o valoare oarecare; o variabila de bucla atribuita dupa bucla
    nume: 'pozitie_apoi_valoare',
    sursa: `j ← argmax_{i=1:n} |x_i|
j ← x_j / 3
t ← 0
pentru k = 1 : n
    t ← t + x_k
k ← t / 4`,
    intrari: { x: [1, 4, 5] },
    iesiri: ['j', 't', 'k'],
  },
  {
    // x(1:i-2) este gol la i = 1 si la i = 2; in NumPy un capat negativ ar numara de la sfarsit
    nume: 'felie_goala',
    sursa: `pentru i = 1 : n
    A(i, 1:i-2) ← 0
s ← 0
pentru i = 1 : n
    s ← s + ‖x(1:i-2)‖`,
    intrari: { A: [[1, 1, 1, 1], [1, 1, 1, 1], [1, 1, 1, 1], [1, 1, 1, 1]], x: [3, 4, 12, 1] },
    iesiri: ['A', 's'],
  },
  {
    // in Python * si @ au aceeasi prioritate: parantezele din pseudocod trebuie pastrate
    nume: 'produse_cu_paranteze',
    sursa: `β ← (u^T u) / 2
x ← x - u * (u^T x) / β
w ← y * (y^T x)
d ← 1 - (2 - (3 - β))`,
    intrari: { u: [1, 2, 2], x: [3, 1, 2], y: [1, 2, 0.5] },
    iesiri: ['x', 'w', 'β', 'd'],
  },
  {
    nume: 'forma_schimbata',
    sursa: `A ← A^T
fie C[3,2]
C ← B D`,
    intrari: { A: [[1, 2], [3, 4], [5, 6]], B: [[1, 0, 2], [0, 1, 1]], D: [[1, 2, 3], [4, 5, 6], [7, 8, 9]] },
    iesiri: ['A', 'C'],
  },
  {
    // variabila sumei poarta numele unui scalar al programului, al buclei in care sta sau al unei bucle citite dupa
    nume: 'suma_cu_nume_luat',
    sursa: `s ← 0
pentru i = 1 : n
    s ← s + x_i
t ← Σ_{s=1}^{n} x_s x_s
fie c[n]
pentru i = 1 : n
    c_i ← Σ_{i=i}^{n} x_i
u ← Σ_{i=1}^{2} x_i
v ← i
p ← Σ_{i=1}^{n} (x_i > 2)`,
    intrari: { x: [1, 2, 3, 4] },
    iesiri: ['s', 't', 'c', 'u', 'v', 'p'],
  },
  {
    // o comparatie folosita ca valoare da 1 sau 0: se aduna, se scade si se neaga ca un numar
    nume: 'comparatii_ca_valori',
    sursa: `c ← (x_1 > 0) + (x_2 > 0)
d ← (x_1 > 0) - (x_2 > 0)
e ← -(x_1 > 0)`,
    intrari: { x: [1, 1] },
    iesiri: ['c', 'd', 'e'],
  },
  {
    // scalari cu expresii in nume: p_{k-1} si p_{k+1} sunt nume diferite
    nume: 'nume_cu_expresii',
    sursa: `p_{k-1} ← 1
p_k ← 3
p_{k+1} ← 3 p_k - p_{k-1}
t ← p_{k+1} + p_{k-1}
class ← 2
lambda ← class + t`,
    intrari: {},
    iesiri: ['t', 'class', 'lambda'],
  },
  {
    // al doilea indice al interschimbarii se citeste inainte de prima scriere
    nume: 'schimb_prin_el_insusi',
    sursa: `pentru k = 1 : n
    p_k ↔ p_{p_k}`,
    intrari: { p: [2, 3, 1] },
    iesiri: ['p'],
  },
  {
    nume: 'transpusa_de_pozitii',
    sursa: `fie p[n]
pentru k = 1 : n
    p_k ← argmax_{i=k:n} x_i
q ← 2 p^T
t ← p^T x
z ← p^T
fie r[n]
pentru k = 1 : n-1
    r_k ← argmax_{i=k:n} x_i`,
    intrari: { x: [1, 3, 4, 2] },
    iesiri: ['p', 'q', 't', 'z', 'r'],
  },
  {
    // scalari reali dati la intrare, scrisi in elementele unui tablou, singuri sau cu un numar intreg adunat;
    // r si q sunt folositi doar in capatul unui argmax, deci sunt intregi
    nume: 'scalari_reali_dati',
    sursa: `fie d[n], j[n], p[n]
pentru i = 1 : n
    d_i ← μ - x_i
    c_i ← μ + 1
c_1 ← μ
pentru i = 1 : n
    j_i ← argmax_{k=1:r} |x_k|
    p_i ← argmax_{k=1:q} (x_k - μ)^2
t ← x_{j_1} + x_{p_1}`,
    intrari: { x: [1, 4, 5], c: [0, 0, 0], μ: 2.5, r: 2, q: 3 },
    iesiri: ['d', 'c', 'j', 'p', 't'],
  },
  {
    // un scalar dat care e si variabila de bucla; capete de bucla si indici care nu sunt sigur intregi
    nume: 'capete_si_scalari_dati',
    sursa: `t ← 2 k
pentru k = 1 : n
    t ← t + x_k
h ← n / 2
pentru i = 1 : h
    t ← t + x_i
mij ← (2 + n) / 2
t ← t + x_{mij}
r ← √n
pentru i = 1 : r
    t ← t + 1`,
    intrari: { x: [1, 2, 3, 4], k: 3 },
    iesiri: ['t'],
  },
  {
    // litera mica a unui scalar (i, m, k) nu se confunda cu matricea cu litera mare, iar m_11 ramane M(1, 1)
    nume: 'litere_mari',
    sursa: `fie I[n,n]
I(i, i) ← 1, i = 1 : n
fie d[n]
d_k ← K(k, k), k = 1 : n
t ← m_11 + m_22
pentru i = 1 : m
    t ← t + M(i, 1)
dacă n > 0 atunci
    L peste M
t ← t + l_12
la ← linii(M(1, :)); ca ← coloane(M(1, :)); cd ← coloane(d); ld ← linii(d)`,
    intrari: { M: [[1, 2], [3, 4]], K: [[5, 6], [7, 8]] },
    iesiri: ['I', 'd', 't', 'la', 'ca', 'cd', 'ld'],
  },
  {
    // atribuiri care nu incap in 79 de coloane: pe blocuri, un apel, o norma Frobenius, un termen de suma
    nume: 'linii_lungi',
    sursa: `fie γ[3]
pentru k = 1 : 2
    γ_{k+1} ← v(k+1:n)^T v(k+1:n)
    A(k+1:m, k+1:n) ← A(k+1:m, k+1:n) - (A(k+1:m, k+1:n) v(k+1:n)) (v(k+1:n)^T / γ_{k+1})
C ← A(1:n, 1:n)
x ← UTRIS(C(1:n, 1:n)^T C(1:n, 1:n) + 2 C(1:n, 1:n), v(1:n) - 3 b(1:n) / (1 + ‖v(1:n)‖))
δ ← 1 / (1 + ‖C(1:n, 1:n)^T C(1:n, 1:n) - 2 C(1:n, 1:n)‖_F) + (v(1:n)^T b(1:n)) / (2 + ‖b(1:n)‖)
s ← Σ_{i=1}^{n} (c_ii^2 - v_i b_i) / (1 + |c_ii| + |v_i| + |b_i| + |c_{i,1}| + |c_{1,i}|)
dacă s ≠ s atunci stop 'mesajul unui stop ramane intreg, si cand are semnul = in el: s = NaN'`,
    intrari: { A: [[4, 1, 2], [1, 5, 1], [0, 2, 6], [1, 1, 1]], v: [1, 2, 2], b: [1, -1, 3] },
    iesiri: ['A', 'x', 'δ', 's'],
  },
  {
    // z se citeste in bucla inainte de locul unde i se da o valoare
    nume: 'tablou_folosit_inainte',
    sursa: `s ← 0
pentru k = 1 : 3
    dacă k > 1 atunci s ← s + z^T y
    z ← A y`,
    intrari: { A: [[2, 1], [1, 3]], y: [1, -1] },
    iesiri: ['s', 'z'],
  },
  {
    nume: 'numar_folosit_ca_indice',
    sursa: `q ← min(m, n) - 1
fie d[q + 1]
pentru i = 1 : q + 1
    d_i ← a_ii
t ← d_q + a_{q, q+1}
A(:, 1) ← 0
A(1, 2:n) ← d`,
    intrari: { A: [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]] },
    iesiri: ['d', 't', 'q', 'A'],
  },
  {
    // o directie de norma 1 este unica pana la semn: cea asteptata este cealalta, la fel de corecta
    nume: 'iesire_neunica',
    sursa: 'v ← z / ‖z‖\nc ← ‖v‖',
    intrari: { z: [3, 4] },
    iesiri: ['v', 'c'],
    asteptat: { v: [-0.6, -0.8], c: 1 },
    neunice: ['v'],
  },
]

// Programe in care un calcul nu are ca rezultat un numar finit, iar valoarea infinita nu ajunge in rezultat.
const OPRITE: { nume: string; sursa: string; intrari: Intrari }[] = [
  { nume: 'depasire_la_norma', sursa: 't ← 1 / ‖x‖', intrari: { x: [1e200, 1e200] } },
  { nume: 'depasire_la_produs', sursa: 'y ← A x\nt ← 1 / y_1', intrari: { A: [[1e200, 0], [0, 1]], x: [1e200, 1] } },
  { nume: 'depasire_la_suma', sursa: 't ← 1 / Σ_{i=1}^{n} x_i^2', intrari: { x: [1e200, 1] } },
  { nume: 'depasire_intre_scalari', sursa: 't ← 1 / (c c)', intrari: { c: 1e200 } },
  { nume: 'depasire_dupa_copiere', sursa: 'd ← c\nt ← 1 / (d d)', intrari: { c: 1e200 } },
  { nume: 'impartire_la_zero', sursa: 't ← 1 / (x_1 / x_2)', intrari: { x: [1, 0] } },
  { nume: 'zero_pe_zero', sursa: 't ← min(1, x_1 / x_2)', intrari: { x: [0, 0] } },
  { nume: 'radical_din_negativ', sursa: 'dacă √x_1 > 0 atunci t ← 1\naltfel t ← 0', intrari: { x: [-1] } },
]

describe('codul Python emis din pseudocod', () => {
  it('G: NumPy, indici de la 0, copia de lucru și rezultatul', () => {
    const cod = emite('G')
    expect(cod).toContain('import numpy as np\n\n\n# o impartire la 0, o depasire sau un rezultat nedefinit opreste functia\n@np.errstate(divide="raise", over="raise", invalid="raise")\ndef G(A):')
    // despre depasirea unei norme se spune doar unde este o norma; cu apeluri, fiecare functie are decoratorul, explicat o data
    const NORMA = '# la o norma, depasirea se vede de la NumPy 2.3\n@np.errstate'
    expect(cod).not.toContain(NORMA)
    expect(emite('MP')).toContain(NORMA)
    const cuApeluri = emite('S_LU')
    expect(cuApeluri.match(/^@np\.errstate\(.*\)\ndef \w+/gm)!.map((l) => l.split('def ')[1])).toEqual(['LU', 'LTRIS', 'UTRIS', 'S_LU'])
    expect(cuApeluri.split('opreste functia')).toHaveLength(2)
    // explicatia sta chiar deasupra decoratorului, dupa pozitiile lui GPP; randul despre norma, la functia care are una
    const comentarii = emitePython(parseaza('[U, p] ← GPP(A)\nr ← ‖b‖'), { nume: 'f', intrari: [{ nume: 'A', tip: 'matrice' }, { nume: 'b', tip: 'vector' }] }).cod.match(/^(?:#.*\n)+(?=@np)/gm)
    expect(comentarii).toEqual(['# GPP: p: pozitii numarate de la 0\n# o impartire la 0, o depasire sau un rezultat nedefinit opreste functia\n', '# la o norma, depasirea se vede de la NumPy 2.3\n'])
    expect(cod).toContain('    A = np.array(A, dtype=float)')
    expect(cod).toContain('    n = A.shape[0]')
    expect(cod).toContain('    for k in range(n - 1):')
    expect(cod).toContain('        for i in range(k + 1, n):\n            A[i, k] = A[i, k] / A[k, k]')
    expect(cod).toContain('                A[i, j] = A[i, j] - A[i, k] * A[k, j]')
    expect(cod).toContain('    return A\n')
    expect(cod).not.toContain('mn.runtime')
  })

  it('QR: declarații, normă pe felie, sgn din curs, vectorul Householder citit din A, suma scoasă în buclă și nume fără litere grecești', () => {
    const cod = emite('QR')
    expect(cod).toContain('    m, n = A.shape')
    expect(cod).toContain('    # U peste A: se citesc si se scriu in A')
    expect(cod).toContain('    s = min(m - 1, n)')
    expect(cod).toContain('    beta = np.zeros(s)')
    expect(cod).toContain('        sigma = np.linalg.norm(A[k:m, k])')
    expect(cod).toContain('def sgn(x):')
    expect(cod).toContain('    return 1.0 if x >= 0 else -1.0')
    expect(cod).toContain('        if sigma != 0:\n            sigma = sgn(A[k, k]) * sigma')
    expect(cod).toContain('            for i in range(k, m):\n                A[i, k] = A[i, k] / sigma\n            beta[k] = 1 + A[k, k]\n            A[k, k] = beta[k]')
    expect(cod).toContain('                suma = 0\n                for i in range(k, m):\n                    suma = suma + A[i, k] * A[i, j]\n                nu = suma / beta[k]')
    expect(cod).toContain('            A[k, k] = -sigma')
    expect(cod).toContain('    return A, beta\n')
  })

  it('MP: produs matrice-vector, produs scalar, cât timp, stop', () => {
    const cod = emite('MP')
    expect(cod).toContain('    y = y / np.linalg.norm(y)')
    expect(cod).toContain('    while e > tol:')
    expect(cod).toContain('        z = A @ y')
    expect(cod).toContain('        e = abs(1 - abs(z @ y))')
    expect(cod).toContain('            raise RuntimeError("nu a convers în maxiter iterații")')
    expect(cod).toContain('    return y, i\n')
  })

  it('S_GPP: argmax pe felie, pozițiile de la 0 în p, interschimbarea și bucla descrescătoare', () => {
    const cod = emite('S_GPP')
    expect(cod).toContain('    p = np.zeros(n - 1, dtype=int)')
    expect(cod).toContain('        i_k = k + np.argmax(np.abs(A[k:n, k]))')
    expect(cod).toContain('        p[k] = i_k')
    expect(cod).toContain('            A[k, j], A[i_k, j] = A[i_k, j], A[k, j]')
    expect(cod).toContain('        b[k], b[p[k]] = b[p[k]], b[k]')
    expect(cod).toContain('    x = b.copy()')
    expect(cod).toContain('    for i in range(n - 1, -1, -1):')
    expect(cod).toContain('    return x\n')
  })

  it('GPP spune în antet că p ține poziții de la 0', () => {
    const alg = algoritm('GPP')!
    const r = emitePython(parseaza(alg.sursa), optiuni(alg.id, { A: [[1, 2], [3, 4]] }, alg.iesiri))
    expect(r.indici).toEqual(['p'])
    expect(r.cod).toContain('# p: pozitii numarate de la 0')
  })

  it('SQR: a_kk ținut deoparte cât se aplică reflectorul, felia b(n+1:m) și cele două rezultate', () => {
    const cod = emite('SQR')
    expect(cod).toContain('        t = A[k, k]\n        A[k, k] = beta[k]')
    expect(cod).toContain('        A[k, k] = t\n    x = np.zeros(n)')
    expect(cod).toContain('        x[k] = (b[k] - suma) / A[k, k]')
    expect(cod).toContain('    r = np.linalg.norm(b[n:m])')
    expect(cod).toContain('    return x, r\n')
  })

  it('Kaczmarz: linia matricei ca vector și proiecția', () => {
    const cod = emite('KACZMARZ')
    expect(cod).toContain('            alpha = (A[i, :] @ x - b[i]) / np.linalg.norm(A[i, :]) ** 2')
    expect(cod).toContain('            x = x - alpha * A[i, :]')
  })

  it('fișierul se încheie cu exemplul din vizualizator: datele, apelul și câte un print pe rezultat', () => {
    expect(emite('G')).toContain('\n\nif __name__ == "__main__":\n    # exemplul din vizualizator\n    A = np.array([[1, 2, 1], [2, 1, 2], [1, 1, 2]])\n    A_rez = G(A)\n    print("A_rez =", A_rez, sep="\\n")\n')
    expect(emite('JACOBI')).toContain('    A = np.array([[2, 1], [5, 7]])\n    b = np.array([11, 13])\n    x = np.array([1, 1])\n    tol = 0.001\n    maxiter = 100\n    x_rez, k = JACOBI(A, b, x, tol, maxiter)\n    print("x_rez =", x_rez)\n    print("k =", k)\n')
    // comparatia cu NumPy: aceeasi problema rezolvata de functia standard, pe intrarile ramase neschimbate
    expect(emite('JACOBI')).toContain('    # comparatia cu NumPy\n    x_np = np.linalg.solve(A, b)\n    print("np.linalg.solve =", x_np)\n    print("diferenta maxima fata de NumPy:", np.max(np.abs(x_rez - x_np)))\n')
    expect(emite('QR')).toContain('    R = np.triu(A_rez)[: min(A.shape)]\n')
    expect(emite('RFG')).toContain('    x_rez, beta = RFG(x, k)\n    print("x_rez =", x_rez)\n    print("beta =", beta)\n')
    // fara valori (textul intrarilor are greseli), fisierul are doar functia
    const alg = algoritm('G')!
    expect(emitePython(parseaza(alg.sursa), { nume: 'G', intrari: [{ nume: 'A', tip: 'matrice' }], iesiri: alg.iesiri }).cod).not.toContain('__main__')
    expect(emitePython(parseaza('t ← 2 c'), { nume: 'dublu', intrari: [{ nume: 'c', tip: 'scalar' }], exemplu: { c: 1e-7 } }).cod).toContain('    c = 1e-7\n    t = dublu(c)\n    print("t =", t)\n')
  })

  it('n este numărul de linii doar când algoritmul cere o matrice pătrată; altfel numărul de coloane, ca în interpretor', () => {
    expect(emite('UTRIS')).toContain('    n = U.shape[0]')
    expect(emite('KACZMARZ')).toContain('    m = A.shape[0]')
    // un program propriu rulat pe un exemplu patrat trebuie sa ramana corect pe o matrice dreptunghiulara
    const r = emitePython(parseaza('s ← 0\npentru j = 1 : n\n    s ← s + a_1j'), { nume: 'prima_linie', intrari: [{ nume: 'A', tip: 'matrice' }], exemplu: { A: [[1, 2], [3, 4]] } })
    expect(r.cod).toContain('    n = A.shape[1]')
  })

  it('suma din Crout are acumulatorul "suma", nu un nume apropiat de indicele s; RFG spune că k se dă numărat de la 1', () => {
    expect(emite('LU')).toContain('            suma = 0\n            for s in range(k):\n                suma = suma + A[i, s] * A[s, k]\n            A[i, k] = A[i, k] - suma')
    expect(emite('JACOBI')).toContain('            y[i] = (b[i] - suma - suma1) / A[i, i]')
    expect(emite('RFG')).toContain('    # k este un indice numarat de la 1, ca in pseudocod; in NumPy: k - 1\n    k = int(k)\n')
  })

  it('nicio linie din codul generat pentru bibliotecă nu trece de 79 de coloane, în afară de datele exemplului', () => {
    for (const alg of BIBLIOTECA) {
      const functia = emite(alg.id).split('if __name__')[0]
      for (const linie of functia.split('\n')) expect(linie.length, `${alg.id}: ${linie}`).toBeLessThanOrEqual(79)
    }
  })

  it('o atribuire mai lungă de 79 de coloane se rupe înaintea unui operator sau după o virgulă, între paranteze; un mesaj rămâne întreg', () => {
    const p = PROPRII.find((x) => x.nume === 'linii_lungi')!
    const cod = emitePython(parseaza(p.sursa), optiuni(p.nume, p.intrari, p.iesiri)).cod.split('if __name__')[0]
    expect(cod).toContain(`
        A[k + 1:m, k + 1:n] = (
            A[k + 1:m, k + 1:n]
            - np.outer(A[k + 1:m, k + 1:n] @ v[k + 1:n],
                v[k + 1:n] / gamma[k + 1])
        )
`)
    // un apel are deja parantezele: argumentele trec pe liniile lor
    expect(cod).toContain(`
    x = UTRIS(
        C[:n, :n].T @ C[:n, :n] + 2 * C[:n, :n],
        v[:n] - 3 * b[:n] / (1 + np.linalg.norm(v[:n]))
    )
`)
    expect(cod.split('\n').filter((l) => l.length > 79)).toEqual(['        raise RuntimeError("mesajul unui stop ramane intreg, si cand are semnul = in el: s = NaN")'])
  })

  it('un scalar dat se face întreg doar când este folosit ca indice, nu când valoarea lui se scrie într-un tablou', () => {
    const p = PROPRII.find((x) => x.nume === 'scalari_reali_dati')!
    const cod = emitePython(parseaza(p.sursa), optiuni(p.nume, p.intrari, p.iesiri)).cod
    expect(cod).not.toContain('int(mu)')
    expect(cod).toContain('        c[i] = mu + 1\n')
    expect(cod).toContain('    r = int(r)\n')
    expect(cod).toContain('    q = int(q)\n')
    expect(cod).toContain('np.argmax(np.abs(x[:max(r, 0)]))')
  })

  it('un scalar dat care intră în calcule devine număr NumPy, ca o depășire să dea eroare; unul citit doar în comparații sau ca indice, nu', () => {
    const antet = (sursa: string) => emitePython(parseaza(sursa), { nume: 'p', intrari: [{ nume: 'x', tip: 'vector' }, { nume: 'c', tip: 'scalar' }] }).cod
    const NUMPY = '    c = np.float64(c)  # altfel o depasire ar da inf, fara eroare\n'
    for (const s of ['t ← c c', 't ← x_1 - |c|', 't ← c', 't ← max(c, 1)', 't ← Σ_{i=1}^{n} c x_i', 'dacă 2 c > 1 atunci t ← 1', 'cât timp x_1 < c^2\n    x_1 ← 2 x_1', 'pentru i = 1 : n\n    dacă x_i > 0 atunci x_i ← c']) expect(antet(s), s).toContain(NUMPY)
    for (const s of ['cât timp x_1 > c\n    x_1 ← x_1 / 2', 'dacă |x_1| ≤ c și x_1 ≠ 0 atunci t ← 1', 't ← x_c', 'pentru i = 1 : c\n    x_i ← 0', 'pentru c = 1 : n\n    x_c ← c', 't ← Σ_{c=1}^{n} c']) expect(antet(s), s).not.toContain('np.float64')
  })

  it('un program fără lista de ieșiri întoarce tablourile scrise; comentariile urmează limba', () => {
    const r = emitePython(parseaza('fie y[n]\npentru i = 1 : n\n    y_i ← 2 x_i'), { nume: 'dublu', intrari: [{ nume: 'x', tip: 'vector' }], limba: 'en' })
    expect(r.iesiri).toEqual(['y'])
    expect(r.cod).toContain('# Indices start at 0')
    expect(r.cod).toContain('    n = x.shape[0]')
    expect(r.cod).toContain('        y[i] = 2 * x[i]')
  })

  it('fiecare literă grecească mică are un nume ASCII al ei: ξ devine xi', () => {
    const litere = [...'αβγδεζηθικλμνξοπρστυφχψω']
    const r = emitePython(parseaza(litere.map((l, k) => `${l} ← ${k + 1} c`).join('\n')), { nume: 'grecesti', intrari: [{ nume: 'c', tip: 'scalar' }] })
    expect(r.cod).toMatch(/^[ -~\n]*$/)
    expect(r.cod).toContain('    xi = 14 * c\n')
    expect(new Set(r.iesiriPython).size).toBe(litere.length)
  })

  it.skipIf(faraPython)('o diferență față de NumPy se acceptă la o metodă iterativă doar când scade odată cu toleranța ei (cere Python cu NumPy)', () => {
    // cat lasa toleranta: proportional cu ea (Ax = b), cu radicalul ei (MP), cu ea ori un numar mare (coeficientii din PCAR)
    const acceptate = ['3 * t', '20 * t ** 0.5', '4e7 * t']
    // o comparatie gresita ramane la fel de mare; o metoda care se opreste nu a aratat nimic
    const respinse = ['1e-3', 'None', '1e-5 if t > 1e-15 else None']
    const rez = python(`import json\nfrom verifica_export import vine_din_toleranta\nprint(json.dumps([vine_din_toleranta(f) for f in [${[...acceptate, ...respinse].map((d) => `lambda t: ${d}`).join(', ')}]]))`, null)
    expect(rez).toEqual([true, true, true, false, false, false])
  })

  it.skipIf(faraPython)('oprirea este a funcției: merge cu ea în alt fișier, iar restul sesiunii NumPy rămâne neschimbat (cere Python cu NumPy)', () => {
    const cu = (id: string, intrari: Intrari) => emitePython(parseaza(algoritm(id)!.sursa), optiuni(id, intrari, algoritm(id)!.iesiri))
    // factorii incap in dubla precizie, iar determinantul, 5e400, nu: comparatia cu NumPy nu are voie sa opreasca fisierul
    const fisier = cu('GPP', { A: [[2e200, 1e200], [1e200, 3e200]] }).cod
    expect(fisier).toContain('np.linalg.det(A)')
    const rez = python(
      `import contextlib, io, json, sys
import numpy as np
fisier, functie = json.loads(sys.argv[1])
tiparit = io.StringIO()
np.seterr(over="ignore", invalid="ignore")
sesiune = np.geterr()
with contextlib.redirect_stdout(tiparit):
    exec(fisier, {"__name__": "__main__"})
singura = {"np": np}
exec(functie, singura)
try:
    singura["ROTG"]([1e200, 1e200])
    final = "gata"
except FloatingPointError:
    final = "oprit"
print(json.dumps(["A_rez =" in tiparit.getvalue(), np.geterr() == sesiune, final]))`,
      [fisier, cu('ROTG', { x: [3, 4] }).functie.join('\n')],
    )
    expect(rez).toEqual([true, true, 'oprit'])
  })

  it.skipIf(faraPython)('o normă de alt ordin decât cea cerută este o problemă, nu o rotunjire (cere Python cu NumPy)', () => {
    const cod = (norma: string) => `import numpy as np\n\n\ndef f(A):\n    return np.linalg.norm(${norma})\n\n\nif __name__ == "__main__":\n    A = np.array([[3.0, 4.0], [0.0, 12.0]])\n    r = f(A)\n    print("r =", r)\n`
    const caz = { modul: 'f', functie: 'f', intrari: { A: [[3, 4], [0, 12]] }, iesiri: ['r'], rezultateExemplu: ['r'], indici: [], asteptat: { r: 13 }, neunice: {}, final: 'gata', cuNumpy: false, tolerante: [], treceri: [] }
    const rez = python(
      `import json, sys
import numpy as np
from verifica_export import judeca
caz, coduri = json.loads(sys.argv[1])
caz["intrari"]["A"] = np.array(caz["intrari"]["A"], dtype=float)
print(json.dumps([judeca(caz, c)[0] for c in coduri]))`,
      [caz, [cod("A, 'fro'"), cod('A'), cod('A, 1'), cod('A, 2'), cod('A[0], 1')]],
    )
    expect(rez).toEqual(['ok ', 'ok ', 'RAU', 'RAU', 'RAU'])
  })

  it.skipIf(faraPython)('o ieșire care nu este unică se compară doar ca formă, celelalte element cu element (cere Python cu NumPy)', () => {
    const caz = { asteptat: { c: 1 }, neunice: { v: [2] }, indici: [] }
    const obtinute = [{ v: [0.6, 0.8], c: 1 }, { v: [-0.6, -0.8], c: 1 }, { v: [1], c: 1 }, { v: [0.6, 0.8], c: 2 }]
    const rez = python('import json, sys\nfrom verifica_export import compara\ncaz, obtinute = json.loads(sys.argv[1])\nprint(json.dumps([compara(caz, x, "") for x in obtinute]))', [caz, obtinute])
    expect(rez).toEqual([[], [], ['v: forma (1,) in loc de (2,)'], ['c: eroare 1.00e+00']])
  })

  it.skipIf(faraPython)('codul generat dă aceleași numere ca interpretorul și ca oracolul (cere Python cu NumPy)', () => {
    const dir = join(RADACINA, 'python', 'generat')
    mkdirSync(dir, { recursive: true })
    const cazuri: unknown[] = []
    const adauga = (modul: string, functie: string, descriere: string, sursa: string, intrari: Intrari, iesiri: string[] | undefined, asteptatDat?: Record<string, unknown>, neunice = algoritm(functie)?.teste.neunice ?? [], cuNumpy = !!algoritm(functie)?.numpy, seOpreste = false) => {
      const program = parseaza(sursa)
      const r = emitePython(program, { ...optiuni(functie, intrari, iesiri), ...(cuNumpy ? {} : { numpy: undefined }) })
      writeFileSync(join(dir, `${modul}.py`), r.cod, 'utf8')
      const rez = urma(program, intrari)
      if (!seOpreste) expect(rez.final, `${modul}: ${rez.eroare ?? ''}`).not.toBe('eroare')
      const final = asteptatDat ? (asteptatDat.final ?? 'gata') : deCalcul(rez) ? 'calcul' : rez.final
      const asteptat: Record<string, unknown> = {}
      // forma fiecarei iesiri care nu este unica; valorile ei nu se compara
      const forme: Record<string, number[]> = {}
      // o rulare oprita nu are rezultate de comparat, iar o iesire poate sa nu fi ajuns inca sa aiba valoare
      for (const n of final === 'gata' ? r.iesiri : []) {
        if (neunice.includes(n)) {
          const t = rez.stare[n]
          forme[n] = !t ? [] : t.tip === 'matrice' ? [t.m, t.n] : [t.d.length]
          continue
        }
        if (asteptatDat) {
          if (n in asteptatDat) asteptat[n] = asteptatDat[n]
          continue
        }
        const t = rez.stare[n]
        asteptat[n] = t ? (t.tip === 'matrice' ? linii(t) : t.d) : rez.scalari[n]
        expect(asteptat[n], `${modul}: ${n} lipsește din starea interpretorului`).toBeDefined()
      }
      cazuri.push({ modul, functie, descriere, intrari, iesiri: r.iesiri, rezultateExemplu: r.rezultateExemplu, indici: r.indici, asteptat, neunice: forme, final, cuNumpy, tolerante: cuNatura(functie, 'toleranta'), treceri: cuNatura(functie, 'iteratii') })
    }
    for (const alg of BIBLIOTECA) adauga(alg.id, alg.id, 'exemplul din bibliotecă, față de interpretor', alg.sursa, Object.fromEntries(alg.intrari.map((i) => [i.nume, i.exemplu])), alg.iesiri)
    ;(fixturi as unknown as { cazuri: { algoritm: string; descriere: string; intrari: Intrari; iesiri: Record<string, unknown> }[] }).cazuri.forEach((caz, k) => {
      const alg = algoritm(caz.algoritm)!
      adauga(`${alg.id}_f${k}`, alg.id, `oracol: ${caz.descriere}`, alg.sursa, caz.intrari, alg.iesiri, caz.iesiri)
    })
    for (const p of PROPRII) adauga(p.nume, p.nume, 'program scris de mână, față de interpretor', p.sursa, p.intrari, p.iesiri, p.asteptat, p.neunice)
    // Celelalte exemple ale fiecarei fise, in dubla precizie. Unde o ipoteza lipseste, functia din NumPy da altceva sau
    // refuza matricea, deci comparatia cu ea ramane afara. O intrare de alta forma decat cea ceruta nu este despre calcule.
    for (const alg of BIBLIOTECA)
      (alg.contraexemple ?? []).forEach((c, k) => {
        const rez = urma(parseaza(alg.sursa), c.valori)
        if (rez.final !== 'eroare' || deCalcul(rez)) adauga(`${alg.id}_e${k}`, alg.id, `exemplu: ${c.titlu.ro}`, alg.sursa, c.valori, alg.iesiri, undefined, undefined, false, true)
      })
    // opririle motorului la o valoare care nu este un numar finit; fiecare program ar ajunge altfel la capat cu un rezultat finit
    for (const p of OPRITE) {
      expect(deCalcul(urma(parseaza(p.sursa), p.intrari)), p.nume).toBe(true)
      adauga(p.nume, p.nume, 'se oprește la un calcul', p.sursa, p.intrari, undefined, undefined, undefined, false, true)
    }
    const rotg = algoritm('ROTG')!
    adauga('ROTG_depasire', 'ROTG', 'norma depășește', rotg.sursa, { x: [1e200, 1e200] }, rotg.iesiri, undefined, undefined, false, true)
    // valori generate de "aleator", cu natura ceruta de fiecare algoritm, la marimea exemplului si cu o linie si o coloana in plus
    for (const alg of BIBLIOTECA) {
      // o samanta pe algoritm, din id, ca valorile lui sa nu depinda de locul din biblioteca
      const rnd = generator(404 + [...alg.id].reduce((s, c) => s + c.charCodeAt(0), 0))
      for (let runda = 0; runda < 4; runda++) {
        let defs = definitiiDin(alg)
        if (runda >= 2) defs = defs.map((d) => (d.tip === 'matrice' ? { ...d, text: d.text.split('\n').map((l) => `${l} 0`).concat(`${d.text.split('\n')[0]} 0`).join('\n') } : d.tip === 'vector' ? { ...d, text: `${d.text} 0` } : d))
        alg.intrari.forEach((_, k) => {
          defs = aleatoare(defs, k, alg.intrari, rnd)
        })
        adauga(`${alg.id}_a${runda}`, alg.id, 'valori aleatoare cu natura cerută, față de interpretor', alg.sursa, intrariDinDefinitii(defs), alg.iesiri)
      }
    }
    writeFileSync(join(dir, 'cazuri.json'), JSON.stringify(cazuri, null, 1), 'utf8')
    const rez = spawnSync('python', [join(RADACINA, 'python', 'verifica_export.py')], { encoding: 'utf8', cwd: RADACINA })
    expect(rez.status, rez.stdout + rez.stderr).toBe(0)
    // un fisier pentru fiecare caz: cateva sute, scrise pe rand, dureaza minute pe o masina ocupata
  }, 300000)
})
