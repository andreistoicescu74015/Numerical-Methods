// Constantele si formulele folosite de inregistrari din mai multe capitole. Ce foloseste un singur
// capitol sta in _comun.ts, langa inregistrarile lui.
import type { Text } from './tipuri'

// "{dif} max |a - b|", tiparit in fisierul Python
export const dif = (a: string, b: string) => `print("{dif}", np.max(np.abs(${a} - ${b})))`
// un sistem patrat Ax = b, fata de np.linalg.solve
export const fataDeSolve = (A: string, x: string) => [`x_np = np.linalg.solve(${A}, b)`, 'print("np.linalg.solve =", x_np)', dif(x, 'x_np')]

export const MAXITER: Text = { ro: 'numărul maxim de iterații', en: 'maximum number of iterations' }
