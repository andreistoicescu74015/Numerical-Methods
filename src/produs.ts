// Formula invariantului scrisă cu numere: "A_2 = M_1 P_1 A" devine matricea curentă, egală cu produsul celor trei
// matrice. Se citește chiar formula din fișă, literă cu literă: M_1 este matricea etapei la pasul 1, L și U sunt
// matricele din formulă, celelalte sunt tablourile rulării. O formulă care nu este doar un produs (y împărțit la
// norma lui, un produs prescurtat cu puncte) nu are formă cu numere.
import type { Algoritm } from './biblioteca/tipuri'
import { fmtCelula } from './componente/Grila'
import type { Granita } from './moment'
import { moment } from './moment'
import type { Program } from './motor/ast'
import type { Intrari, Rezultat } from './motor/interpretor'
import { normaMax, produs, transpusa } from './motor/numeric'
import { citeste, linii, matriceDin, matriceNoua, scrie, type Matrice, type Tablou } from './motor/valori'
import { esteZgomot, scara } from './straturi'

export interface MatriceScrisa {
  // textele elementelor, linie cu linie
  linii: string[][]
  // în primele atâtea coloane, zerourile de sub diagonală sunt cele făcute de algoritm
  zerouri: number
}

// O egalitate: factorii din stânga și cei din dreapta, în ordinea din formulă.
export interface Egalitate {
  stanga: MatriceScrisa[]
  dreapta: MatriceScrisa[]
}

export interface RulareScrisa {
  program: Program
  rez: Rezultat
  intrari: Intrari
  // cifrele semnificative ale rulării; 0 pentru dubla precizie
  cifre: number
}

// Rândurile încap în coloana din dreapta de la 1280 px: 283 px de text, la litera de 12 px a matricelor.
const LATIME = 23.5
const RANDURI = 2
const LINII = 4

// Lățimile cifrelor fontului KaTeX_Main, în em, și spațiile din VederiPas.css: 0.9 între coloane, 0.9 pentru cele
// două paranteze ale unei matrice, 0.25 între doi factori, 1.4 pentru semnul egal.
const latimeNumar = (s: string): number => [...s].reduce((l, c) => l + (c === '-' ? 0.78 : c === '.' ? 0.28 : 0.5), 0)
const latimeMatrice = ({ linii }: MatriceScrisa): number => linii[0].reduce((l, _, j) => l + Math.max(...linii.map((r) => latimeNumar(r[j]))) + (j > 0 ? 0.9 : 0), 0.9)
export const latimeProdus = (factori: MatriceScrisa[]): number => factori.reduce((l, f) => l + latimeMatrice(f) + 0.25, -0.25)

// Câte rânduri ocupă o egalitate: unul, sau două, cu partea din dreapta sub cea din stânga.
function randuri({ stanga, dreapta }: Egalitate): number {
  const [s, d] = [latimeProdus(stanga) + 1.4, latimeProdus(dreapta)]
  return s + d <= LATIME ? 1 : Math.max(s, d) <= LATIME ? 2 : Infinity
}

// Regula după care se arată numerele: cel mult două rânduri de matrice în coloana cea mai îngustă a paginii și cel
// mult patru linii într-o matrice. Nu depinde de fereastră, ca aceeași vedere să aibă același conținut peste tot.
export const incape = (egalitati: Egalitate[]): boolean =>
  egalitati.every((e) => [...e.stanga, ...e.dreapta].every((f) => f.linii.length <= LINII)) && egalitati.reduce((s, e) => s + randuri(e), 0) <= RANDURI

// Produsul numerelor de pe ecran; null când factorii nu se potrivesc.
function inmultite(l: MatriceScrisa[]): Matrice | null {
  const [prima, ...rest] = l.map((m) => matriceDin(m.linii.map((r) => r.map((x) => (x === '≈0' ? 0 : Number(x))))))
  return rest.reduce<Matrice | null>((P, F) => (P && P.n === F.m ? produs(P, F) : null), prima)
}

// Numerele de pe ecran respectă ele însele egalitatea: partea din dreapta, înmulțită așa cum este scrisă, se abate de la
// cea din stânga cu cel mult 0.002 din cel mai mare element al ei, cât lasă cele patru cifre scrise, iar într-o rulare cu
// t cifre, cu cel mult 10^(1-t). Față de factori abaterea ar trece neobservată: când ei sunt de ordinul lui 10^20, orice
// matrice cu elemente obișnuite pare produsul lor.
export function iese({ stanga, dreapta }: Egalitate, cifre: number): boolean {
  const [S, D] = [inmultite(stanga), inmultite(dreapta)]
  return !!S && !!D && S.m === D.m && S.n === D.n && normaMax(S.d.map((x, k) => x - D.d[k])) <= Math.max(2e-3, cifre > 0 ? 10 ** (1 - cifre) : 0) * normaMax(S.d)
}

const caMatrice = (t: Tablou): Matrice => (t.tip === 'matrice' ? t : { ...matriceNoua(t.n, 1), d: [...t.d] })

// "1:2", ":", "n-1:n", ca prima și ultima poziție dintr-o dimensiune de mărimea n
function interval(text: string, n: number): [number, number] | null {
  if (text === ':') return [1, n]
  const capat = (s: string): number | null => (/^\d+$/.test(s) ? Number(s) : s === 'n' ? n : /^n-\d+$/.test(s) ? n - Number(s.slice(2)) : null)
  const [de, la] = text.split(':').map(capat)
  return de && la && de <= la && la <= n ? [de, la] : null
}

// un factor al formulei: litera, indicele, blocul și transpunerea
const FACTOR = /([A-Za-z])(?:_\{?(\d+)\}?)?(?:\(([^()]+)\))?(\^T)?/y

interface Factor {
  nume: string
  indice?: number
  bloc?: string
  transpus: boolean
}

// Factorii unei părți a egalității; null când partea are și altceva decât un produs.
export function factori(tex: string): Factor[] | null {
  const s = tex.replace(/\\[!,]|\s/g, '')
  const lista: Factor[] = []
  FACTOR.lastIndex = 0
  while (FACTOR.lastIndex < s.length) {
    const m = FACTOR.exec(s)
    if (!m) return null
    lista.push({ nume: m[1], indice: m[2] ? Number(m[2]) : undefined, bloc: m[3], transpus: !!m[4] })
  }
  return lista.length ? lista : null
}

// Formula invariantului cu numere, la granița `g` a buclei principale. null: înaintea primului pas încheiat, unde
// formula nu are încă numere; când nu este un produs; când numerele nu o respectă, pentru că egalitatea scrisă ar fi
// falsă; când nu încap.
export function produsCuNumere(alg: Pick<Algoritm, 'fisa'>, r: RulareScrisa, granite: Granita[], g: Granita): Egalitate[] | null {
  const fisa = alg.fisa
  if (!fisa?.invariant || g.completi === 0) return null
  const la = (pas: number) => moment(fisa, r.program, r.rez, r.intrari, pas)
  const m = la(g.pas)

  const intreaga = ({ nume, indice }: Factor): Matrice | null => {
    if (indice !== undefined) {
      // M_1 are numerele ei la sfârșitul pasului 1, înaintea graniței următoare
      const pas = granite.find((x) => x.completi === indice)?.pas
      const matrice = fisa.etape.find((e) => e.matrice?.nume === `${nume}_k`)?.matrice
      const t = pas !== undefined && matrice?.calcul(la(pas - 1))
      return t && !('tablou' in t) ? caMatrice(t) : null
    }
    const vedere = fisa.vederi?.find((v) => v.nume === nume)?.calcul(m)
    // o matrice din formulă cu elemente încă necalculate are aici 0 în locul lor; blocul citit din ea nu le atinge
    if (vedere) return caMatrice('tablou' in vedere ? vedere.tablou : vedere)
    const t = m.intrari[nume] ?? m.stare[nume]
    return typeof t === 'object' ? caMatrice(t) : null
  }

  const valoare = (f: Factor): Matrice | null => {
    const M = intreaga(f)
    if (!M) return null
    let B = M
    if (f.bloc) {
      const [peLinii, peColoane = ':'] = f.bloc.split(',')
      const [i, j] = [interval(peLinii, M.m), interval(peColoane, M.n)]
      if (!i || !j) return null
      B = matriceNoua(i[1] - i[0] + 1, j[1] - j[0] + 1)
      for (let a = 1; a <= B.m; a++) for (let b = 1; b <= B.n; b++) scrie(B, citeste(M, i[0] + a - 1, j[0] + b - 1), a, b)
    }
    return f.transpus ? transpusa(B) : B
  }

  // un zero ratat de rotunjiri se scrie ca în grilă
  const scris = (M: Matrice, zerouri = 0): MatriceScrisa => {
    const mare = scara(M.d)
    return { linii: linii(M).map((l) => l.map((x) => (esteZgomot(x, mare) ? '≈0' : fmtCelula(x)))), zerouri }
  }

  const egalitate = (tex: string): Egalitate | null => {
    const [st, dr, rest] = tex.split('=').map(factori)
    if (!st || !dr || rest !== undefined || st.length + dr.length < 3) return null
    const D = dr.map(valoare)
    if (!D.every((x) => x !== null)) return null
    const dreapta = D.map((x) => scris(x))
    // A_2, matricea curentă, se citește din tabloul ei: unde stau valorile păstrate, multiplicatorii sau vectorii
    // Householder, ea are zerouri
    if (st.length === 1 && st[0].indice === g.completi + 1) {
      const T = m.stare[st[0].nume]
      if (T?.tip !== 'matrice') return null
      const C = { ...T, d: [...T.d] }
      for (const c of m.pastrate(st[0].nume)) scrie(C, 0, ...(c.split(':').map(Number) as [number, number]))
      return { stanga: [scris(C, g.completi)], dreapta }
    }
    const S = st.map(valoare)
    return S.every((x) => x !== null) ? { stanga: S.map((x) => scris(x)), dreapta } : null
  }

  const lista = fisa.invariant.tex(m).split(/,?\s*\\q?quad\s*/).map(egalitate)
  const bune = lista.filter((e) => e !== null && iese(e, r.cifre)) as Egalitate[]
  return bune.length === lista.length && incape(bune) ? bune : null
}
