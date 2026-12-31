import { EXEMPLUL } from './_sursa'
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
        ro: 'Un flop este o operație aritmetică elementară în virgulă mobilă: adunare, scădere, înmulțire sau împărțire. Costul unui algoritm numără flopii și păstrează termenul cu puterea cea mai mare: n² pentru substituții, ≈ 2n³/3 pentru eliminare, ≈ n³/3 pentru Cholesky; de aceea formulele au semnul ≈, iar contorul de aici, care numără exact, dă pentru matrice mici un număr puțin diferit. Contorul nu numără ca flopi radicalii (la Cholesky sunt n, spuși separat), aritmetica pe indici și contoare (k ← k + 1) și scăderea unei sume goale (a − 0). Comparațiile nu sunt flopi și se numără separat: căutarea pivotului cere ≈ n²/2 comparații la pivotarea parțială și ≈ n³/3 la pivotarea completă.',
        en: 'A flop is one elementary floating point arithmetic operation: addition, subtraction, multiplication or division. The cost of an algorithm counts flops and keeps the term with the highest power: n² for substitutions, ≈ 2n³/3 for elimination, ≈ n³/3 for Cholesky; this is why the formulas carry the ≈ sign, and the counter here, which counts exactly, gives a slightly different number for small matrices. The counter does not count as flops the square roots (Cholesky has n of them, given separately), the arithmetic on indices and counters (k ← k + 1) and the subtraction of an empty sum (a − 0). Comparisons are not flops and are counted separately: the search for the pivot takes ≈ n²/2 comparisons with partial pivoting and ≈ n³/3 with complete pivoting.',
      },
      sursa: [
        { doc: 'slide', curs: 'I', titlu: 'Complexitatea algoritmilor' },
        { doc: 'seminar', nr: 1, loc: 'secțiunea 1.1.3' },
        { doc: 'seminar', nr: 2, loc: 'Problema 2.9' },
        { doc: 'carte', loc: 'secțiunea 0.5', pentru: { ro: 'Definiția', en: 'Definition' } },
        { doc: 'slide', curs: 'III', titlu: 'Eliminare gaussiana cu pivotare partiala', pentru: { ro: 'Comparațiile', en: 'Comparisons' } },
        { doc: 'slide', curs: 'III', titlu: 'Eliminare gaussiana cu pivotare completa', pentru: { ro: 'Comparațiile', en: 'Comparisons' } },
      ],
      cere: [],
    },
    {
      id: 'complexitate',
      grup: 'pseudocod',
      titlu: { ro: 'Complexitatea unui algoritm', en: 'The complexity of an algorithm' },
      text: {
        ro: 'Un algoritm este o secvență finită de operații de bază care rezolvă o problemă de calcul. Complexitatea lui se descrie prin două mărimi care depind de dimensiunea n a problemei: numărul de operații N_op(n), măsurat în flopi, și memoria ocupată. Se scriu ca ordin de mărime, O(nᵖ) operații și O(n^q) locații de memorie, sau cu termenul dominant, N ≈ α nᵖ. Toți algoritmii de aici au complexitate polinomială, cei iterativi pe iterație: n pentru operațiile cu vectori, n² pentru cele cu o matrice și un vector, n³ pentru produsul a două matrice și pentru factorizări. Când n se dublează, numărul de operații crește deci de 2, de 4, respectiv de 8 ori.',
        en: 'An algorithm is a finite sequence of basic operations that solves a computational problem. Its complexity is described by two quantities that depend on the size n of the problem: the number of operations N_op(n), measured in flops, and the memory used. They are written as an order of magnitude, O(nᵖ) operations and O(n^q) memory locations, or by the dominant term, N ≈ α nᵖ. All the algorithms here have polynomial complexity, the iterative ones per iteration: n for the operations on vectors, n² for those on a matrix and a vector, n³ for the product of two matrices and for the factorizations. When n doubles, the number of operations therefore grows 2, 4 and 8 times respectively.',
      },
      formula: 'N_{op}(n) = \\mathcal{O}(n^p), \\qquad M(n) = \\mathcal{O}(n^q)',
      exemplu: {
        ro: 'Eliminarea gaussiană are N ≈ 2n³/3: pentru n = 100 sunt aproximativ 667 000 de flopi, pentru n = 200 de 8 ori mai mulți, aproximativ 5.3 milioane.',
        en: 'Gaussian elimination has N ≈ 2n³/3: for n = 100 this is about 667 000 flops, for n = 200 it is 8 times more, about 5.3 million.',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'I', titlu: 'Complexitatea algoritmilor' },
          scrie: {
            ro: '"algorithm de tip NP (complexitate non-polinomiala, e.g. N_op(n) = O(expⁿ))".',
            en: '"algorithm de tip NP (complexitate non-polinomiala, e.g. N_op(n) = O(expⁿ))" (an algorithm of type NP: non-polynomial complexity, e.g. N_op(n) = O(expⁿ)).',
          },
          corect: {
            ro: 'NP vine de la "nedeterminist polinomial": o soluție propusă se verifică în timp polinomial. Orice problemă rezolvabilă în timp polinomial este și ea în NP.',
            en: 'NP stands for "nondeterministic polynomial": a proposed solution is checked in polynomial time. Every problem solvable in polynomial time is in NP too.',
          },
        },
        {
          loc: { doc: 'slide', curs: 'I', titlu: 'Complexitatea algoritmilor' },
          scrie: {
            ro: 'Ca exemplu de complexitate nepolinomială: "cautarea neordonata (cautarea unui numar de telefon in cartea de telefoane cand se cunoaste numarul de telefon)".',
            en: 'As an example of nonpolynomial complexity: "cautarea neordonata (cautarea unui numar de telefon in cartea de telefoane cand se cunoaste numarul de telefon)" (unordered search: looking for a phone number in the phone directory when the number is known).',
          },
          corect: {
            ro: 'Căutarea unui număr într-o listă neordonată face cel mult n comparații, deci are complexitatea O(n).',
            en: 'Searching for a number in an unordered list makes at most n comparisons, so its complexity is O(n).',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'I', titlu: 'Complexitatea algoritmilor' },
        { doc: 'slide', curs: 'I', titlu: 'Stabilitatea si eficienta algoritmilor' },
        { doc: 'seminar', nr: 1, loc: 'secțiunea 1.1.3' },
        { doc: 'seminar', nr: 1, loc: 'secțiunea 1.3' },
      ],
      cere: ['flop'],
    },
    {
      id: 'memorie',
      grup: 'pseudocod',
      titlu: { ro: 'Memoria și calculul pe loc', en: 'Memory and in-place computation' },
      text: {
        ro: 'Pe lângă operații, un algoritm se judecă după memoria M pe care o cere, numărată în locații pentru numere reale. Calculul pe loc (suprascrierea) scrie rezultatul peste datele de intrare care nu mai sunt necesare: soluția peste b, factorii L și U peste A, inversa unei matrice triunghiulare peste ea însăși. Matricele cu structură se memorează economic: una triunghiulară sau simetrică în n(n + 1)/2 locații, una tridiagonală în trei vectori, una diagonală într-un vector; zerourile și matricea unitate nu se memorează. Două matrice triunghiulare, una inferioară și una superioară, încap într-o singură matrice pătrată dacă una dintre ele are 1 pe diagonală, pentru că această diagonală nu se memorează: așa stau factorii L și U ai factorizării LU. La fel, algoritmul QR ține R pe diagonală și deasupra ei, iar sub diagonală, în locul zerourilor, vectorii din care se reface Q.',
        en: 'Besides operations, an algorithm is judged by the memory M it needs, counted in locations for real numbers. In-place computation (overwriting) writes the result over the input data that is no longer needed: the solution over b, the factors L and U over A, the inverse of a triangular matrix over the matrix itself. Structured matrices are stored economically: a triangular or symmetric one in n(n + 1)/2 locations, a tridiagonal one in three vectors, a diagonal one in a vector; the zeros and the identity matrix are not stored. Two triangular matrices, one lower and one upper, fit in a single square matrix if one of them has 1 on the diagonal, because this diagonal is not stored: this is how the factors L and U of the LU factorization are kept. In the same way, algorithm QR keeps R on and above the diagonal and, below the diagonal, in place of the zeros, the vectors from which Q is rebuilt.',
      },
      exemplu: {
        ro: 'Algoritmul G nu cere memorie în plus: U rămâne în triunghiul superior al lui A, iar multiplicatorii se scriu în locul zerourilor create.',
        en: 'Algorithm G needs no extra memory: U stays in the upper triangle of A, and the multipliers are written in place of the zeros created.',
      },
      sursa: [
        { doc: 'slide', curs: 'I', titlu: 'Stabilitatea si eficienta algoritmilor' },
        { doc: 'slide', curs: 'II', titlu: 'Matrice in R^(m×n)' },
        { doc: 'slide', curs: 'III', titlu: 'Triangularizare prin eliminare gaussiana' },
        { doc: 'seminar', nr: 1, loc: 'secțiunea 1.1.2' },
        { doc: 'seminar', nr: 1, loc: 'secțiunea 1.1.3' },
      ],
      cere: ['flop', 'triunghiulara', 'simetrica'],
    },
    {
      id: 'reguli_eficienta',
      grup: 'pseudocod',
      titlu: { ro: 'Reguli de eficiență', en: 'Efficiency rules' },
      text: {
        ro: 'Câteva reguli fac un algoritm mai ieftin fără să îi schimbe rezultatul. Nu se execută operații cu rezultat cunoscut: adunări cu 0, înmulțiri cu 1 sau cu 0. Nu se repetă același calcul: o valoare care nu depinde de indicele unei bucle se calculează o singură dată, în afara ei. Nu se memorează ce se știe dinainte (zerourile, matricea unitate) și nici aceeași informație de două ori. Se folosește suprascrierea când datele vechi nu mai sunt necesare.',
        en: 'A few rules make an algorithm cheaper without changing its result. Operations whose result is known are not executed: additions of 0, multiplications by 1 or by 0. The same computation is not repeated: a value that does not depend on the index of a loop is computed once, outside it. What is known in advance (the zeros, the identity matrix) is not stored, and neither is the same information twice. Overwriting is used when the old data is no longer needed.',
      },
      exemplu: {
        ro: 'În X ← X(I + uvᵀ), scalarul σ = X(i, :) u depinde de linia i, nu și de coloana j; calculat o singură dată pe linie, produsul costă O(n²) flopi în loc de O(n³).',
        en: 'In X ← X(I + uvᵀ), the scalar σ = X(i, :) u depends on row i, not on column j; computed once per row, the product costs O(n²) flops instead of O(n³).',
      },
      sursa: [
        { doc: 'slide', curs: 'I', titlu: 'Stabilitatea si eficienta algoritmilor' },
        { doc: 'seminar', nr: 1, loc: 'secțiunea 1.1.3' },
        { doc: 'seminar', nr: 1, loc: 'Problema 7', pentru: EXEMPLUL },
      ],
      cere: ['flop', 'memorie', 'matrice_structurata'],
    },
    {
      id: 'pseudocod',
      grup: 'pseudocod',
      titlu: { ro: 'Cum se citește pseudocodul', en: 'How to read the pseudocode' },
      text: {
        ro: '"x ← e" calculează e cu valorile vechi și apoi scrie rezultatul în x. "a_ik ← μ_ik = a_ik / a_kk" scrie peste a_ik, iar numele din mijloc spune ce reprezintă valoarea nouă. "a ↔ b" interschimbă. Liniile indentate sub "pentru" formează corpul buclei; "dacă ... atunci" execută corpul doar când condiția e adevărată; "cât timp" repetă corpul cât timp condiția rămâne adevărată. Algoritmii scriu rezultatul peste matricea de intrare ("L, U peste A"). Un algoritm deja scris se apelează prin nume, cu datele între paranteze și rezultatele în stânga: "x ← UTRIS(U, d)", "[U, p] ← GPP(A)".',
        en: '"x ← e" evaluates e with the old values and then stores the result in x. "a_ik ← μ_ik = a_ik / a_kk" overwrites a_ik, and the name in the middle says what the new value means. "a ↔ b" swaps. The lines indented under "for" form the loop body; "if ... then" runs the body only when the condition holds; "while" repeats the body as long as the condition stays true. Algorithms write their result over the input matrix ("L, U over A"). An algorithm already written is called by its name, with the data in parentheses and the results on the left: "x ← UTRIS(U, d)", "[U, p] ← GPP(A)".',
      },
      sursa: [
        { doc: 'seminar', nr: 1, loc: 'secțiunea 1.2' },
        { doc: 'slide', curs: 'II', titlu: 'Rezolvarea sistemelor triunghiulare' },
        { doc: 'slide', curs: 'III', titlu: 'Calculul inversei unei matrice' },
      ],
      cere: ['indici'],
    },
    {
      id: 'blas',
      grup: 'pseudocod',
      titlu: { ro: 'Operațiile de bază BLAS', en: 'The BLAS basic operations' },
      text: {
        ro: 'BLAS (Basic Linear Algebra Subroutines) este un pachet de proceduri pentru operațiile cele mai folosite cu vectori și matrice, din care se construiesc algoritmii mai mari. Sunt grupate pe trei niveluri, după cost. Nivelul 1, cu O(n) operații, lucrează pe vectori: SAXPY (y ← αx + y), DOT (produsul scalar), norma. Nivelul 2, cu O(n²): GAXPY (y ← Ax + y), produsul exterior OUT (A = xyᵀ) și rezolvarea sistemelor triunghiulare. Nivelul 3, cu O(n³): produsul de matrice C ← αAB + βC și actualizările de rang k ale unei matrice simetrice. Ca SAXPY sau GAXPY să calculeze doar αx, respectiv Ax, vectorul y trebuie pornit de la 0.',
        en: 'BLAS (Basic Linear Algebra Subroutines) is a package of procedures for the most used operations on vectors and matrices, from which the larger algorithms are built. They are grouped in three levels, by cost. Level 1, with O(n) operations, works on vectors: SAXPY (y ← αx + y), DOT (the dot product), the norm. Level 2, with O(n²): GAXPY (y ← Ax + y), the outer product OUT (A = xyᵀ) and the solution of triangular systems. Level 3, with O(n³): the matrix product C ← αAB + βC and the rank-k updates of a symmetric matrix. For SAXPY or GAXPY to compute just αx or Ax, the vector y must start from 0.',
      },
      formula: 'y \\leftarrow \\alpha x + y, \\qquad y^T x, \\qquad y \\leftarrow A x + y, \\qquad A = x y^T, \\qquad C \\leftarrow \\alpha A B + \\beta C',
      exemplu: {
        ro: 'SAXPY cu α = 2, x = (1, 2) și y = (3, 4) dă y = (5, 8).',
        en: 'SAXPY with α = 2, x = (1, 2) and y = (3, 4) gives y = (5, 8).',
      },
      greseli: [
        {
          loc: { doc: 'seminar', nr: 1, loc: 'secțiunea 1.3' },
          scrie: {
            ro: 'La actualizările de rang k și 2k: "o matrice simetrică C ∈ Rᵐˣⁿ".',
            en: 'In the rank-k and rank-2k updates: "o matrice simetrică C ∈ Rᵐˣⁿ" (a symmetric matrix C ∈ Rᵐˣⁿ).',
          },
          corect: {
            ro: 'Matricea simetrică C se adună cu AAᵀ, unde A este de tip n × k, deci C este din Rⁿˣⁿ.',
            en: 'The symmetric matrix C is added to AAᵀ, where A is of type n × k, so C is in Rⁿˣⁿ.',
          },
        },
      ],
      sursa: [
        { doc: 'seminar', nr: 1, loc: 'secțiunea 1.3' },
      ],
      cere: ['vector', 'matrice', 'produs_scalar', 'matvec', 'matmul', 'produs_exterior', 'complexitate'],
    },
    {
      id: 'ordinea_buclelor',
      grup: 'pseudocod',
      titlu: { ro: 'Ordinea buclelor: pe linii sau pe coloane', en: 'Loop order: by rows or by columns' },
      text: {
        ro: 'Aceeași operație se poate scrie cu buclele în ordini diferite, cu același număr de flopi. La y ← Ax + y, versiunea (i, j) calculează fiecare y_i ca produs scalar între linia i și x (un DOT), iar versiunea (j, i) adună pe rând coloanele lui A înmulțite cu x_j (un SAXPY). Prima versiune se alege când A este memorată pe linii, a doua când este memorată pe coloane: elementele citite unul după altul sunt atunci vecine în memorie, iar citirea lor este mai rapidă. Felul memorării îl hotărăște limbajul; FORTRAN, de exemplu, memorează pe coloane. Produsul C = AB, cu A de tip m × l și B de tip l × n, are trei bucle, după linia i, coloana j și indicele de însumare k, deci 3! = 6 ordini, toate cu ≈ 2mnl flopi: (i, j, k) are în interior un produs scalar, (j, k, i) un SAXPY pe coloană, iar (k, i, j) adună produse exterioare.',
        en: 'The same operation can be written with the loops in different orders, with the same number of flops. For y ← Ax + y, version (i, j) computes each y_i as the dot product of row i with x (a DOT), and version (j, i) adds in turn the columns of A multiplied by x_j (a SAXPY). The first version is chosen when A is stored by rows, the second when it is stored by columns: the entries read one after another are then neighbours in memory, and reading them is faster. The storage is decided by the language; FORTRAN, for example, stores by columns. The product C = AB, with A of type m × l and B of type l × n, has three loops, over the row i, the column j and the summation index k, hence 3! = 6 orders, all with ≈ 2mnl flops: (i, j, k) has a dot product inside, (j, k, i) a SAXPY on a column, and (k, i, j) adds outer products.',
      },
      formula: 'y_i \\leftarrow y_i + A(i, :)\\, x \\;\\; (i, j), \\qquad y \\leftarrow y + A(:, j)\\, x_j \\;\\; (j, i)',
      exemplu: {
        ro: 'NumPy memorează implicit matricele pe linii: pentru A de tip 2 × 3, elementele stau în memorie în ordinea a_11, a_12, a_13, a_21, a_22, a_23.',
        en: 'NumPy stores matrices by rows by default: for A of type 2 × 3, the entries sit in memory in the order a_11, a_12, a_13, a_21, a_22, a_23.',
      },
      sursa: [
        { doc: 'seminar', nr: 1, loc: 'Problema 4' },
        { doc: 'seminar', nr: 1, loc: 'Problema 5' },
        { doc: 'carte', loc: 'secțiunea 1.4', pentru: { ro: 'Memorarea pe linii sau pe coloane', en: 'Storage by rows or by columns' } },
      ],
      cere: ['matvec', 'matmul', 'blas', 'produs_exterior', 'flop'],
    },
    {
      id: 'culori',
      grup: 'pseudocod',
      titlu: { ro: 'Culorile și contururile din animație', en: 'The colours and outlines in the animation' },
      text: {
        ro: 'Fiecare rol are o culoare și un contur, ca să se distingă și fără culori. Roșu, contur dublu: pivotul, elementul la care se împarte sau cel ales de argmax. Portocaliu, contur gros: ce se scrie la pasul curent; cât rezultatul e ascuns, celula arată "?". Albastru, contur întrerupt: ce se citește la pasul curent. Verde, colț marcat: calculat la pașii dinainte și nu se mai schimbă. Mov, litera μ în colț: multiplicator, păstrat pentru mai târziu; cu litera u, o componentă a vectorului Householder, păstrată la fel. Fără culoare: nu participă la pasul curent; are valoarea de la intrare sau una intermediară, care se mai schimbă. În formula pasului, ținta este îngroșată, pivotul încadrat și elementele citite subliniate punctat.',
        en: 'Every role has a colour and an outline, so that it can be told apart without colours too. Red, double outline: the pivot, the element the algorithm divides by or the one picked by argmax. Orange, thick outline: written at the current step; while the result is hidden, the cell shows "?". Blue, dashed outline: read at the current step. Green, marked corner: computed at earlier steps and final. Purple, the letter μ in the corner: a multiplier, kept for later; with the letter u, a component of the Householder vector, kept likewise. No colour: not involved in the current step; it holds the input value or an intermediate one that will still change. In the step formula the target is bold, the pivot is boxed and the elements read have a dotted underline.',
      },
      sursa: [],
      cere: ['pseudocod', 'pivot'],
    },
  ],
}

export default grup
