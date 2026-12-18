// Matrice patrata strict diagonal dominanta pe linii: o conditie suficienta de convergenta pentru
// Jacobi si Gauss-Seidel. Doar de generat.
import { dominanta, type DefNatura } from './_comun'

const natura: DefNatura = {
  id: 'dominanta',
  tip: 'matrice',
  patrata: true,
  aleator: {
    ro: 'aleator: strict diagonal dominantă pe linii, o condiție suficientă ca iterația să conveargă',
    en: 'random: strictly row diagonally dominant, a sufficient condition for the iteration to converge',
  },
  meniu: { ordine: 110, titlu: { ro: 'strict diagonal dominantă', en: 'strictly diagonally dominant' } },
  genereaza: ({ forma: [m, n] }, rnd) => dominanta(m, n, rnd),
}

export default natura
