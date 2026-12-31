// Ce impart fisele capitolului: matricea superior bidiagonala data prin doi vectori.
import { matriceNoua, scrie, type Matrice, type Vector } from '../../motor/valori'

// J, cu m linii, cu f pe diagonala si cu g imediat deasupra ei
export function bidiagonala(f: Vector, g: Vector, m: number): Matrice {
  const J = matriceNoua(m, f.n)
  for (let i = 1; i <= Math.min(m, f.n); i++) {
    scrie(J, f.d[i - 1], i, i)
    if (i < f.n) scrie(J, g.d[i - 1], i, i + 1)
  }
  return J
}
