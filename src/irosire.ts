// Munca irosită: câți dintre flopii unei rulări au avut un operand exact zero și la ce pași, câți ar
// rămâne fără zerourile din întâmplare și câți flopi a costat fiecare celulă.
import type { Program } from './motor/ast'
import { urma, type Intrari, type Rezultat } from './motor/interpretor'
import { rndDeterminist } from './natura'

export interface Irosire {
  flopi: number
  irositi: number
  // pașii la care s-a irosit ceva, pentru riglă
  pasi: number[]
}

export function irosire(rez: Rezultat): Irosire {
  const pasi = rez.pasi.flatMap((p, k) => (p.irositi > (rez.pasi[k - 1]?.irositi ?? 0) ? [k] : []))
  return { flopi: rez.flopi, irositi: rez.irositi, pasi }
}

// Intrări vecine: fiecare număr nenul dintr-un tablou înmulțit cu un factor între 0.999 și 1.001,
// același pe pozițiile simetrice ale unei matrice simetrice. Tiparul de zerouri, simetria și, dacă
// matricea nu este aproape singulară, pozitiv definirea rămân, iar un zero dat la calcul de o
// potrivire între valori dispare. Scalarii (lățimi, indici, toleranțe) nu se schimbă.
export function vecine(intrari: Intrari, samanta: number): Intrari {
  const rnd = rndDeterminist(samanta)
  const factor = () => 1 + (rnd() - 0.5) * 2e-3
  const vecin = (v: Intrari[string]): Intrari[string] => {
    if (typeof v === 'number') return v
    if (!Array.isArray(v[0])) return (v as number[]).map((x) => x * factor())
    const A = v as number[][]
    const F = A.map((l) => l.map(factor))
    const simetrica = A.length === A[0].length && A.every((l, i) => l.every((x, j) => x === A[j][i]))
    return A.map((l, i) => l.map((x, j) => x * (simetrica && j > i ? F[j][i] : F[i][j])))
  }
  return Object.fromEntries(Object.entries(intrari).map(([nume, v]) => [nume, vecin(v)]))
}

const drum = (rez: Rezultat): string => JSON.stringify(rez.pasi.map((p) => [p.linie, p.celule]))

// Flopii folositori ai programului pe tiparul de zerouri al intrărilor: ținta unui exercițiu de
// adaptare fără soluție cunoscută. Se numără pe valori vecine, ca un zero din întâmplare să nu treacă
// drept structură, dar numai dacă rularea vecină trece prin aceiași pași și aceleași celule: la o
// egalitate de pivoți poate alege altă linie, de aceea se încearcă mai multe semințe. Când niciuna nu
// se potrivește, se numără pe valorile date.
export function restulUtil(program: Program, intrari: Intrari): number {
  const proprie = urma(program, intrari)
  const drumul = drum(proprie)
  let rez = proprie
  for (let samanta = 1; samanta <= 12 && rez === proprie; samanta++) {
    const vecina = urma(program, vecine(intrari, samanta))
    if (drum(vecina) === drumul) rez = vecina
  }
  return rez.flopi - rez.irositi
}

export interface HartaFlopi {
  // pe fiecare tablou, câți flopi a costat fiecare element, pe linii, ca în `Tablou.d`
  tablouri: Map<string, number[]>
  // flopii care nu cad pe nicio celulă: au dat un număr sau un tablou intermediar, ori s-au făcut
  // într-un algoritm apelat, care are harta lui
  peScalari: number
}

export function hartaFlopilor(rez: Rezultat): HartaFlopi {
  const tablouri = new Map(Object.entries(rez.stare).map(([nume, t]) => [nume, t.d.map(() => 0)]))
  let peScalari = 0
  rez.pasi.forEach((p, k) => {
    const flopi = p.flopi - (rez.pasi[k - 1]?.flopi ?? 0)
    const scrise = p.fel === 'apel' ? [] : p.celule.filter((c) => c.rol === 'scris')
    // Un pas care scrie o singură celulă a lucrat tot pentru ea. La unul care scrie mai multe, o
    // operație al cărei rezultat are câte un element pentru fiecare le-a costat pe toate la fel; o
    // normă sau un produs scalar din aceeași formulă nu ține de nicio celulă.
    const comuni = (p.operatii ?? []).filter((o) => o.rezultat.m * o.rezultat.n === scrise.length)
    const peCelula = scrise.length === 1 ? flopi : comuni.reduce((s, o) => s + o.flopi, 0) / (scrise.length || 1)
    peScalari += flopi - peCelula * scrise.length
    for (const c of scrise) {
      const t = rez.stare[c.nume]
      const n = t.tip === 'matrice' ? t.n : 1
      const loc = (c.i - 1) * n + (c.j ?? 1) - 1
      // o celulă a unui tablou înlocuit apoi cu unul mai mic nu mai este în grilă
      if ((c.j ?? 1) <= n && loc < t.d.length) tablouri.get(c.nume)![loc] += peCelula
      else peScalari += peCelula
    }
  })
  return { tablouri, peScalari }
}
