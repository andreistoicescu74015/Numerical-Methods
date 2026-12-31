// Structura tablourilor de-a lungul unei rulări: unde sunt zerourile, pe care le strică și pe care le face
// fiecare operație. Se citește dintr-o rulare vecină, cu numerele nenule din intrări puțin schimbate: un
// zero care ține de structură rămâne și acolo, unul dat de o potrivire a numerelor dispare. Rulările
// vecine se fac aici, deci filmul se cere o dată pe rulare și doar când se arată.
import { alatura } from './alaturare'
import { algoritm } from './biblioteca'
import { vecine } from './irosire'
import { ultimaLinie } from './moment'
import type { Instr, Program } from './motor/ast'
import { stareLa, urma, type Celula, type Intrari, type Pas, type Rezultat } from './motor/interpretor'
import { getLimba } from './motor/mesaje'
import { parseaza } from './motor/parser'
import { stareInitiala, type Oprire } from './niveluri'
import { TEXTE_STRUCTURA } from './texte/structura'
import './structura.css'

// 'umplut': era zero și a devenit nenul; 'nou': era nenul și a devenit zero
export type Semn = 'nenul' | 'zero' | 'umplut' | 'nou'

// cum le scrie cursul V pe slide-urile cu evoluția structurală a unei matrice
export const SEMNE: Record<Semn, string> = { nenul: '×', zero: '0', umplut: '+', nou: '∅' }

export interface TablouStructura {
  m: number
  n: number
  // pe linii, ca în `Tablou.d`
  semne: Semn[]
  // Ce nu se vede din semn. 'pastrat': zeroul nu este scris, în celulă stă un multiplicator sau o
  // componentă a lui u; 'intamplator': elementul nu este zero prin structură, dar valoarea lui de aici este 0
  adaos: ('pastrat' | 'intamplator' | null)[]
}

export interface FilmStructura {
  // Structura tabloului după oprirea `o`, față de cea dinaintea ei; null când tabloul nu există încă. La
  // 'inceput' și la un tablou abia făcut nu este cu ce se compara, deci semnele sunt doar × și 0.
  la: (o: Oprire, tablou: string) => TablouStructura | null
  // 'proprii': nicio rulare vecină nu face aceiași pași, deci zerourile sunt cele ale valorilor scrise
  sursa: 'vecine' | 'proprii'
}

// La o egalitate de pivoți valorile vecine pot alege altă linie, de aceea se încearcă mai multe semințe.
const SEMINTE = 12
// câte cifre are rularea de control, care deosebește un număr mic de un zero ratat de rotunjiri
const CIFRE_CONTROL = 14
const PRAG_ROTUNJIRE = 1e-10

const urmaApelului = (a: NonNullable<Pas['apel']>): Rezultat => urma(parseaza(algoritm(a.id)!.sursa), a.intrari, { date: a.date })

// Câți pași ai lui `rez` îi face la fel și `alta`, când tot ce scrie `rez` este între ei; altfel null.
// Rularea oprită la un pivot nul din întâmplare are așa o vecină, care merge mai departe: după oprire nu mai
// este nimic de citit. Un apel este un singur pas, deci pașii algoritmului chemat se compară separat.
function comuni(rez: Rezultat, alta: Rezultat): number | null {
  const nr = alatura(rez, alta).comuni
  if (rez.pasi.slice(nr).some((p) => p.scrieri.length || p.noi)) return null
  const apeluri = rez.pasi.slice(0, nr).every((p, k) => !p.apel || comuni(urmaApelului(p.apel), urmaApelului(alta.pasi[k].apel!)) !== null)
  return apeluri ? nr : null
}

// Ce ține o celulă de la pasul `pas` încolo. 'necalculat': "fie" a făcut-o, dar algoritmul nu a scris-o
// încă; 'pastrat': o valoare pusă în locul unui zero făcut de algoritm.
interface Continut {
  pas: number
  fel: 'valoare' | 'pastrat' | 'necalculat'
}
const cheie = (c: { nume: string; i: number; j?: number }): string => `${c.nume}:${c.i}:${c.j ?? 1}`

// Corpul buclei celei mai strânse în care este linia; o buclă cu o singură atribuire este doar forma lungă a
// lui "u_ik ← a_ik, i = k : m", deci nu se socotește. În afara buclelor, tot programul.
function corpul(lista: Instr[], linie: number, inAfara: [number, number] = [0, Infinity]): [number, number] {
  const s = lista.find((x) => x.linie <= linie && linie <= ultimaLinie(x))
  if (!s || s.linie === linie) return inAfara
  if (s.tip === 'daca') return corpul([...s.atunci, ...(s.altfel ?? [])], linie, inAfara)
  if (!('corp' in s) || (s.corp.length === 1 && s.corp[0].tip === 'atrib')) return inAfara
  return corpul(s.corp, linie, [s.linie + 1, ultimaLinie(s)])
}

// Istoria fiecărei celule scrise. O valoare etichetată cu μ sau u stă de obicei în locul unui zero, dar nu:
// - când este u_kj cu k ≤ j: un element al factorului U la LU, nu o componentă a unui vector Householder;
// - când celula era deja zero: un factor ținut în tabloul lui, nu peste A;
// - când celula primește înapoi un element al matricei în aceeași trecere a buclei: x_k ← u_k, apoi
//   x_k ← -σ, la RFG.
function istorii(program: Program, rez: Rezultat): Map<string, Continut[]> {
  const istorie = new Map<string, Continut[]>()
  const imprumutata = (k: number, c: Celula): boolean => {
    const [de, pana] = corpul(program.instr, rez.pasi[k].linie)
    for (let t = k + 1; t < rez.pasi.length; t++) {
      const p = rez.pasi[t]
      if (p.fel === 'final' || p.linie < de || p.linie > pana) return false
      if (p.fel === 'atrib' && p.celule.some((d) => d.rol === 'scris' && !d.mult && cheie(d) === cheie(c))) return true
    }
    return false
  }
  const pastrata = (p: Pas, k: number, c: Celula): boolean =>
    !!c.mult && !(c.litera === 'u' && c.i <= (c.j ?? 0)) && !p.scrieri.some((w) => w.vechi === 0 && cheie(w) === cheie(c)) && !imprumutata(k, c)
  rez.pasi.forEach((p, pas) => {
    const scrise = p.celule.filter((c) => c.rol === 'scris')
    let feluri: Continut['fel'][]
    // la o interschimbare, valorile păstrate se mută cu tot cu felul lor
    if (p.fel === 'schimb') feluri = scrise.map((c) => istorie.get(cheie(c))?.at(-1)?.fel ?? 'valoare').reverse()
    else if (p.apel) feluri = dinApel(p.apel, scrise)
    else feluri = scrise.map((c) => (p.fel === 'fie' ? 'necalculat' : pastrata(p, pas, c) ? 'pastrat' : 'valoare'))
    scrise.forEach((c, i) => {
      if (!istorie.has(cheie(c))) istorie.set(cheie(c), [])
      istorie.get(cheie(c))!.push({ pas, fel: feluri[i] })
    })
  })
  return istorie
}

// Tablourile scrise de un apel sunt ieșirile algoritmului chemat, în ordinea lor; ce ține fiecare celulă se
// află din rularea lui.
function dinApel(apel: NonNullable<Pas['apel']>, scrise: Celula[]): Continut['fel'][] {
  const alg = algoritm(apel.id)!
  const rez = urmaApelului(apel)
  const istorie = istorii(parseaza(alg.sursa), rez)
  const iesiri = alg.iesiri.filter((nume) => rez.stare[nume])
  const tinte = [...new Set(scrise.map((c) => c.nume))]
  return scrise.map((c) => (istorie.get(cheie({ ...c, nume: iesiri[tinte.indexOf(c.nume)] }))?.at(-1)?.fel === 'pastrat' ? 'pastrat' : 'valoare'))
}

interface Citire {
  sursa: FilmStructura['sursa']
  // rularea din care se citesc zerourile și câți pași ai ei sunt și ai rulării din scenă
  citita: Rezultat
  pasi: number
  // aceeași rulare cu mai puține cifre și câți pași îi are la fel
  control: Rezultat
  pasiControl: number
}

function alege(program: Program, intrari: Intrari, rez: Rezultat): Citire {
  const cuControl = (date: Intrari) => urma(program, date, { cifre: CIFRE_CONTROL })
  for (let samanta = 1; samanta <= SEMINTE; samanta++) {
    const date = vecine(intrari, samanta)
    const citita = urma(program, date)
    const nr = comuni(rez, citita)
    if (nr === null) continue
    const control = cuControl(date)
    const nrControl = comuni(rez, control)
    if (nrControl === null) continue
    const pasi = Math.min(nr, nrControl)
    return { sursa: 'vecine', citita, pasi, control, pasiControl: pasi }
  }
  const control = cuControl(intrari)
  return { sursa: 'proprii', citita: rez, pasi: rez.pasi.length, control, pasiControl: alatura(rez, control).comuni }
}

const starea = (rez: Rezultat, k: number) => (k < 0 ? stareInitiala(rez) : stareLa(rez, k))

export function film({ program, intrari, rez }: { program: Program; intrari: Intrari; rez: Rezultat }): FilmStructura {
  const { sursa, citita, pasi, control, pasiControl } = alege(program, intrari, rez)
  const istorie = istorii(program, citita)

  // Tabloul după un pas. Un număr este zero când este chiar 0 sau când este foarte mic și nu are nici prima
  // cifră la fel ca în rularea de control: un rest al rotunjirilor, ca 1e-16 lângă valori de ordinul 1. Un
  // pivot 1e-20 dat de student este mic, dar are toate cifrele, deci este nenul. Unde rularea de control a
  // luat alt drum, orice număr foarte mic este socotit zero.
  const tabloul = (pas: number, nume: string) => {
    const k = Math.min(pas, pasi - 1)
    const t = starea(citita, k)[nume]
    if (!t) return null
    const c = k < pasiControl ? starea(control, k)[nume].d : t.d.map(() => 0)
    const prag = PRAG_ROTUNJIRE * Math.max(1, ...t.d.map(Math.abs))
    const n = t.tip === 'matrice' ? t.n : 1
    const celule = t.d.map((x, i) => {
      const rest = Math.abs(x) < prag && Math.abs(x - c[i]) > Math.max(Math.abs(x), Math.abs(c[i])) / 2
      const fel = istorie.get(cheie({ nume, i: Math.floor(i / n) + 1, j: (i % n) + 1 }))?.filter((e) => e.pas <= k).at(-1)?.fel ?? 'valoare'
      const scris = x !== 0 && !rest
      return { fel, scris, nenul: scris && fel !== 'pastrat' }
    })
    return { m: t.d.length / n, n, celule }
  }

  return {
    sursa,
    la: (o, tablou) => {
      const acum = tabloul(o.pana, tablou)
      if (!acum) return null
      const dinainte = o.fel === 'inceput' ? null : tabloul(o.de - 1, tablou)
      const vechi = dinainte?.m === acum.m && dinainte.n === acum.n ? dinainte.celule : null
      const valori = starea(rez, o.pana)[tablou].d
      return {
        m: acum.m,
        n: acum.n,
        semne: acum.celule.map(({ nenul, fel }, i) => {
          const era = vechi?.[i]
          // o celulă fără valoare încă nu este un zero al matricei: prima ei valoare nu strică nimic
          if (!era || era.fel === 'necalculat' || fel === 'necalculat' || era.nenul === nenul) return nenul ? 'nenul' : 'zero'
          return nenul ? 'umplut' : 'nou'
        }),
        adaos: acum.celule.map(({ nenul, scris }, i) => (scris && !nenul ? 'pastrat' : nenul && valori[i] === 0 ? 'intamplator' : null)),
      }
    },
  }
}

// Ce pune pe grila tabloului: semnul în locul numărului, o clasă pentru semn și nota lui, în limba aleasă.
// Conturul și fondul rămân ale rolului.
export function stratStructura(s: TablouStructura): Record<'text' | 'clasa' | 'nota', (i: number, j: number) => string> {
  const loc = (i: number, j: number) => (i - 1) * s.n + j - 1
  const text = (c: keyof typeof TEXTE_STRUCTURA) => TEXTE_STRUCTURA[c][getLimba()]
  return {
    text: (i, j) => SEMNE[s.semne[loc(i, j)]],
    clasa: (i, j) => `semn-${s.semne[loc(i, j)]}`,
    nota: (i, j) => {
      const adaos = s.adaos[loc(i, j)]
      return `${text(s.semne[loc(i, j)])}${adaos ? `; ${text(adaos)}` : ''}`
    },
  }
}
