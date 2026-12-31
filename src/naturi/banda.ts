// Matrice bandă: elemente nenule doar pe cel mult r diagonale sub cea principală și q deasupra ei.
// Lățimile vin de la intrare (`latimi`) sau se citesc din matrice. Citite din ea, lățimile fac o bandă
// când măcar una este sub n - 1, deci superior Hessenberg (r = 1, q = n - 1) este bandă, ca în curs;
// orice matrice de ordin cel mult 2 este deja tridiagonală.
import { abatere, afaraBenzii, doarTiparul, inBanda, intre, latimiBanda, matrice, oarecare, semn, type DefNatura } from './_comun'

const natura: DefNatura = {
  id: 'banda',
  tip: 'matrice',
  patrata: true,
  aleator: { ro: 'aleator: bandă îngustă, cu elemente nenule pe marginile ei', en: 'random: a narrow band, with nonzero entries on its edges' },
  meniu: { ordine: 95, titlu: { ro: 'bandă', en: 'banded' } },
  notiune: 'banda',
  abateri: {
    naturaFaraBanda: {
      ro: '{0} nu este bandă: și colțul din stânga jos, ({1}, 1), și cel din dreapta sus, (1, {1}), sunt nenule, deci banda ar cuprinde toată matricea.',
      en: '{0} is not banded: both the bottom left corner, ({1}, 1), and the top right one, (1, {1}), are nonzero, so the band would be the whole matrix.',
    },
  },
  incalca(v, { latimi }) {
    if (latimi) return afaraBenzii(v, ...latimi)
    const n = v.length
    return n > 2 && latimiBanda(v).every((x) => x === n - 1) ? abatere('naturaFaraBanda', n) : null
  },
  // fără lățimi date nu se știe ce este în afara benzii: matricea rămâne cum era
  repara: { text: { ro: 'pune zerouri în afara benzii', en: 'put zeros outside the band' }, aplica: (v, l) => (l?.latimi ? doarTiparul(v, inBanda(...l.latimi)) : v) },
  genereaza({ forma: [m, n], latimi }, rnd) {
    // fără lățimi date: 1 sau 2, dar nu până în colțuri, ca zerourile să se vadă
    const mare = n > 2 ? Math.min(2, n - 2) : n - 1
    const [r, q] = latimi ?? [intre(rnd, Math.min(1, mare), mare), intre(rnd, Math.min(1, mare), mare)]
    return matrice(m, n, (i, j) => (!inBanda(r, q)(i, j) ? 0 : i - j === r || j - i === q ? semn(rnd) * intre(rnd, 1, 3) : oarecare(rnd)))
  },
  // orice valori în bandă și, fără lățimi date, orice lățimi, dar nu amândouă n - 1
  oricare({ forma: [m, n], latimi }, rnd) {
    const r = intre(rnd, 0, n - 1)
    const inauntru = inBanda(...(latimi ?? [r, intre(rnd, 0, r === n - 1 ? Math.max(0, n - 2) : n - 1)]))
    return matrice(m, n, (i, j) => (inauntru(i, j) ? oarecare(rnd) : 0))
  },
}

export default natura
