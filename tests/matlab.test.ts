// Codul MATLAB emis din pseudocod, judecat ca text. Rularea lui in MATLAB este separata, ca o pornire dureaza zeci de
// secunde: ultimul test scrie fisierele si cazurile in python/generat/matlab, iar python/verifica_export.m le ruleaza.
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { BIBLIOTECA, algoritm } from '../src/biblioteca'
import { aleatoare, definitiiDin, intrariDinDefinitii } from '../src/intrari'
import { urma, type Intrari } from '../src/motor/interpretor'
import { emiteMatlab, type CodMatlab } from '../src/motor/matlab'
import type { Limba } from '../src/motor/mesaje'
import { parseaza } from '../src/motor/parser'
import { linii } from '../src/motor/valori'
import { estePatrata } from '../src/natura'
import { sursaIn } from '../src/pagina/problema'
import { deCalcul, generator, SURSA as SURSA_CU_APELURI } from './ajutor'
import { FIXTURI } from './fixturi'

type Valoare = number | number[] | number[][]

const tipDin = (v: Valoare): 'matrice' | 'vector' | 'scalar' => (typeof v === 'number' ? 'scalar' : Array.isArray(v[0]) ? 'matrice' : 'vector')

function emite(id: string, limba: Limba = 'ro'): CodMatlab {
  const alg = algoritm(id)!
  return emiteMatlab(sursaIn(alg, limba), {
    nume: alg.id,
    intrari: alg.intrari.map((i) => ({ nume: i.nume, tip: i.tip })),
    iesiri: alg.iesiri,
    patrata: estePatrata(alg.intrari.find((i) => i.tip === 'matrice')?.natura),
    limba,
    exemplu: Object.fromEntries(alg.intrari.map((i) => [i.nume, i.exemplu])),
  })
}

const program = (sursa: string, intrari: Intrari = {}, iesiri?: string[], nume = 'program', limba: Limba = 'ro'): CodMatlab =>
  emiteMatlab(sursa, { nume, intrari: Object.entries(intrari).map(([n, v]) => ({ nume: n, tip: tipDin(v) })), iesiri, limba, exemplu: intrari })

// liniile din corpul functiei, fara alineatul ei si fara verificarea de la capat, care are testul ei
const VERIFICARE = /\n?% .*\nif ~all\(isfinite\(.*\)\)\n    error\('\w+:nefinit', '.*'\);\nend$/
const corp = (r: CodMatlab): string => r.linii.slice(1, -1).map((l) => l.slice(4)).join('\n').replace(VERIFICARE, '')

// Programe care nu sunt in biblioteca, pentru ce difera intre pseudocod si MATLAB: orientarea vectorilor, numele care ar
// acoperi o functie, buclele fara nicio trecere, extremele, interschimbarile, iesirea inainte de sfarsit.
const PROGRAME: { nume: string; sursa: string; intrari: Intrari; iesiri?: string[] }[] = [
  { nume: 'cu_apeluri', sursa: SURSA_CU_APELURI, intrari: { A: [[1, 2, 1], [2, 1, 2], [1, 1, 2]], b: [4, 5, 4] }, iesiri: ['x'] },
  {
    nume: 'orientare',
    sursa: `l ← A(2, :)
z ← x^T
d ← x - l
w ← A(1, :) A
g ← A^T A(1, :)^T
C ← x l^T
s ← l^T x + ‖A(1, :)‖^2
A(3, :) ← x
A(:, 1) ← l^T
u ← UTRIS(A, A(1, :))`,
    intrari: { A: [[4, 1, 2], [3, 5, 1], [1, 2, 6]], x: [1, -1, 2] },
    iesiri: ['l', 'z', 'd', 'w', 'g', 'C', 's', 'A', 'u'],
  },
  {
    // intrarea are numele functiei apelate, iar o variabila pe cel al unei functii MATLAB chemate de cod
    nume: 'intrare_ca_functia',
    sursa: `[U, p] ← GPP(GPP)
max ← max_{i=1:n} |u_ii|
norm ← ‖p‖
sum ← Σ_{i=1}^{n} u_ii`,
    intrari: { GPP: [[0.01, 1, 1], [1, 2, 0], [2, 0, 1]] },
    iesiri: ['U', 'p', 'max', 'norm', 'sum'],
  },
  {
    // la n = 2 programul iese inainte ca x sa primeasca o valoare
    nume: 'iesire_inainte',
    sursa: `k ← 1
dacă n = 2 atunci ieși
x ← 2 b
k ← 2`,
    intrari: { b: [1, 2] },
    iesiri: ['x', 'k'],
  },
  {
    // aceeasi functie, dusa pana la capat
    nume: 'iesire_dupa',
    sursa: `k ← 1
dacă n = 2 atunci ieși
x ← 2 b
k ← 2`,
    intrari: { b: [1, 2, 3] },
    iesiri: ['x', 'k'],
  },
  {
    nume: 'bucla_goala',
    sursa: `i ← 7
pentru i = 1 : n - 3
    s ← i
t ← i
pentru i = 1 : n
    s ← i
v ← i`,
    intrari: { x: [1, 2, 3] },
    iesiri: ['t', 's', 'v'],
  },
  {
    nume: 'interschimbari',
    sursa: `a_12 ↔ a_21
a_13 ↔ x_2
x_1 ↔ q_{x_1}
q_2 ↔ q_{q_2}`,
    intrari: { A: [[1, 2, 3], [4, 5, 6], [7, 8, 9]], x: [3, 20, 30], q: [2, 3, 1] },
    iesiri: ['A', 'x', 'q'],
  },
  {
    nume: 'extreme',
    sursa: `j ← 2
j ← argmax_{i=j:n} |x_i|
p ← argmin_{i=2:n} (x_i - 1)^2
q ← 2 argmax_{k=j+1:n} x_k + 1
c ← min(j, p, q) + max_{i=1:n} x_i - min_{i=1:n} |x_i|
k ← 0
cât timp argmax_{i=1:n} x_i > 1 și k < 3
    x ← -x
    k ← k + 1`,
    intrari: { x: [1, -9, 4, 6] },
    iesiri: ['j', 'p', 'q', 'c', 'k', 'x'],
  },
  {
    nume: 'puteri_si_semne',
    sursa: `a ← -x_1^2 + (-x_1)^2 - 2^(-x_1)
b ← 2^(3^x_1) / (4 / 2)
c ← a - (b - x_1) - -x_2
d ← (x_1 > 0 și x_2 > 5) + (x_1 > 0 sau x_2 > 5)
e ← lungime(A) + lungime(x)
x ← 3`,
    intrari: { x: [2, 5], A: [[1, 2], [3, 4], [5, 6]] },
    iesiri: ['a', 'b', 'c', 'd', 'e', 'x'],
  },
  {
    nume: 'oprire_cu_semne',
    sursa: 'dacă n > 1 atunci stop "100% din C:\\temp nu e-n regula: \'n\' > 1"',
    intrari: { x: [1, 2] },
    iesiri: [],
  },
  { nume: 'fara_intrari', sursa: 'p_{k-1} ← 1\np_k ← 3\nτ ← 3 p_k - p_{k-1}', intrari: {}, iesiri: ['τ'] },
  { nume: 'norma_frobenius', sursa: 'r ← ‖A‖_F', intrari: { A: [[3, 4], [0, 12]] }, iesiri: ['r'] },
  { nume: 'depasire', sursa: 't ← c c', intrari: { c: 1e200 }, iesiri: ['t'] },
  { nume: 'radical_din_negativ', sursa: 't ← √c', intrari: { c: -1 }, iesiri: ['t'] },
  // e este 0/0: conditia este falsa si x ar iesi neatins
  { nume: 'nan_in_conditie', sursa: 'e ← c / c\nx ← 1\ncât timp e > 0.1\n    x ← x / 2\n    e ← e / 2', intrari: { c: 0 }, iesiri: ['x'] },
  { nume: 'oprire_in_apel', sursa: '% factorul Cholesky\nL ← CHOL(A)', intrari: { A: [[1, 2], [2, 1]] }, iesiri: ['L'] },
]

describe('codul MATLAB emis din pseudocod', () => {
  it('G: fișierul întreg, rând lângă rând cu pseudocodul', () => {
    expect(emite('G').cod).toBe(`% G: generat din pseudocod de vizualizatorul de Metode numerice.
% Indicii sunt cei din pseudocod, numarati de la 1: a_ij este A(i, j).
%
% Exemplul din vizualizator:
%     A = [1 2 1; 2 1 2; 1 1 2];
%     A_rez = G(A)
function A = G(A)
    n = size(A, 1);
    % μ peste A: μ_ij sta in A(i, j)
    for k = 1:n-1
        for i = k+1:n
            A(i, k) = A(i, k) / A(k, k);
        end
        for j = k+1:n
            for i = k+1:n
                A(i, j) = A(i, j) - A(i, k) * A(k, j);
            end
        end
    end
    % o impartire la 0 sau o depasire nu opreste MATLAB: da Inf sau NaN
    if ~all(isfinite(A(:)))
        error('G:nefinit', 'o valoare calculata este infinita sau nedefinita');
    end
end
`)
  })

  it('MP: instrucțiunile de pe un rând rămân pe un rând, iar oprirea are identificator', () => {
    expect(corp(emite('MP'))).toBe(`y = y(:);    % coloana, si cand este dat ca linie
y = y / norm(y); i = 0; e = 1;
while e > tol
    if i > maxiter, error('MP:stop', 'nu a convers în maxiter iterații'); end
    z = A * y;
    z = z / norm(z);
    e = abs(1 - abs(z' * y));
    y = z; i = i + 1;
end`)
  })

  it('QR: vectorul nou, norma pe felie, bucla scrisă după atribuire, suma, sgn ca funcție locală și comentariul rândului', () => {
    const cod = emite('QR').cod
    expect(cod).toContain('    [m, n] = size(A);\n')
    expect(cod).toContain('    s = min(m-1, n);\n    beta = zeros(s, 1);\n')
    expect(cod).toContain('        sigma = norm(A(k:m, k));\n        if sigma ~= 0\n            sigma = sgn(A(k, k)) * sigma;\n            for i = k:m\n                A(i, k) = A(i, k) / sigma;\n            end\n')
    expect(cod).toContain('                suma = 0;\n                for i = k:m\n                    suma = suma + A(i, k) * A(i, j);\n                end\n                nu = suma / beta(k);\n')
    expect(cod).toMatch(/ {12}A\(k, k\) = beta\(k\); {4}% \S/)
    expect(cod).toContain('\nend\n\nfunction s = sgn(x)\n')
    expect(cod).toContain('    if x >= 0, s = 1; else, s = -1; end\n')
  })

  it('S_GPP: argmax este a doua ieșire a lui max, adusă la numerotarea întregii coloane, iar interschimbarea o instrucțiune', () => {
    const cod = emite('S_GPP').cod
    expect(cod).toContain('        [~, poz] = max(abs(A(k:n, k)));\n        i_k = k - 1 + poz;\n        p(k) = i_k;\n')
    expect(cod).toContain('            A([k, i_k], j) = A([i_k, k], j);\n')
    expect(cod).toContain('        b([k, p(k)]) = b([p(k), k]);\n')
    expect(cod).toContain('    for i = n:-1:1\n')
    expect(cod).toContain('    p = zeros(n-1, 1);\n')
  })

  it('un nume ține o coloană: o linie dată unui nume se transpune, x^T dat unui nume este x, iar vectorii primiți devin coloane', () => {
    expect(corp(emite('KACZMARZ'))).toContain('x = x - alpha * A(i, :)\';')
    const p = PROGRAME.find((x) => x.nume === 'orientare')!
    expect(corp(program(p.sursa, p.intrari, p.iesiri))).toBe(`x = x(:);    % coloana, si cand este dat ca linie
l = A(2, :)';
z = x;
d = x - l;
w = (A(1, :) * A)';
g = A' * A(1, :)';
C = x * l';
s = l' * x + norm(A(1, :))^2;
A(3, :) = x;
A(:, 1) = l';
u = UTRIS(A, A(1, :));`)
    // doi vectori dati: comentariul este unul singur
    expect(corp(emite('JACOBI'))).toContain('b = b(:); x = x(:);    % coloane, si cand sunt dati ca linii\n')
  })

  it('literele grecești și cele cu semne devin nume ASCII, câte unul pentru fiecare', () => {
    const litere = [...'αβγδεζηθικλμνξοπρστυφχψωΓΔΘΛΞΠΦΨΩ']
    const r = program(litere.map((l, k) => `${l} ← ${k + 1} c`).join('\n'), { c: 1 })
    expect(corp(r)).toMatch(/^[ -~\n]*$/)
    expect(corp(r)).toContain('epsilon = 5 * c;')
    expect(corp(r)).toContain('lambda = 11 * c;')
    expect(corp(r)).toContain('Lambda = ')
    const nume = corp(r).split('\n').map((l) => l.split(' = ')[0])
    expect(new Set(nume).size).toBe(litere.length)
    // litere cu semne, indici cu expresii, un cuvant cheie MATLAB, doua nume care ar deveni acelasi
    expect(corp(program('mărime ← 1\np_{k-1} ← 2\np_{k+1} ← 3\nend ← 4\nmu ← 5\nμ ← 6'))).toBe('marime = 1;\np_km1 = 2;\np_kp1 = 3;\nend_ = 4;\nmu = 5;\nmu_2 = 6;')
  })

  it('numele funcției este valid în MATLAB și este numele fișierului', () => {
    expect(program('t ← 1', {}, undefined, 'S-GPP nou').functie).toBe('SmGPPnou')
    expect(program('t ← 1', {}, undefined, '2pași').functie).toBe('x2pasi')
    expect(program('t ← 1', {}, undefined, 'max').functie).toBe('max_')
    expect(program('t ← 1', {}, undefined, 'σ_1').linii[0]).toBe('function t = sigma_1()')
    for (const alg of BIBLIOTECA) expect(emite(alg.id).functie).toBe(alg.id)
  })

  it('algoritmii apelați sunt funcții locale după cea a programului, fiecare o dată, iar sgn o singură dată', () => {
    const r = program('[U, p] ← GPP(A)\n[U, p] ← GPP(U)\nx ← SQR(A, b)\n[R, β] ← QR(A)\ns ← sgn(x_1)', { A: [[1, 2], [3, 4]], b: [1, 1] })
    expect(r.cod.match(/^function .*$/gm)).toEqual(['function [U, p, x, R, beta] = program(A, b)', 'function [A, p] = GPP(A)', 'function [x, r] = SQR(A, b)', 'function [A, beta] = QR(A)', 'function s = sgn(x)'])
    // cu mai putine tinte decat iesiri se iau primele, ca in interpretor
    expect(corp(r)).toContain('x = SQR(A, b);')
    // GPP schimbat ca sa apeleze GPP: fisierul nu poate avea doua functii cu acelasi nume
    const g = program('[U, p] ← GPP(A)', { A: [[1, 2], [3, 4]] }, undefined, 'GPP')
    expect(g.functie).toBe('GPP_program')
    expect(g.linii[0]).toBe('function [U, p] = GPP_program(A)')
    expect(g.cod).toContain('%     [U, p] = GPP_program(A)\n')
  })

  it('o variabilă nu ia numele unei funcții chemate de cod: ar acoperi-o', () => {
    const p = PROGRAME.find((x) => x.nume === 'intrare_ca_functia')!
    const r = program(p.sursa, p.intrari, p.iesiri)
    expect(r.linii[0]).toBe('function [U, p, max_, norm_, sum_] = program(GPP_2)')
    expect(corp(r)).toContain('[U, p] = GPP(GPP_2);')
    expect(corp(r)).toContain('max_ = max(')
    expect(r.exemplu).toEqual(['GPP_2 = [0.01 1 1; 1 2 0; 2 0 1];', '[U, p, max_, norm_, sum_] = program(GPP_2)'])
    // fara apel, numele ramane; in exemplu, o variabila cu numele functiei fisierului ar acoperi-o si ea
    const fara = program('G ← 2 G', { G: [[1, 2], [3, 4]] }, ['G'], 'G')
    expect(fara.linii[0]).toBe('function G = G(G)')
    expect(fara.exemplu).toEqual(['G_date = [1 2; 3 4];', 'G_rez = G(G_date)'])
  })

  it('o ieșire care nu are încă valoare la "ieși" pornește ca []; celelalte nu', () => {
    const p = PROGRAME.find((x) => x.nume === 'iesire_inainte')!
    expect(corp(program(p.sursa, p.intrari, p.iesiri))).toBe(`b = b(:);    % coloana, si cand este dat ca linie
n = length(b);
x = [];    % ramane [] daca algoritmul se incheie inainte sa ii dea o valoare
k = 1;
if n == 2, return; end
x = 2 * b;
k = 2;`)
    // atribuita in amandoua ramurile sau inainte de iesire, iesirea are sigur valoare; doar intr-o bucla, nu
    expect(corp(program('dacă c > 0 atunci\n    x ← 1\naltfel\n    x ← 2\ndacă c > 1 atunci ieși\ny ← x', { c: 1 }, ['x']))).not.toContain('[]')
    expect(corp(program('pentru i = 1 : c\n    x ← i\ndacă c > 1 atunci ieși\nx ← 0', { c: 1 }, ['x']))).toContain('x = [];')
    // fara "ieși", o iesire atribuita doar intr-o ramura ramane cum este in pseudocod
    expect(corp(program('dacă c > 0 atunci x ← 1', { c: 1 }, ['x']))).toBe('if c > 0, x = 1; end')
  })

  it('o variabilă de buclă citită și în afara ei își păstrează valoarea când bucla nu face nicio trecere', () => {
    const p = PROGRAME.find((x) => x.nume === 'bucla_goala')!
    expect(corp(program(p.sursa, p.intrari, p.iesiri))).toContain('i = 7;\nfor i_contor = 1:n-3\n    i = i_contor;\n    s = i;\nend\nt = i;\n')
    // variabila unei sume nu ia numele unui tablou facut cu "fie"
    expect(corp(program('fie s[3]\nt ← Σ_{s=1}^{3} s'))).toBe('s = zeros(3, 1);\nsuma = 0;\nfor s1 = 1:3\n    suma = suma + s1;\nend\nt = suma;')
    // citita doar in bucla ei, variabila este chiar contorul
    expect(corp(program('pentru i = 1 : 3\n    s ← i\npentru i = 1 : 2\n    s ← i'))).toBe('for i = 1:3\n    s = i;\nend\nfor i = 1:2\n    s = i;\nend')
  })

  it('interschimbarea a două elemente care nu diferă printr-un singur indice trece printr-o variabilă ajutătoare', () => {
    const p = PROGRAME.find((x) => x.nume === 'interschimbari')!
    expect(corp(program(p.sursa, p.intrari, p.iesiri))).toBe(`x = x(:); q = q(:);    % coloane, si cand sunt dati ca linii
temp = A(1, 2); A(1, 2) = A(2, 1); A(2, 1) = temp;
temp = A(1, 3); A(1, 3) = x(2); x(2) = temp;
poz = x(1); temp = x(1); x(1) = q(poz); q(poz) = temp;
q([2, q(2)]) = q([q(2), 2]);`)
  })

  it('extremele: capătul de jos al intervalului, mai mult de două numere, o condiție de buclă', () => {
    const p = PROGRAME.find((x) => x.nume === 'extreme')!
    const cod = corp(program(p.sursa, p.intrari, p.iesiri))
    expect(cod).toContain('[~, poz] = max(abs(x(j:n)));\nj = j - 1 + poz;\n')
    expect(cod).toContain('[~, poz] = min(arrayfun(@(i) (x(i) - 1)^2, 2:n));\np = 1 + poz;\n')
    expect(cod).toContain('[~, poz] = max(x(j+1:n));\nq = 2 * (j + poz) + 1;\n')
    expect(cod).toContain('c = min([j, p, q]) + max(x(1:n)) - min(abs(x(1:n)));')
    expect(cod).toContain('while find(x(1:n) == max(x(1:n)), 1) > 1 && k < 3\n')
    // pe un interval care incepe la 1, locul este chiar a doua iesire
    expect(corp(program('j ← argmax_{i=1:3} x_i', { x: [1, 3, 2] }))).toContain('[~, j] = max(x(1:3));')
  })

  it('parantezele păstrează ordinea operațiilor, iar o sumă dintr-o condiție de buclă rămâne expresie', () => {
    const p = PROGRAME.find((x) => x.nume === 'puteri_si_semne')!
    expect(corp(program(p.sursa, p.intrari, p.iesiri))).toBe(`x = x(:);    % coloana, si cand este dat ca linie
a = -x(1)^2 + (-x(1))^2 - 2^(-x(1));
b = 2^(3^x(1)) / (4 / 2);
c = a - (b - x(1)) - -x(2);
d = (x(1) > 0 && x(2) > 5) + (x(1) > 0 || x(2) > 5);
e = numel(A) + length(x);
x(:) = 3;`)
    expect(corp(program('cât timp Σ_{i=1}^{n} x_i^2 > 1\n    x ← x / 2', { x: [3, 4] }))).toContain('while sum(arrayfun(@(i) x(i)^2, 1:n)) > 1\n')
  })

  it('la capăt funcția se oprește dacă o ieșire sau scalarul unei condiții de buclă nu este finit; radicalul se oprește singur', () => {
    const verificat = (r: CodMatlab) => /if ~all\(isfinite\((.*)\)\)$/m.exec(r.linii.join('\n'))?.[1]
    // e si k tin bucla lui Kaczmarz: cu b = 0, e este 0/0, conditia este falsa si x ar iesi cum a intrat
    expect(verificat(emite('KACZMARZ'))).toBe('[x(:); k; e]')
    expect(verificat(emite('GPP'))).toBe('[A(:); p(:)]')
    expect(verificat(program('t ← 2 c', { c: 1 }))).toBe('t')
    // o iesire care poate sa nu aiba valoare nu se citeste; una care este [] doar la "ieși", da
    expect(verificat(program('y ← 1\ndacă c > 0 atunci x ← 1', { c: 1 }, ['y', 'x']))).toBe('y')
    expect(verificat(program('dacă c > 1 atunci ieși\nx ← 1 / c', { c: 1 }, ['x']))).toBe('x')
    // o bucla din corpul alteia poate sa nu porneasca, deci scalarul ei nu se citeste
    expect(verificat(program('t ← 0\npentru i = 1 : c\n    e ← 1\n    cât timp e > 0.1\n        e ← e / 2\n        t ← t + e', { c: 1 }, ['t']))).toBe('t')
    expect(program('t ← c\nieși', { c: 1 }).cod).not.toContain('nefinit')
    expect(program('L ← CHOL(A)', { A: [[1]] }, undefined, 'factor', 'en').cod).toContain("    % a division by 0 or an overflow does not stop MATLAB: it gives Inf or NaN\n    if ~all(isfinite(A(:)))\n        error('CHOL:nefinit', 'a computed value is infinite or undefined');\n    end\nend\n")
    expect(corp(program('t ← √c + √(c + 1)\ns ← √t', { c: 4 }))).toBe('% realsqrt se opreste la un numar negativ, unde sqrt ar da un numar complex\nt = realsqrt(c) + realsqrt(c+1);\ns = realsqrt(t);')
  })

  it('mesajul unui stop trece neschimbat prin formatul lui error', () => {
    const p = PROGRAME.find((x) => x.nume === 'oprire_cu_semne')!
    expect(corp(program(p.sursa, p.intrari, p.iesiri))).toContain("error('program:stop', '100%% din C:\\\\temp nu e-n regula: ''n'' > 1');")
    expect(corp(program(`tipărește "n-ul e 'par', 50%"`))).toBe("disp('n-ul e ''par'', 50%');")
  })

  it('comentariile pseudocodului rămân la rândul și în blocul lor', () => {
    const sursa = `% la început
t ← 0    % contor
pentru i = 1 : 3    %antetul
    % înainte
    t ← t + Σ_{j=1}^{i} j    % suma
    % la sfârșitul buclei
% după buclă
dacă t > 1 atunci stop 'a % b'    % oprire
% la capăt`
    expect(corp(program(sursa))).toBe(`% la început
t = 0;    % contor
for i = 1:3    % antetul
    % înainte
    suma = 0;
    for j = 1:i
        suma = suma + j;
    end
    t = t + suma;    % suma
    % la sfârșitul buclei
end
% după buclă
if t > 1, error('program:stop', 'a %% b'); end    % oprire
% la capăt`)
  })

  it('în engleză sunt și comentariile, și mesajele algoritmilor apelați', () => {
    const r = program('L ← CHOL(A)', { A: [[1, 2], [2, 1]] }, undefined, 'factor', 'en')
    expect(r.cod).toContain('% factor: generated from pseudocode by the Numerical Methods visualizer.\n% The indices are those of the pseudocode, counted from 1: a_ij is A(i, j).\n%\n% The example from the visualizer:\n')
    expect(r.cod).toContain("error('CHOL:stop', 'A is not positive definite');")
    expect(r.cod).toContain('    % L over A: l_ij is stored in A(i, j)\n')
    expect(r.cod).toContain('        total = 0;\n')
    for (const alg of BIBLIOTECA) expect(emite(alg.id, 'en').cod, alg.id).not.toMatch(/generat |coloan| stau? in|suma\b|poz\b|peste/)
  })

  it('exemplul din antet dă valorile ca text MATLAB; fără valori, fișierul are doar funcția', () => {
    expect(emite('JACOBI').exemplu).toEqual(['A = [2 1; 5 7];', 'b = [11; 13];', 'x = [1; 1];', 'tol = 0.001;', 'maxiter = 100;', '[x_rez, k] = JACOBI(A, b, x, tol, maxiter)'])
    expect(program('t ← 2 c', { c: 1e-7 }).exemplu).toEqual(['c = 1e-7;', 't = program(c)'])
    const fara = emiteMatlab('t ← 2 c', { nume: 'dublu', intrari: [{ nume: 'c', tip: 'scalar' }] })
    expect(fara.exemplu).toEqual([])
    expect(fara.cod).not.toContain('Exemplul')
  })

  it('o atribuire prea lungă continuă pe rândul următor cu "..."; în bibliotecă nicio linie nu trece de 100 de coloane', () => {
    const cod = corp(program('d ← 1 / (1 + ‖C(1:n, 1:n)^T C(1:n, 1:n) - 2 C(1:n, 1:n)‖_F) + (v(1:n)^T b(1:n)) / (2 + ‖b(1:n)‖)', { C: [[1, 2], [3, 4]], v: [1, 2], b: [1, 1] }))
    expect(cod).toContain("d = ...\n    1 / (1 + norm(C(1:n, 1:n)' * C(1:n, 1:n) - 2 * C(1:n, 1:n), 'fro')) ...\n    + v(1:n)' * b(1:n) / (2 + norm(b(1:n)));")
    for (const limba of ['ro', 'en'] as const) for (const alg of BIBLIOTECA) for (const l of emite(alg.id, limba).linii) expect(l.length, `${alg.id}: ${l}`).toBeLessThanOrEqual(100)
  })

  it('scrie fișierele și cazurile pentru python/verifica_export.m: fiecare rulare se încheie în interpretor sau se oprește la un calcul', () => {
    const dir = join(__dirname, '..', 'python', 'generat', 'matlab')
    rmSync(dir, { recursive: true, force: true })
    mkdirSync(dir, { recursive: true })
    const cazuri: Record<string, unknown>[] = []
    const adauga = (r: CodMatlab, sursa: string, descriere: string, intrari: Intrari, neunice: string[] = [], exemplu = false) => {
      const rez = urma(parseaza(sursa), intrari)
      const calcul = deCalcul(rez)
      if (!calcul) expect(rez.final, `${r.functie}, ${descriere}: ${rez.eroare ?? ''}`).not.toBe('eroare')
      const valoare = (n: string): Valoare => {
        const t = rez.stare[n]
        // o iesire fara valoare este [] in MATLAB
        return t ? (t.tip === 'matrice' ? linii(t) : t.d) : (rez.scalari[n] ?? [])
      }
      cazuri.push({
        functie: r.functie,
        descriere,
        // cate un obiect pe valoare: altfel jsondecode ar lipi doua tablouri de aceeasi forma
        intrari: Object.values(intrari).map((v) => ({ v, tip: tipDin(v) })),
        iesiri: r.iesiri,
        asteptate: r.iesiri.map((n) => ({ v: valoare(n) })),
        neunice: r.iesiri.map((n) => neunice.includes(n)),
        stop: rez.final === 'stop',
        mesaj: rez.final === 'stop' ? (rez.pasi.at(-1)?.mesaj ?? '') : '',
        // o impartire la 0, o depasire sau un radical dintr-un numar negativ: si functia trebuie sa se incheie cu o eroare
        calcul,
        exemplu: exemplu && rez.final === 'gata',
        rezultate: r.rezultateExemplu,
      })
    }
    for (const alg of BIBLIOTECA) {
      const r = emite(alg.id)
      writeFileSync(join(dir, `${r.functie}.m`), r.cod, 'utf8')
      const caz = (descriere: string, intrari: Intrari, exemplu = false) => adauga(r, alg.sursa, descriere, Object.fromEntries(alg.intrari.map((i) => [i.nume, intrari[i.nume]])), alg.teste.neunice, exemplu)
      caz('exemplul din biblioteca', Object.fromEntries(alg.intrari.map((i) => [i.nume, i.exemplu])), true)
      for (const c of FIXTURI[alg.id] ?? []) caz(`fixtura: ${c.descriere}`, c.intrari)
      // contraexemplele, in dubla precizie; o intrare de alta forma decat cea ceruta nu este despre calcule
      for (const c of alg.contraexemple ?? []) {
        const rez = urma(parseaza(alg.sursa), c.valori)
        if (rez.final !== 'eroare' || deCalcul(rez)) caz(`contraexemplu: ${c.titlu.ro}`, c.valori)
      }
      // valori cu natura ceruta, la marimea exemplului si cu o linie si o coloana in plus
      const rnd = generator(404 + [...alg.id].reduce((s, c) => s + c.charCodeAt(0), 0))
      for (let runda = 0; runda < 4; runda++) {
        let defs = definitiiDin(alg)
        if (runda >= 2) defs = defs.map((d) => (d.tip === 'matrice' ? { ...d, text: d.text.split('\n').map((l) => `${l} 0`).concat(`${d.text.split('\n')[0]} 0`).join('\n') } : d.tip === 'vector' ? { ...d, text: `${d.text} 0` } : d))
        alg.intrari.forEach((_, k) => {
          defs = aleatoare(defs, k, alg.intrari, rnd)
        })
        caz(`aleator ${runda + 1}`, intrariDinDefinitii(defs))
      }
      // n = 1: buclele nu fac nicio trecere, iar in MATLAB un vector cu un element este un numar
      const unu = Object.fromEntries(alg.intrari.map((i) => [i.nume, i.tip === 'matrice' ? [[2]] : i.tip === 'vector' ? [3] : i.exemplu]))
      if (urma(parseaza(alg.sursa), unu).final !== 'eroare') caz('n = 1', unu)
    }
    adauga(emite('ROTG'), algoritm('ROTG')!.sursa, 'norma depaseste', { x: [1e200, 1e200] })
    for (const p of PROGRAME) {
      const r = program(p.sursa, p.intrari, p.iesiri, p.nume)
      writeFileSync(join(dir, `${r.functie}.m`), r.cod, 'utf8')
      adauga(r, p.sursa, 'program scris de mana', p.intrari, [], true)
    }
    expect(cazuri.filter((c) => c.stop).length).toBeGreaterThanOrEqual(4)
    writeFileSync(join(dir, 'cazuri.json'), JSON.stringify(cazuri, null, 1), 'utf8')
  })
})
