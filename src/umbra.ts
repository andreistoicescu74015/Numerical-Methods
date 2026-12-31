// Rularea cu t cifre lângă aceeași rulare în dublă precizie, numită "cu 16 cifre": câte cifre corecte mai
// are fiecare celulă și la ce pas se pierd. A doua rulare se face aici, deci umbra se cere doar când se arată.
import { alatura, type Alaturare } from './alaturare'
import { formateaza } from './i18n'
import type { Program } from './motor/ast'
import { stareLa, urma, type Intrari, type Rezultat } from './motor/interpretor'
import { getLimba } from './motor/mesaje'
import { matriceDin, vectorDin, type Tablou } from './motor/valori'
import { TEXTE_UMBRA } from './texte/umbra'
import './umbra.css'

export interface CelulaUmbra {
  cifre: number
  // valoarea din rularea cu 16 cifre, neatinsă
  exact: number
}

export interface Umbra {
  alaturare: Alaturare
  // cifrele corecte după pasul k (-1: înaintea primului pas), pe tablou și pe celula "i:j"; null când nu mai
  // este ce compara
  la: (k: number) => Map<string, Map<string, CelulaUmbra>> | null
  // cea mai mare eroare relativă după fiecare pas care scrie
  curba: { pas: number; eroare: number }[]
  // pasul la care curba crește cel mai mult, cel puțin de zece ori; null când nu sare nicăieri
  salt: number | null
}

// Câte cifre semnificative corecte are x față de `exact`, între 0 și t: x are d cifre corecte când abaterea
// nu trece de jumătate din unitatea cifrei a d-a a lui `exact`. Așa o simplă rotunjire la t cifre le are pe
// toate t (0.333 pentru 1/3), iar 0.334 are două. Un zero nu are cifre semnificative: când `exact` este 0,
// unitatea se ia după `scara`, cel mai mare element al intrărilor. Prima cifră se caută după rotunjirea la
// t cifre, ca un 1 ieșit 0.9999999999999998 în dublă precizie să se judece tot ca 1.
export function cifreCorecte(x: number, exact: number, t: number, scara: number): number {
  if (x === exact) return t
  const ordin = Math.floor(Math.log10(Math.abs(Number((exact || scara).toPrecision(t)))))
  // la o rotunjire de la jumătate, 10.25 la 10.3, scăderea în dublă precizie iese puțin peste 0.05
  const d = Math.floor(ordin + 1 - Math.log10(2 * Math.abs(x - exact)) + 1e-9)
  return Math.max(0, Math.min(t, d))
}

const eroare = (x: number, exact: number, scara: number): number => (x === exact ? 0 : Math.abs(x - exact) / (Math.abs(exact) || scara))

// Valorile cu 16 cifre față de care se compară: un zero ratat de rotunjirile lor (1e-16 lângă valori de
// ordinul 1) este un zero, altfel orice abatere față de el ar părea uriașă. Pragul este cel cu care grila
// scrie ≈0.
const faraZgomot = (d: number[]): number[] => {
  const prag = 1e-13 * Math.max(1, ...d.map(Math.abs))
  return d.map((y) => (Math.abs(y) < prag ? 0 : y))
}

const tablouri = (intrari: Intrari): [string, Tablou][] =>
  Object.entries(intrari).flatMap(([nume, v]) => (typeof v === 'number' ? [] : [[nume, Array.isArray(v[0]) ? matriceDin(v as number[][]) : vectorDin(v as number[])]]))

// null în dublă precizie: nu este ce compara
export function umbra(d: { program: Program; intrari: Intrari; rez: Rezultat; cifre: number }): Umbra | null {
  if (!d.cifre) return null
  const dublu = urma(d.program, d.intrari)
  const alaturare = alatura(d.rez, dublu)
  const inceput = tablouri(d.intrari)
  const scara = Math.max(0, ...inceput.flatMap(([, t]) => t.d.map(Math.abs))) || 1

  // tablourile rulării cu t cifre după pasul k, fiecare lângă același tablou din cea cu 16
  const perechi = (k: number): [string, Tablou, Tablou][] | null => {
    // înaintea primului pas valorile sunt intrările, rotunjite: au toate cifrele corecte
    if (k < 0) return inceput.map(([nume, t]) => [nume, t, t])
    const j = k < alaturare.comuni ? k : alaturare.dupa === 'rezultat' ? dublu.pasi.length - 1 : null
    if (j === null) return null
    const y = stareLa(dublu, j)
    // Din rezultatul final poate lipsi un tablou făcut abia într-o iterație la care rularea cu 16 cifre nu a
    // mai ajuns, sau poate avea altă mărime.
    return Object.entries(stareLa(d.rez, k)).flatMap(([nume, t]) => (y[nume]?.n === t.n && y[nume].d.length === t.d.length ? [[nume, t, y[nume]]] : []))
  }

  const la: Umbra['la'] = (k) => {
    const p = perechi(k)
    return (
      p &&
      new Map(
        p.map(([nume, x, y]) => {
          const n = x.tip === 'matrice' ? x.n : 1
          const fata = faraZgomot(y.d)
          return [nume, new Map(x.d.map((v, i) => [`${Math.floor(i / n) + 1}:${(i % n) + 1}`, { cifre: cifreCorecte(v, fata[i], d.cifre, scara), exact: y.d[i] }]))]
        }),
      )
    )
  }

  const curba: Umbra['curba'] = []
  for (let k = 0; k < d.rez.pasi.length; k++) {
    const pas = d.rez.pasi[k]
    if (!pas.scrieri.length && !pas.noi) continue
    const p = perechi(k)
    if (!p) break
    let mare = 0
    for (const [, x, y] of p) {
      const fata = faraZgomot(y.d)
      x.d.forEach((v, i) => (mare = Math.max(mare, eroare(v, fata[i], scara))))
    }
    curba.push({ pas: k, eroare: mare })
  }

  // creșterea se socotește față de cea mai mare eroare de dinainte, luată cel puțin cât o rotunjire la t
  // cifre: de la 0 la o rotunjire nu este un salt
  let salt: number | null = null
  let crestere = 10
  let inainte = 10 ** (1 - d.cifre) / 2
  for (const p of curba) {
    if (p.eroare / inainte > crestere) [crestere, salt] = [p.eroare / inainte, p.pas]
    inainte = Math.max(inainte, p.eroare)
  }
  return { alaturare, la, curba, salt }
}

// treapta benzii: nicio cifră, cel mult jumătate, mai mult de jumătate, toate
const treapta = (cifre: number, t: number): 0 | 1 | 2 | 3 => (cifre === 0 ? 0 : cifre === t ? 3 : 2 * cifre > t ? 2 : 1)

// Ce pune pe grila unui tablou, la pasul k: banda din josul celulei, prin clasa ei (umbra.css), și nota cu
// cifrele și valoarea cu 16 cifre. Fondul rămâne al rolului. Fără nimic de comparat, stratul este gol.
export function stratCifre(u: Umbra, k: number, tablou: string, t: number): { clasa: (i: number, j: number) => string | undefined; nota: (i: number, j: number) => string | undefined } {
  const celule = u.la(k)?.get(tablou)
  return {
    clasa: (i, j) => {
      const c = celule?.get(`${i}:${j}`)
      return c && `cifre-${treapta(c.cifre, t)}`
    },
    nota: (i, j) => {
      const c = celule?.get(`${i}:${j}`)
      return c && formateaza(getLimba(), TEXTE_UMBRA[c.cifre ? 'nota' : 'notaNiciuna'][getLimba()], c.cifre, t, c.exact)
    },
  }
}
