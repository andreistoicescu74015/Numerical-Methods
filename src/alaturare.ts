// Potrivirea pas cu pas a două rulări ale aceluiași program, cu altă precizie sau cu alte valori: până la
// ce pas vorbesc despre aceleași celule, deci până unde se pot compara valorile lor.
import type { Pas, Rezultat } from './motor/interpretor'

export interface Alaturare {
  // câți pași de la început se potrivesc
  comuni: number
  // primul pas care nu se potrivește. 'ramura': o condiție a dat alt rezultat sau o buclă are alt interval;
  // 'celule': aceeași linie, pe alte celule (alt pivot); 'sfarsit': una dintre rulări se oprește aici, cu
  // eroare, iar cealaltă merge mai departe
  desprindere: { pas: number; fel: 'ramura' | 'celule' | 'sfarsit' } | null
  // Cu ce se compară prima rulare după desprindere. 'rezultat': a doua a ieșit din bucla "cât timp" și s-a
  // încheiat, iar prima continuă (o metodă iterativă cu t cifre), deci rămâne rezultatul ei final
  dupa: 'rezultat' | 'nimic'
}

const aceleasiCelule = (x: Pas, y: Pas): boolean =>
  x.celule.length === y.celule.length &&
  x.celule.every((c, i) => {
    const d = y.celule[i]
    return c.nume === d.nume && c.i === d.i && c.j === d.j && c.rol === d.rol
  })

// Doi pași se potrivesc când au aceeași linie, același fel și aceleași celule cu aceleași roluri: la
// pivotare liniile sunt aceleași și când pivotul este altul. De la primul pas care nu se potrivește nu se
// mai caută nimic: tablourile nu mai țin aceleași lucruri. O urmă se încheie mereu cu un pas 'final',
// deci două urme care se potrivesc până la capătul uneia au aceeași lungime.
export function alatura(a: Rezultat, b: Rezultat): Alaturare {
  const pas = a.pasi.findIndex((x, k) => {
    const y = b.pasi[k]
    return x.linie !== y.linie || x.fel !== y.fel || !aceleasiCelule(x, y)
  })
  if (pas < 0) return { comuni: a.pasi.length, desprindere: null, dupa: 'nimic' }
  const [x, y] = [a.pasi[pas], b.pasi[pas]]
  const [u, v] = [a.pasi[pas - 1], b.pasi[pas - 1]]
  const altaConditie = u?.adevarat !== v?.adevarat
  const fel = !altaConditie && (x.fel === 'final' || y.fel === 'final') ? 'sfarsit' : altaConditie || x.linie !== y.linie || x.fel !== y.fel ? 'ramura' : 'celule'
  // `iteratie` au doar condițiile buclelor "cât timp"; după ieșire, a doua rulare nu mai are voie să facă
  // nimic, altfel rezultatul ei final nu mai este cel al buclei
  const iesita = altaConditie && !!u.iteratie && y.final === 'gata'
  return { comuni: pas, desprindere: { pas, fel }, dupa: iesita ? 'rezultat' : 'nimic' }
}
