import { diferenta, norma2, normaMax, produs } from '../../motor/numeric'
import { matriceDin, type Matrice, type Vector } from '../../motor/valori'
import { matrice, reziduu, vector, type Verificare } from '../../motor/verificare'
import type { Sursa } from '../../surse'
import { dif } from '../comun'
import { cate, la, matrice as dinIntrari, vector as sir } from '../factori'
import type { Fisa, Moment } from '../fisa'
import * as gen from '../generatoare'

const PRODUS: Sursa = { doc: 'slide', curs: 'II', titlu: 'Inmultirea matricilor' }

// Suma matricelor a_i b_iᵀ / p_i pentru indicii din t, scrisa din intrari, si cel mai mare modul al unui element al lor,
// la care se raporteaza abaterile: termenii se pot anula, deci suma poate fi mult mai mica decat ei.
function suma(A: Matrice, B: Matrice, p: Vector, t: number[]): { S: Matrice; marime: number } {
  const S = Array.from({ length: A.m }, () => new Array<number>(B.n).fill(0))
  let marime = 0
  for (const i of t)
    for (let r = 0; r < A.m; r++)
      for (let c = 0; c < B.n; c++) {
        const x = (la(A, r + 1, i) * la(B, i, c + 1)) / p.d[i - 1]
        S[r][c] += x
        marime = Math.max(marime, Math.abs(x))
      }
  return { S: matriceDin(S), marime: marime || 1 }
}
const impartita = (M: Matrice, s: number): Matrice => ({ ...M, d: M.d.map((x) => x / s) })
const AB = (m: Moment): Matrice => produs(dinIntrari(m.intrari, 'A'), dinIntrari(m.intrari, 'B'))

// media patratului lui ‖X − AB‖_F la o extragere, Σ ‖a_j‖² ‖b_j‖² / p_j − ‖AB‖_F²; null cand p nu sunt probabilitati pozitive
function dispersia(A: Matrice, B: Matrice, p: Vector): number | null {
  if (!p.d.every((x) => x > 0) || Math.abs(p.d.reduce((s, x) => s + x, 0) - 1) > 1e-9) return null
  const patrate = (n: number, f: (r: number) => number): number => Array.from({ length: n }, (_, r) => f(r + 1) ** 2).reduce((s, x) => s + x, 0)
  const termeni = p.d.map((x, j) => (patrate(A.m, (r) => la(A, r, j + 1)) * patrate(B.n, (c) => la(B, j + 1, c))) / x)
  return Math.max(0, termeni.reduce((s, x) => s + x, 0) - norma2(produs(A, B).d) ** 2)
}

const fisa: Fisa = {
  id: 'MM_MC',
  capitol: 'elementare',
  grup: 'baza',
  ordine: 80,
  fel: 'direct',
  problema: 'produs',
  titlu: { ro: 'MM_MC, produsul a două matrice aproximat Monte Carlo', en: 'MM_MC, Monte Carlo approximation of a matrix product' },
  nume: { ro: 'MM_MC', en: 'MM_MC' },
  rezumat: { ro: 'AB, aproximat din s extrageri', en: 'AB, approximated from s draws' },
  descriere: {
    ro: 'Aproximează C = AB folosind doar câteva coloane ale lui A și liniile cu aceleași numere ale lui B. Produsul este o sumă de l matrice, AB = a_1 b_1ᵀ + ... + a_l b_lᵀ, unde a_i este coloana i a lui A, iar b_iᵀ linia i a lui B. În loc să le adune pe toate, metoda extrage la întâmplare s indici, indicele i cu probabilitatea p_i; pentru fiecare formează X = a_i b_iᵀ / p_i, iar rezultatul este media celor s matrice X. Când toate probabilitățile sunt pozitive, împărțirea la p_i face ca media lui X după toate extragerile posibile, fiecare socotită cu probabilitatea ei, să fie chiar AB: un termen extras rar intră cu o pondere mai mare. Indicii extrași sunt dați în vectorul t, deci aceleași intrări dau același C.',
    en: 'Approximates C = AB using only a few columns of A and the rows of B with the same numbers. The product is a sum of l matrices, AB = a_1 b_1ᵀ + ... + a_l b_lᵀ, where a_i is column i of A and b_iᵀ is row i of B. Instead of adding them all, the method draws s indices at random, index i with probability p_i; for each it forms X = a_i b_iᵀ / p_i, and the result is the mean of the s matrices X. When all the probabilities are positive, dividing by p_i makes the mean of X over all possible draws, each weighted by its probability, exactly AB: a term that is rarely drawn enters with a larger weight. The drawn indices are given in the vector t, so the same inputs give the same C.',
  },
  precizie: {
    ro: 'Când toate probabilitățile sunt pozitive, distanța tipică dintre C și AB, adică radicalul mediei lui ‖C − AB‖_F² după toate extragerile posibile, fiecare socotită cu probabilitatea ei, scade doar ca 1/√s: ca să fie de 10 ori mai mică, este nevoie de 100 de ori mai multe extrageri. Algoritmul ajunge la capăt fără niciun semnal și când C este departe de AB, deci o singură rulare nu arată cât de bună este aproximarea.',
    en: 'When all the probabilities are positive, the typical distance between C and AB, that is the square root of the mean of ‖C − AB‖_F² over all possible draws, weighted by their probabilities, decreases only like 1/√s: to make it 10 times smaller, 100 times more draws are needed. The algorithm runs to the end with no signal also when C is far from AB, so a single run does not show how good the approximation is.',
  },
  alegere: {
    ro: 'Când ajunge o aproximare a lui AB, iar l este mult mai mare decât numărul s de extrageri: costul scade de la 2mnl la (3s + 1)mn flopi, dar distanța tipică până la AB scade doar ca 1/√s.',
    en: 'When an approximation of AB is enough and l is much larger than the number s of draws: the cost drops from 2mnl to (3s + 1)mn flops, but the typical distance to AB decreases only like 1/√s.',
  },

  surse: [
    { ...PRODUS, ce: 'teorie' },
  ],
  fataDeSursa: [
    {
      linii: [4, 8],
      text: {
        ro: 'Cursul dă metoda printr-o schemă în cuvinte și formule: se alege la întâmplare un indice i cu probabilitatea p_i, se definește X_i = a_i b_iᵀ / p_i, apoi C_s = (1/s) Σ X_i. Bucla este scrisă aici: la fiecare extragere matricea X se adună la C, iar la sfârșit suma se împarte la s. Costul este numărat pe aceste linii.',
        en: 'The course gives the method by a scheme in words and formulas: an index i is chosen at random with probability p_i, X_i = a_i b_iᵀ / p_i is defined, then C_s = (1/s) Σ X_i. The loop is written here: at each draw the matrix X is added to C, and at the end the sum is divided by s. The cost is counted on these lines.',
      },
    },
    {
      linii: [1, 3],
      text: {
        ro: 'Linii adăugate: dimensiunile lui C, numărul s de extrageri, citit ca lungimea lui t, și matricea C, cu zerouri la pornire.',
        en: 'Added lines: the sizes of C, the number s of draws, read as the length of t, and the matrix C, filled with zeros at the start.',
      },
    },
    {
      linii: [5, 5],
      text: {
        ro: 'În curs indicele se alege la întâmplare chiar la acest pas. Pseudocodul nu are numere aleatoare, deci indicii extrași sunt o intrare, vectorul t.',
        en: 'In the course the index is chosen at random at this very step. The pseudocode has no random numbers, so the drawn indices are an input, the vector t.',
      },
    },
    {
      linii: [4, 6],
      text: {
        ro: 'În curs litera i numește și indicele extras, în X_i = a_i b_iᵀ / p_i, și numărul extragerii, în C_s = (1/s) Σ X_i cu i de la 1 la s. Aici numărul extragerii este k, iar indicele extras este i = t_k.',
        en: 'In the course the letter i names both the drawn index, in X_i = a_i b_iᵀ / p_i, and the number of the draw, in C_s = (1/s) Σ X_i with i from 1 to s. Here the number of the draw is k, and the drawn index is i = t_k.',
      },
    },
    {
      linii: [6, 6],
      text: {
        ro: 'Aici se cere ca toate probabilitățile să fie pozitive.',
        en: 'Here all the probabilities are required to be positive.',
      },
      greseala: {
        loc: PRODUS,
        scrie: {
          ro: 'La vectorul de probabilități (p_1, ..., p_l) din aproximarea Monte Carlo a lui AB lipsește condiția ca p_i să fie pozitiv pentru orice termen a_i b_iᵀ nenul.',
          en: 'For the vector of probabilities (p_1, ..., p_l) of the Monte Carlo approximation of AB, the condition that p_i is positive for every nonzero term a_i b_iᵀ is missing.',
        },
        corect: {
          ro: 'Un termen cu p_i = 0 nu este extras niciodată, deci media lui X_i este suma termenilor a_i b_iᵀ cu p_i > 0. Ea este AB doar dacă termenii cu p_i = 0 au ca sumă matricea nulă, ceea ce este sigur când p_i > 0 pentru orice termen nenul.',
          en: 'A term with p_i = 0 is never drawn, so the mean of X_i is the sum of the terms a_i b_iᵀ with p_i > 0. It is AB only if the terms with p_i = 0 add up to the zero matrix, which is certain when p_i > 0 for every nonzero term.',
        },
      },
    },
    {
      greseala: {
        loc: PRODUS,
        scrie: {
          ro: 'Covarianța V[X_i] a estimatorului X_i = a_i b_iᵀ / p_i este scrisă "E[(b_iᵀb_i / p_i²) a_i a_iᵀ] − 2E[(a_i b_iᵀ / p_i) BᵀAᵀ] − ABBᵀAᵀ".',
          en: 'The covariance V[X_i] of the estimator X_i = a_i b_iᵀ / p_i is written "E[(b_iᵀb_i / p_i²) a_i a_iᵀ] − 2E[(a_i b_iᵀ / p_i) BᵀAᵀ] − ABBᵀAᵀ".',
        },
        corect: {
          ro: 'Ultimul termen are semnul plus, pentru că așa iese din (X_i − AB)(X_i − AB)ᵀ; cu el rezultă V[X_i] = E[X_i X_iᵀ] − ABBᵀAᵀ, cum este și rezultatul din curs. Cu minus, pentru A = [1 2 0; 0 1 3], B = [1 0; 2 1; 0 1] și p = (0.5, 0.25, 0.25), pe diagonala lui V[X_i] ar sta −5 și −4 în loc de 53 și 36, deși acolo sunt medii ale unor sume de pătrate.',
          en: 'The last term has a plus sign, because that is what (X_i − AB)(X_i − AB)ᵀ gives; with it V[X_i] = E[X_i X_iᵀ] − ABBᵀAᵀ follows, which is also the result of the course. With a minus, for A = [1 2 0; 0 1 3], B = [1 0; 2 1; 0 1] and p = (0.5, 0.25, 0.25), the diagonal of V[X_i] would hold −5 and −4 instead of 53 and 36, although its entries are means of sums of squares.',
        },
      },
    },
    {
      greseala: {
        loc: PRODUS,
        scrie: {
          ro: 'Pentru matricea X_i = a_i b_iᵀ / p_i: "E[‖X_i − E[X_i]‖²] = Trace(V[X_i])", cu o normă fără indice, dedusă din ‖x‖² = xᵀx = trace(xxᵀ), care este despre un vector.',
          en: 'For the matrix X_i = a_i b_iᵀ / p_i: "E[‖X_i − E[X_i]‖²] = Trace(V[X_i])", with a norm that has no index, deduced from ‖x‖² = xᵀx = trace(xxᵀ), which is about a vector.',
        },
        corect: {
          ro: 'Norma este Frobenius, pentru că ‖M‖_F² = tr(MMᵀ) pentru orice matrice M. Cu norma spectrală, notată de obicei ‖M‖ fără indice, egalitatea nu ține: pentru A = [1 2 0; 0 1 3], B = [1 0; 2 1; 0 1] și p = (0.5, 0.25, 0.25) media este ≈ 79.2, iar urma 89.',
          en: 'The norm is the Frobenius one, because ‖M‖_F² = tr(MMᵀ) for every matrix M. With the spectral norm, usually written ‖M‖ with no index, the equality does not hold: for A = [1 2 0; 0 1 3], B = [1 0; 2 1; 0 1] and p = (0.5, 0.25, 0.25) the mean is ≈ 79.2, and the trace 89.',
        },
      },
    },
  ],

  sursa: `m ← linii(A); n ← coloane(B)
s ← lungime(t)
fie C[m,n]
pentru k = 1 : s
    i ← t_k    % indicele extras
    X ← A(:, i) B(i, :) / p_i
    C ← C + X
C ← C / s`,
  traduceri: { '% indicele extras': '% the drawn index' },
  variabile: {
    C: { ro: 'suma matricelor X de până acum; la sfârșit, media lor, aproximarea lui AB', en: 'the sum of the matrices X so far; at the end, their mean, the approximation of AB' },
    X: { ro: 'a_i b_iᵀ / p_i, pentru indicele extras la pasul curent', en: 'a_i b_iᵀ / p_i, for the index drawn at the current step' },
    i: { ro: 'indicele extras, t_k', en: 'the drawn index, t_k' },
    s: { ro: 'numărul de extrageri', en: 'the number of draws' },
    m: { ro: 'numărul de linii ale lui A, deci și ale lui C', en: 'the number of rows of A, hence of C too' },
    n: { ro: 'numărul de coloane ale lui B, deci și ale lui C', en: 'the number of columns of B, hence of C too' },
  },

  intrari: [
    { nume: 'A', tip: 'matrice', descriere: { ro: 'm × l', en: 'm × l' } },
    { nume: 'B', tip: 'matrice', descriere: { ro: 'l × n, cu atâtea linii câte coloane are A', en: 'l × n, with as many rows as A has columns' }, dimensiune: ['A', 'coloane'] },
    {
      nume: 'p',
      tip: 'vector',
      descriere: { ro: 'lungime l, probabilitățile cu care se extrag indicii', en: 'length l, the probabilities with which the indices are drawn' },
      ipoteze: [{ natura: 'pozitive' }, { natura: 'sumaUnu', sursa: PRODUS }],
      // le da pe amandoua
      aleator: 'sumaUnu',
      dimensiune: ['A', 'coloane'],
    },
    {
      nume: 't',
      tip: 'vector',
      descriere: { ro: 'lungime s, indicii extrași', en: 'length s, the drawn indices' },
      ipoteze: [{ natura: 'extrageri', sursa: PRODUS }, { text: { ro: 'extrași independent, indicele i cu probabilitatea p_i', en: 'drawn independently, index i with probability p_i' }, sursa: PRODUS }],
      cu: 'p',
    },
  ],
  exemple: [
    {
      id: 'frecvente-potrivite',
      titlu: { ro: 'fiecare indice apare de s p_i ori: C = AB', en: 'every index appears s p_i times: C = AB' },
      explicatie: {
        ro: 'Cu s = 4, indicele 1 apare în t de două ori, iar 2 și 3 câte o dată, adică fiecare de exact s p_i ori; ponderile 1/p_i compensează atunci frecvențele, iar media iese chiar AB = [5 2; 2 4]. Patru extrageri au frecvențele acestea cu probabilitatea 3/16; cu altele, C este doar o aproximare. Se fac (3 · 4 + 1) · 2 · 2 = 52 de flopi, față de 2 · 2 · 2 · 3 = 24 la produsul exact: metoda câștigă doar când 3s + 1 < 2l, iar l este 3.',
        en: 'With s = 4, index 1 appears twice in t, and 2 and 3 once each, that is each exactly s p_i times; the weights 1/p_i then compensate for the frequencies, and the mean comes out exactly AB = [5 2; 2 4]. Four draws have these frequencies with probability 3/16; with others, C is only an approximation. This takes (3 · 4 + 1) · 2 · 2 = 52 flops, against 2 · 2 · 2 · 3 = 24 for the exact product: the method gains only when 3s + 1 < 2l, and l is 3.',
      },
      valori: { A: [[1, 2, 0], [0, 1, 3]], B: [[1, 0], [2, 1], [0, 1]], p: [0.5, 0.25, 0.25], t: [1, 1, 2, 3] },
      final: 'gata',
    },
    {
      id: 'doua-extrageri',
      titlu: { ro: 'două extrageri: o aproximare slabă', en: 'two draws: a poor approximation' },
      explicatie: {
        ro: 'Cu indicii 3 și 1, media este C = [1 0; 0 6], la distanța ‖C − AB‖_F = √28 ≈ 5.29 de AB = [5 2; 2 4]: termenul cel mai mare, a_2 b_2ᵀ = [4 2; 2 1], nu a fost extras. Algoritmul se termină normal, pentru că doar media după toate extragerile posibile, fiecare socotită cu probabilitatea ei, este AB, nu rezultatul fiecărei rulări.',
        en: 'With the indices 3 and 1, the mean is C = [1 0; 0 6], at the distance ‖C − AB‖_F = √28 ≈ 5.29 from AB = [5 2; 2 4]: the largest term, a_2 b_2ᵀ = [4 2; 2 1], was not drawn. The algorithm ends normally, because only the mean over all possible draws, weighted by their probabilities, is AB, not the result of every run.',
      },
      valori: { A: [[1, 2, 0], [0, 1, 3]], B: [[1, 0], [2, 1], [0, 1]], p: [0.5, 0.25, 0.25], t: [3, 1] },
      final: 'gata',
    },
    {
      id: 'probabilitati-optime',
      titlu: { ro: 'probabilități proporționale cu ‖a_i‖ ‖b_i‖', en: 'probabilities proportional to ‖a_i‖ ‖b_i‖' },
      explicatie: {
        ro: '‖a_i‖ ‖b_i‖ este 1, 5 și 3, deci p = (1/9, 5/9, 1/3): termenul mare, a_2 b_2ᵀ, este extras mai des. Cu indicii 2, 2 și 3, C = [4.8 2.4; 2.4 4.2], la distanța ≈ 0.63 de AB = [5 2; 2 4]. Dintre toate probabilitățile, acestea fac cea mai mică media lui ‖X − AB‖_F²: 32, față de 89 cu p = (0.5, 0.25, 0.25).',
        en: '‖a_i‖ ‖b_i‖ is 1, 5 and 3, so p = (1/9, 5/9, 1/3): the large term, a_2 b_2ᵀ, is drawn more often. With the indices 2, 2 and 3, C = [4.8 2.4; 2.4 4.2], at the distance ≈ 0.63 from AB = [5 2; 2 4]. Of all the probabilities, these make the mean of ‖X − AB‖_F² the smallest: 32, against 89 with p = (0.5, 0.25, 0.25).',
      },
      valori: { A: [[1, 2, 0], [0, 1, 3]], B: [[1, 0], [2, 1], [0, 1]], p: [1 / 9, 5 / 9, 1 / 3], t: [2, 2, 3] },
      final: 'gata',
    },
    {
      id: 'probabilitate-nula',
      titlu: { ro: 'indicele extras are probabilitatea 0', en: 'the drawn index has probability 0' },
      explicatie: {
        ro: 'p_3 = 0, iar indicele 3 apare în t: împărțirea la p_3 nu se poate face, deci algoritmul se oprește. Un indice cu probabilitatea 0 nu poate fi extras, deci acest t nu vine din extrageri cu probabilitățile din p.',
        en: 'p_3 = 0 and index 3 appears in t: the division by p_3 cannot be done, so the algorithm stops. An index with probability 0 cannot be drawn, so this t does not come from draws with the probabilities in p.',
      },
      valori: { A: [[1, 2, 0], [0, 1, 3]], B: [[1, 0], [2, 1], [0, 1]], p: [0.5, 0.5, 0], t: [3] },
      final: 'eroare',
    },
    {
      id: 'termen-pierdut',
      titlu: { ro: 'un termen nenul cu probabilitatea 0 se pierde', en: 'a nonzero term with probability 0 is lost' },
      explicatie: {
        ro: 'p_3 = 0, deci termenul a_3 b_3ᵀ = [0 0; 0 3] nu este extras niciodată. C iese [5 2; 2 1], iar tot [5 2; 2 1] este și media după toate extragerile posibile, fiecare socotită cu probabilitatea ei, nu AB = [5 2; 2 4]: oricâte extrageri s-ar face, c_22 rămâne în medie cu 3 mai mic, fără niciun semnal. La un termen nul, probabilitatea 0 nu schimbă media.',
        en: 'p_3 = 0, so the term a_3 b_3ᵀ = [0 0; 0 3] is never drawn. C comes out [5 2; 2 1], and [5 2; 2 1] is also the mean over all possible draws, weighted by their probabilities, not AB = [5 2; 2 4]: however many draws are made, c_22 stays on average 3 too small, with no signal. For a zero term, probability 0 does not change the mean.',
      },
      valori: { A: [[1, 2, 0], [0, 1, 3]], B: [[1, 0], [2, 1], [0, 1]], p: [0.5, 0.5, 0], t: [1, 2] },
      final: 'gata',
    },
    {
      id: 'suma-4',
      titlu: { ro: 'ponderi cu suma 4, nu probabilități', en: 'weights that add up to 4, not probabilities' },
      explicatie: {
        ro: 'Ponderile 2, 1 și 1 au suma 4. Cu aceiași indici ca la p = (0.5, 0.25, 0.25), C iese [1.25 0.5; 0.5 1], adică AB/4, fără niciun semnal: fiecare termen este împărțit la un număr de 4 ori mai mare decât probabilitatea lui. Împărțite la suma lor, ponderile devin probabilitățile (0.5, 0.25, 0.25).',
        en: 'The weights 2, 1 and 1 add up to 4. With the same indices as for p = (0.5, 0.25, 0.25), C comes out [1.25 0.5; 0.5 1], that is AB/4, with no signal: every term is divided by a number 4 times larger than its probability. Divided by their sum, the weights become the probabilities (0.5, 0.25, 0.25).',
      },
      valori: { A: [[1, 2, 0], [0, 1, 3]], B: [[1, 0], [2, 1], [0, 1]], p: [2, 1, 1], t: [1, 1, 2, 3] },
      final: 'gata',
    },
    {
      id: 'indice-prea-mare',
      titlu: { ro: 'un indice mai mare decât l', en: 'an index larger than l' },
      explicatie: {
        ro: 't_2 = 4, dar A are doar l = 3 coloane, iar B doar 3 linii: la a doua extragere nu există nici coloana, nici linia cerută, deci algoritmul se oprește.',
        en: 't_2 = 4, but A has only l = 3 columns and B only 3 rows: at the second draw neither the column nor the row asked for exists, so the algorithm stops.',
      },
      valori: { A: [[1, 2, 0], [0, 1, 3]], B: [[1, 0], [2, 1], [0, 1]], p: [0.5, 0.25, 0.25], t: [1, 4] },
      final: 'eroare',
    },
    {
      id: 'indice-neintreg',
      titlu: { ro: 'un indice care nu este întreg', en: 'an index that is not an integer' },
      explicatie: {
        ro: 't_1 = 1.5 nu este numărul unei coloane, deci algoritmul se oprește la prima extragere. Componentele lui t sunt numere de coloane, nu probabilități sau ponderi.',
        en: 't_1 = 1.5 is not the number of a column, so the algorithm stops at the first draw. The components of t are column numbers, not probabilities or weights.',
      },
      valori: { A: [[1, 2, 0], [0, 1, 3]], B: [[1, 0], [2, 1], [0, 1]], p: [0.5, 0.25, 0.25], t: [1.5] },
      final: 'eroare',
    },
  ],
  iesiri: ['C'],

  cost: { ro: '(3s + 1)mn flopi pentru s extrageri, față de 2mnl la produsul exact, fără costul extragerii indicilor și al probabilităților', en: '(3s + 1)mn flops for s draws, against 2mnl for the exact product, without the cost of drawing the indices and of the probabilities' },
  estimare: ({ forme: { A, B, t } }) => (3 * t[0] + 1) * A[0] * B[1],

  forma: 'C = \\frac{1}{s} \\sum_{k=1}^{s} \\frac{a_{t_k}\\, b_{t_k}^T}{p_{t_k}} \\approx A B',
  etape: [
    {
      linii: [5, 5],
      tex: 'i = t_k',
      text: { ro: 'indicele ieșit la extragerea k', en: 'the index that came up at draw k' },
    },
    {
      linii: [6, 6],
      tex: 'X = \\dfrac{a_i\\, b_i^T}{p_i}',
      text: { ro: 'produsul dintre coloana i a lui A și linia i a lui B, împărțit la p_i; iese o matrice m × n de rang cel mult 1, iar când toate probabilitățile sunt pozitive, media ei după toate extragerile posibile, fiecare socotită cu probabilitatea ei, este AB', en: 'the product of column i of A and row i of B, divided by p_i; the result is an m × n matrix of rank at most 1, and when all the probabilities are positive, its mean over all possible draws, weighted by their probabilities, is AB' },
      notiuni: ['produs_exterior', 'estimator_nedeplasat'],
    },
    {
      linii: [7, 8],
      tex: 'C = \\frac{1}{s} \\sum_{k=1}^{s} X',
      text: { ro: 'media celor s matrice X: suma lor, apoi împărțirea la s', en: 'the mean of the s matrices X: their sum, then the division by s' },
    },
  ],
  notiuni: ['matrice', 'vector', 'matmul', 'norma_matriceala', 'importance_sampling', 'flop'],

  legaturi: [
    {
      cu: 'matmul',
      fel: 'metoda',
      schimbare: {
        ro: 'Din cei l termeni a_i b_iᵀ ai produsului adună doar s, extrași la întâmplare și împărțiți la probabilitatea lor.',
        en: 'Of the l terms a_i b_iᵀ of the product it adds only s, drawn at random and divided by their probability.',
      },
      castig: {
        ro: 'MM_MC face (3s + 1)mn flopi, fără extragerea indicilor și calculul probabilităților, față de 2mnl la matmul, deci mai puțini doar când 3s + 1 < 2l, iar C este numai o aproximare a lui AB, cu distanța tipică proporțională cu 1/√s. Probabilitățile proporționale cu ‖a_i‖ ‖b_i‖, care fac distanța tipică cea mai mică, cer ≈ 2(m + n)l flopi.',
        en: 'MM_MC does (3s + 1)mn flops, without drawing the indices and computing the probabilities, against 2mnl for matmul, so fewer only when 3s + 1 < 2l, and C is only an approximation of AB, with a typical distance proportional to 1/√s. The probabilities proportional to ‖a_i‖ ‖b_i‖, which make the typical distance the smallest, take ≈ 2(m + n)l flops.',
      },
    },
  ],

  vederi: [{ nume: 'AB', text: { ro: 'produsul exact, pe care îl aproximează C; algoritmul nu îl calculează', en: 'the exact product, which C approximates; the algorithm does not compute it' }, calcul: AB }],
  invariant: {
    tex: (m) => (m.final ? 'C = \\frac{1}{s} \\sum_{j=1}^{s} \\frac{a_{t_j} b_{t_j}^T}{p_{t_j}}' : m.completi === 0 ? 'C = 0' : m.completi === 1 ? 'C = \\frac{a_{t_1} b_{t_1}^T}{p_{t_1}}' : `C = \\sum_{j=1}^{${m.completi}} \\frac{a_{t_j} b_{t_j}^T}{p_{t_j}}`),
    text: (m) =>
      m.final
        ? { ro: 'Toate extragerile sunt făcute, iar după împărțirea la s matricea C este media matricelor X.', en: 'All the draws are done, and after the division by s the matrix C is the mean of the matrices X.' }
        : m.completi === 0
          ? { ro: 'Nicio extragere nu este încă făcută: C este matricea nulă.', en: 'No draw is done yet: C is the zero matrix.' }
          : {
              ro: cate(m.completi, 'C este matricea X a primei extrageri.', 'C este suma matricelor X ale primelor {0} extrageri.'),
              en: cate(m.completi, 'C is the matrix X of the first draw.', 'C is the sum of the matrices X of the first {0} draws.'),
            },
    abatere: (m) => {
      const [A, B, p, t] = [dinIntrari(m.intrari, 'A'), dinIntrari(m.intrari, 'B'), sir(m.intrari, 'p'), sir(m.intrari, 't')]
      const { S, marime } = suma(A, B, p, t.d.slice(0, m.completi))
      return normaMax(diferenta(dinIntrari(m.stare, 'C'), m.final ? impartita(S, t.n) : S)) / marime
    },
    seMentine: {
      text: {
        ro: 'La începutul pasului k, C este suma matricelor X ale primelor k − 1 extrageri: la k = 1 este matricea nulă, cum a fost declarată. Instrucțiunea C ← C + X îi adaugă matricea X a extragerii k, deci la sfârșitul pasului C este suma matricelor X ale primelor k extrageri.',
        en: 'At the start of step k, C is the sum of the matrices X of the first k − 1 draws: for k = 1 it is the zero matrix, as it was declared. The instruction C ← C + X adds to it the matrix X of draw k, so at the end of the step C is the sum of the matrices X of the first k draws.',
      },
      formula: '\\sum_{j=1}^{k} \\frac{a_{t_j} b_{t_j}^T}{p_{t_j}} = \\sum_{j=1}^{k-1} \\frac{a_{t_j} b_{t_j}^T}{p_{t_j}} + \\frac{a_{t_k} b_{t_k}^T}{p_{t_k}}',
    },
  },
  urmarite: [
    {
      nume: '\\|C_k - AB\\|_F',
      text: {
        ro: 'distanța până la AB a lui C_k, media primelor k matrice X; cu multe extrageri scade de regulă ca 1/√k, dar o extragere în plus o poate și mări',
        en: 'the distance to AB of C_k, the mean of the first k matrices X; with many draws it usually decreases like 1/√k, but one more draw can also increase it',
      },
      // in bucla C este suma, iar la iesirea din ea este deja impartita la s
      valoare: (m) => (m.completi === 0 ? null : norma2(diferenta(impartita(dinIntrari(m.stare, 'C'), m.final ? 1 : m.completi), AB(m)))),
    },
  ],

  numpy: [
    '# media matricelor a_i b_i^T / p_i pentru indicii din t, scrisa direct',
    'C_np = sum(np.outer(A[:, int(i) - 1], B[int(i) - 1, :]) / p[int(i) - 1] for i in t) / len(t)',
    dif('{C}', 'C_np'),
    '# produsul exact, pe care C il aproximeaza',
    'print("A @ B =", A @ B, sep="\\n")',
    'print("||C - AB||_F =", np.linalg.norm({C} - A @ B))',
  ],
  verifica: (d) => {
    const [A, B, p, t, C] = [matrice(d, 'A', 'intrari'), matrice(d, 'B', 'intrari'), vector(d, 'p', 'intrari'), vector(d, 't', 'intrari'), matrice(d, 'C', 'stare')]
    const { S, marime } = suma(A, B, p, t.d)
    const exact = produs(A, B)
    const norma = norma2(exact.d)
    const medie = dispersia(A, B, p)
    // ce depinde de extrageri nu este un reziduu: algoritmul promite doar media matricelor X
    const departare: Verificare[] =
      norma === 0
        ? []
        : [
            { text: { ro: '‖C − AB‖_F / ‖AB‖_F, distanța relativă până la produsul exact', en: '‖C − AB‖_F / ‖AB‖_F, the relative distance to the exact product' }, fel: 'valoare', valoare: norma2(diferenta(C, exact)) / norma },
            ...(medie === null ? [] : [{ text: { ro: 'distanța relativă tipică la s extrageri: radicalul mediei lui ‖C − AB‖_F² după toate extragerile posibile, fiecare socotită cu probabilitatea ei, împărțit la ‖AB‖_F', en: 'the typical relative distance for s draws: the square root of the mean of ‖C − AB‖_F² over all possible draws, weighted by their probabilities, divided by ‖AB‖_F' }, fel: 'valoare' as const, valoare: Math.sqrt(medie / t.n) / norma }]),
          ]
    return [reziduu({ ro: 'C față de media matricelor a_i b_iᵀ / p_i, recalculată', en: 'C against the mean of the matrices a_i b_iᵀ / p_i, recomputed' }, C, impartita(S, t.n), marime), ...departare]
  },
  teste: {
    forme: [{ A: [2, 3], B: [3, 2], p: [3, 1], t: [4, 1] }, { A: [3, 5], B: [5, 2], p: [5, 1], t: [2, 1] }, { A: [1, 1], B: [1, 1], p: [1, 1], t: [1, 1] }],
    // numarul de extrageri nu creste cu n
    cost: {
      intrari: (n, r) => {
        const ponderi = Array.from({ length: n }, () => 1 + r())
        const total = ponderi.reduce((s, x) => s + x, 0)
        return { A: gen.aleatoare(n, n, r), B: gen.aleatoare(n, n, r), p: ponderi.map((x) => x / total), t: Array.from({ length: 4 }, () => 1 + Math.floor(n * r())) }
      },
      ordin: 2,
      exact: true,
    },
    invariant: { intrari: (r) => ({ A: gen.aleatoare(3, 4, r), B: gen.aleatoare(4, 2, r), p: [0.1, 0.2, 0.3, 0.4], t: [4, 2, 3, 4, 1] }), pasi: 5 },
    stricat: ['B(i, :) / p_i', 'B(i, :)'],
  },
}

export default fisa
