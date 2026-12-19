import type { GrupNotiuni } from './_tipuri'

const grup: GrupNotiuni = {
  id: 'pseudocod',
  ordine: 80,
  titlu: { ro: 'Pseudocod, cost și culori', en: 'Pseudocode, cost and colours' },
  notiuni: [
    {
      id: 'flop',
      grup: 'pseudocod',
      titlu: { ro: 'Flopi și cost', en: 'Flops and cost' },
      text: {
        ro: 'Un flop este o operație aritmetică elementară în virgulă mobilă: adunare, scădere, înmulțire sau împărțire. Costul unui algoritm numără flopii și păstrează termenul cu puterea cea mai mare: n² pentru substituții, ≈ 2n³/3 pentru eliminare, ≈ n³/3 pentru Cholesky; de aceea formulele au semnul ≈, iar contorul de aici, care numără exact, dă pentru matrice mici un număr puțin diferit. Ca în cartea cursului, contorul nu numără ca flopi radicalii (la Cholesky cartea dă separat "n rădăcini pătrate"), aritmetica pe indici și contoare (k ← k + 1) și scăderea unei sume goale (a − 0).',
        en: 'A flop is one elementary floating point arithmetic operation: addition, subtraction, multiplication or division. The cost of an algorithm counts flops and keeps the term with the highest power: n² for substitutions, ≈ 2n³/3 for elimination, ≈ n³/3 for Cholesky; this is why the formulas carry the ≈ sign, and the counter here, which counts exactly, gives a slightly different number for small matrices. As in the book of the course, the counter does not count as flops the square roots (for Cholesky the book gives "n square roots" separately), the arithmetic on indices and counters (k ← k + 1) and the subtraction of an empty sum (a − 0).',
      },
    },
    {
      id: 'pseudocod',
      grup: 'pseudocod',
      titlu: { ro: 'Cum citești pseudocodul', en: 'How to read the pseudocode' },
      text: {
        ro: '"x ← e" calculează e cu valorile vechi și apoi scrie rezultatul în x. "a_ik ← μ_ik = a_ik / a_kk" scrie peste a_ik, iar numele din mijloc spune ce reprezintă valoarea nouă. "a ↔ b" interschimbă. Liniile indentate sub "pentru" formează corpul buclei; "dacă ... atunci" execută corpul doar când condiția e adevărată; "cât timp" repetă corpul cât timp condiția rămâne adevărată. Algoritmii scriu rezultatul peste matricea de intrare ("L, U peste A"), ca în curs.',
        en: '"x ← e" evaluates e with the old values and then stores the result in x. "a_ik ← μ_ik = a_ik / a_kk" overwrites a_ik, and the name in the middle says what the new value means. "a ↔ b" swaps. The lines indented under "for" form the loop body; "if ... then" runs the body only when the condition holds; "while" repeats the body as long as the condition stays true. Algorithms write their result over the input matrix ("L, U over A"), as in the course.',
      },
    },
    {
      id: 'culori',
      grup: 'pseudocod',
      titlu: { ro: 'Culorile și contururile din animație', en: 'The colours and outlines in the animation' },
      text: {
        ro: 'Fiecare rol are o culoare și un contur, ca să se distingă și fără culori. Roșu, contur dublu: pivotul, elementul la care se împarte sau cel ales de argmax. Portocaliu, contur gros: ce se scrie la pasul curent; cât rezultatul e ascuns, celula arată "?". Albastru, contur întrerupt: ce se citește la pasul curent. Verde, colț marcat: calculat la pașii dinainte și nu se mai schimbă. Mov, litera μ în colț: multiplicator, păstrat pentru mai târziu; cu litera u, o componentă a vectorului Householder, păstrată la fel. Fără culoare: nu participă la pasul curent; are valoarea de la intrare sau una intermediară, care se mai schimbă. În formula pasului, ținta este îngroșată, pivotul încadrat și elementele citite subliniate punctat.',
        en: 'Every role has a colour and an outline, so that it can be told apart without colours too. Red, double outline: the pivot, the element you divide by or the one picked by argmax. Orange, thick outline: written at the current step; while the result is hidden, the cell shows "?". Blue, dashed outline: read at the current step. Green, marked corner: computed at earlier steps and final. Purple, the letter μ in the corner: a multiplier, kept for later; with the letter u, a component of the Householder vector, kept likewise. No colour: not involved in the current step; it holds the input value or an intermediate one that will still change. In the step formula the target is bold, the pivot is boxed and the elements read have a dotted underline.',
      },
    },
  ],
}

export default grup
