// Matrice m x n cu un element dominant pe fiecare linie, deci fara linii nule. Doar de generat.
import { dominanta, type DefNatura } from './_comun'

const natura: DefNatura = {
  id: 'liniiDominante',
  tip: 'matrice',
  aleator: {
    ro: 'aleator: pe fiecare linie un element mai mare în modul decât de două ori suma modulelor celorlalte, deci nicio linie nu este nulă',
    en: 'random: in every row one entry larger in absolute value than twice the sum of the others, so no row is zero',
  },
  implica: [{ id: 'liniiNenule' }],
  genereaza: ({ forma: [m, n] }, rnd) => dominanta(m, n, rnd),
}

export default natura
