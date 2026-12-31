// Matrice superior Hessenberg nesingulară: naturile 'hessenberg' și 'nesingulara' împreună. Doar de generat. Spre
// deosebire de `genereaza` de la 'hessenberg', submatricele lider principale pot fi singulare, iar diagonala poate avea
// zerouri, ca pivotarea parțială să aibă ce muta.
import { dominanta, inBanda, intre, matrice, oarecare, pana, rang, semn, type DefNatura } from './_comun'

const inauntru = inBanda(1, Infinity)

const natura: DefNatura = {
  id: 'hessenbergNesingulara',
  tip: 'matrice',
  patrata: true,
  aleator: { ro: 'aleator: superior Hessenberg, nesingulară', en: 'random: upper Hessenberg, nonsingular' },
  implica: [{ id: 'hessenberg' }, { id: 'nesingulara' }],
  // subdiagonala și colțul din dreapta sus sunt nenule, ca matricea să nu fie triunghiulară sau o bandă mai îngustă
  genereaza: ({ forma: [m, n] }, rnd) =>
    pana(
      () => matrice(m, n, (i, j) => (!inauntru(i, j) ? 0 : i - j === 1 || j - i === n - 1 ? semn(rnd) * intre(rnd, 1, 5) : oarecare(rnd))),
      (A) => rang(A) === n,
      () => dominanta(m, n, rnd, inauntru),
    ),
}

export default natura
