// Celulele declarate cu "fie" care nu au încă valoare. În tablou ele au 0, dar acel 0 nu este rezultatul niciunui pas. Cât
// așteaptă una se hotărăște din ce poate scrie programul, nu doar din ce a scris rularea: altfel semnul ei ar spune dinainte
// ce ramură se ia.
import { ultimaLinie } from '../moment'
import type { Expr, Instr, Interval, Program, Tinta } from '../motor/ast'
import type { Rezultat } from '../motor/interpretor'
import type { Tablou } from '../motor/valori'

// Celula "nume:i:j" așteaptă de la pasul `de` până înaintea pasului `pana`.
export interface Asteptare {
  cheie: string
  de: number
  pana: number
}

type Scalari = Record<string, number>

const toate = (lista: Instr[]): Instr[] => lista.flatMap((s) => [s, ...toate('corp' in s ? s.corp : s.tip === 'daca' ? [...s.atunci, ...(s.altfel ?? [])] : [])])

// Un indice sau un capăt de buclă; NaN când nu se știe din scalarii dați (i_k, min(k+r, n)).
function intreg(e: Expr, s: Scalari): number {
  if (e.tip === 'num') return e.v
  if (e.tip === 'var') return s[e.nume] ?? NaN
  if (e.tip === 'neg') return -intreg(e.a, s)
  if (e.tip !== 'bin') return NaN
  const [a, b] = [intreg(e.a, s), intreg(e.b, s)]
  return e.op === '+' ? a + b : e.op === '-' ? a - b : e.op === '*' ? a * b : NaN
}

// Pozițiile unui indice pe o axă de lungime n; un capăt care nu se știe poate fi oriunde pe ea.
function pozitii(x: Expr | Interval | null, n: number, s: Scalari): number[] {
  const [de, la] = x === null ? [1, n] : x.tip === 'interval' ? [intreg(x.de, s), intreg(x.la, s)] : [intreg(x, s), intreg(x, s)]
  const prima = Number.isNaN(de) ? 1 : de
  return Array.from({ length: Math.max(0, (Number.isNaN(la) ? n : la) - prima + 1) }, (_, k) => prima + k)
}

const tinte = (s: Instr): Tinta[] => (s.tip === 'atrib' ? [s.tinta] : s.tip === 'schimb' ? [s.a, s.b] : s.tip === 'apel' ? s.tinte.map((nume) => ({ tip: 'var', nume })) : [])

// Celulele pe care le pot scrie instrucțiunile, oricare ar fi ramurile luate. La fiecare, dacă scrierea pornește de la ce este
// în ea, ca o sumă adunată termen cu termen: c_ij ← c_ij + a_ik b_kj.
function celuleScrise(lista: Instr[], scalari: Scalari, tablouri: Record<string, Tablou>): Map<string, boolean> {
  const rez = new Map<string, boolean>()
  const lungime = Math.max(0, ...Object.values(tablouri).flatMap((t) => (t.tip === 'vector' ? [t.n] : [t.m, t.n])))
  const pune = (i: Instr, s: Scalari) => {
    for (const t of tinte(i)) {
      const nume = tablouri[t.nume] ? t.nume : t.nume.toUpperCase()
      const tab = tablouri[nume]
      if (!tab) continue
      const axe = tab.tip === 'vector' ? [tab.n] : [tab.m, tab.n]
      const indici = t.tip === 'var' ? axe.map(() => null) : t.idx
      if (indici.length !== axe.length) continue
      const aduna = i.tip === 'atrib' && JSON.stringify(i.expr).includes(JSON.stringify(t))
      const coloane = axe.length > 1 ? pozitii(indici[1], axe[1], s) : [1]
      for (const a of pozitii(indici[0], axe[0], s)) for (const b of coloane) rez.set(`${nume}:${a}:${b}`, aduna && (rez.get(`${nume}:${a}:${b}`) ?? true))
    }
  }
  const bucla = (b: { var: string; de: Expr; la: Expr; pas?: Expr }, s: Scalari, corp: (s: Scalari) => void) => {
    const [de, la, pas] = [intreg(b.de, s), intreg(b.la, s), b.pas ? intreg(b.pas, s) : 1]
    // o buclă mai lungă decât orice tablou nu se parcurge: variabila ei se socotește necunoscută
    if (!pas || Number.isNaN(de + la) || (la - de) / pas >= lungime) return corp({ ...s, [b.var]: NaN })
    for (let k = de; pas > 0 ? k <= la : k >= la; k += pas) corp({ ...s, [b.var]: k })
  }
  const parcurge = (lista: Instr[], s: Scalari): void => {
    for (const i of lista) {
      if (i.tip === 'pentru') bucla(i, s, (s) => parcurge(i.corp, s))
      else if (i.tip === 'cattimp') parcurge(i.corp, s)
      else if (i.tip === 'daca') parcurge([...i.atunci, ...(i.altfel ?? [])], s)
      else if (i.tip === 'atrib' && i.bucla) bucla(i.bucla, s, (s) => pune(i, s))
      else pune(i, s)
    }
  }
  parcurge(lista, scalari)
  return rez
}

// Scalarii care au aceeași valoare oriunde în `lista`: fără variabilele buclelor ei și fără cei pe care îi scrie.
function neschimbati(lista: Instr[], scalari: Scalari): Scalari {
  const scrisi = new Set(toate(lista).flatMap((s) => (s.tip === 'pentru' ? [s.var] : [...tinte(s).map((t) => (t.tip === 'elem' ? t.sursa : t.nume)), ...(s.tip === 'atrib' && s.bucla ? [s.bucla.var] : [])])))
  return Object.fromEntries(Object.entries(scalari).filter(([nume]) => !scrisi.has(nume)))
}

// O celulă așteaptă până la pasul care o scrie prima dată sau, dacă nu o scrie niciunul, până după ultima condiție care a
// sărit instrucțiunea în stare să o scrie: β_k la QR, la un pas k cu σ = 0. Nu așteaptă:
// - una citită înainte să fie scrisă: 0 este chiar valoarea ei, de la care pornește suma (c_ij la matmul);
// - una pe care nu o poate scrie nicio linie: rămâne zero la orice intrări (deasupra diagonalei lui L la S_LU).
// La o rulare oprită, una pe care o mai putea scrie un pas de după oprire rămâne fără valoare până la capăt.
export function asteptari(program: Program, rez: Rezultat): Asteptare[] {
  const incheiate: Asteptare[] = []
  const deschise = new Map<string, number>()
  const instructiuni = toate(program.instr)
  const scriabile = celuleScrise(program.instr, neschimbati(program.instr, rez.scalari), rez.stare)
  // condițiile întâlnite, ultima întâi, cu celulele liniilor pe care le-a sărit fiecare; ele se caută doar la nevoie
  const conditii: { idx: number; sarite: () => Map<string, boolean> }[] = []
  const sarita = (cheie: string): number | undefined => {
    const ultima = scriabile.get(cheie) === false && conditii.find((c) => c.idx > deschise.get(cheie)! && c.sarite().get(cheie) === false)
    return ultima ? ultima.idx + 1 : undefined
  }
  const inchide = (cheie: string, pana: number | undefined) => {
    if (pana !== undefined) incheiate.push({ cheie, de: deschise.get(cheie)!, pana })
    deschise.delete(cheie)
  }
  rez.pasi.forEach((p, idx) => {
    for (const c of p.celule) {
      const cheie = `${c.nume}:${c.i}:${c.j ?? 1}`
      if (p.fel === 'fie') deschise.set(cheie, deschise.get(cheie) ?? idx)
      else if (deschise.has(cheie)) {
        const aduna = () => celuleScrise(instructiuni.filter((s) => s.linie === p.linie && s.tip === 'atrib'), p.scalari, rez.stare).get(cheie)
        inchide(cheie, c.rol === 'scris' && !aduna() ? idx : sarita(cheie))
      }
    }
    if (p.fel !== 'conditie' || !deschise.size) return
    const s = instructiuni.find((s) => s.linie === p.linie && (s.tip === 'daca' || s.tip === 'cattimp'))
    const lista = s?.tip === 'daca' ? (p.adevarat ? (s.altfel ?? []) : s.atunci) : s?.tip === 'cattimp' && !p.adevarat ? s.corp : []
    let celule: Map<string, boolean> | undefined
    if (lista.length) conditii.unshift({ idx, sarite: () => (celule ??= celuleScrise(lista, neschimbati(lista, p.scalari), rez.stare)) })
  })
  // de la linia opririi în jos, cu toată bucla în care s-a oprit
  const ramase = rez.final === 'gata' ? [] : program.instr.filter((s) => ultimaLinie(s) >= rez.pasi.at(-1)!.linie)
  const posibile = celuleScrise(ramase, neschimbati(ramase, rez.scalari), rez.stare)
  for (const cheie of [...deschise.keys()]) inchide(cheie, sarita(cheie) ?? (posibile.get(cheie) === false ? Infinity : undefined))
  return incheiate
}
