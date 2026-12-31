import { EXEMPLUL } from './_sursa'
import type { GrupNotiuni } from './_tipuri'

const grup: GrupNotiuni = {
  id: 'putere',
  ordine: 73,
  titlu: { ro: 'Metoda puterii și metoda puterii inverse', en: 'The power method and the inverse power method' },
  notiuni: [
    {
      id: 'metoda_puterii',
      grup: 'putere',
      titlu: { ro: 'Metoda puterii', en: 'The power method' },
      text: {
        ro: 'Metoda puterii calculează un vector propriu al valorii proprii dominante. Ipotezele: A are o valoare proprie dominantă λ₁; vectorii proprii ai lui A formează o bază; vectorul de pornire y, scris în această bază, are nenul cel puțin un coeficient al vectorilor proprii ai lui λ₁ (un vector ales aleator îl are aproape sigur). Se repetă y ← Ay / ‖Ay‖: partea lui y formată cu acești vectori crește cel mai repede, așa că y se aliniază cu ea, un vector propriu al lui λ₁, cu rata |λ/λ₁| pe iterație, unde λ este valoarea proprie cu cel mai mare modul dintre cele diferite de λ₁. Baza de vectori proprii este o condiție suficientă pentru această viteză, nu una necesară. Dacă λ₁ este negativă, y își schimbă semnul la fiecare pas, dar direcția lui se stabilizează. Valoarea proprie se obține apoi din câtul Rayleigh, λ₁ ≈ yᵀAy (y având norma 1); același cât este deplasarea din metoda puterii inverse (MPI). Oprirea se face când direcția nu se mai schimbă: |1 − |zᵀy|| sub toleranță, unde z este vectorul nou și y cel dinainte; modulul din interior face ca semnul să nu conteze. Fiecare iterație costă cât un produs matrice-vector, care poate sări peste zerouri; de aceea metoda este potrivită pentru o matrice cu multe zerouri, dacă valoarea dominantă este mult mai mare în modul decât cele diferite de ea.',
        en: 'The power method computes an eigenvector of the dominant eigenvalue. The hypotheses: A has a dominant eigenvalue λ₁; the eigenvectors of A form a basis; the starting vector y, written in this basis, has at least one nonzero coefficient of the eigenvectors of λ₁ (a vector chosen at random almost surely has one). The step y ← Ay / ‖Ay‖ is repeated: the part of y made of these vectors grows fastest, so y lines up with it, an eigenvector of λ₁, at rate |λ/λ₁| per iteration, where λ is the eigenvalue of largest absolute value among those different from λ₁. The basis of eigenvectors is a sufficient condition for this speed, not a necessary one. If λ₁ is negative, y changes sign at every step, but its direction settles. The eigenvalue is then obtained from the Rayleigh quotient, λ₁ ≈ yᵀAy (y having norm 1); the same quotient is the shift of the inverse power method (MPI). The iteration stops when the direction no longer changes: |1 − |zᵀy|| below the tolerance, where z is the new vector and y the previous one; the inner absolute value makes the sign irrelevant. Each iteration costs one matrix-vector product, which can skip the zeros; this is why the method suits a matrix with many zeros, if the dominant value is much larger in absolute value than those different from it.',
      },
      formula: 'y \\leftarrow \\frac{Ay}{\\|Ay\\|}, \\qquad \\lambda_1 \\approx y^T A y',
      exemplu: {
        ro: 'Fie A = [2 3 2 −6; 1 0 0 0; 0 1 0 0; 0 0 1 0], cu valorile proprii 3, −1 ± i și 1, și y = (1, 0, 0, 0). Câtul Rayleigh ia valorile 3.2, 3.148148, 2.892193, 3.057257 și, după 23 de iterații, când testul de oprire cu toleranța 10⁻¹⁵ este îndeplinit, 3.00000004. Vectorul tinde la (27, 9, 3, 1) normat, adică (0.9429, 0.3143, 0.1048, 0.0349). Rata este |−1 ± i|/3 = √2/3 ≈ 0.47.',
        en: 'Let A = [2 3 2 −6; 1 0 0 0; 0 1 0 0; 0 0 1 0], with the eigenvalues 3, −1 ± i and 1, and y = (1, 0, 0, 0). The Rayleigh quotient takes the values 3.2, 3.148148, 2.892193, 3.057257 and, after 23 iterations, when the stopping test with the tolerance 10⁻¹⁵ is met, 3.00000004. The vector tends to (27, 9, 3, 1) normalized, that is (0.9429, 0.3143, 0.1048, 0.0349). The rate is |−1 ± i|/3 = √2/3 ≈ 0.47.',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'V', titlu: 'Metoda puterii' },
          scrie: {
            ro: '"Fie y⁰ ∈ Rⁿ un vector de norma euclidiana unitara care satisface x_1ᵀy_0 ≠ 0" și "Atunci y_0 poate fi descompus y_0 = Σ_(i=1:n) γ_ix_i, unde γ_1 ≠ 0".',
            en: '"Fie y⁰ ∈ Rⁿ un vector de norma euclidiana unitara care satisface x_1ᵀy_0 ≠ 0" (let y⁰ ∈ Rⁿ be a vector of Euclidean norm 1 that satisfies x_1ᵀy_0 ≠ 0) and "Atunci y_0 poate fi descompus y_0 = Σ_(i=1:n) γ_ix_i, unde γ_1 ≠ 0" (then y_0 can be decomposed as this sum, where γ_1 ≠ 0).',
          },
          corect: {
            ro: 'Ipoteza trebuie să fie chiar γ_1 ≠ 0; din x_1ᵀy⁽⁰⁾ ≠ 0 ea rezultă doar când x_1 este ortogonal pe ceilalți vectori proprii. Pentru A = [1 1; 0 2], cu x_1 = (1, 1), și y⁽⁰⁾ = (1, 0): x_1ᵀy⁽⁰⁾ = 1, dar γ_1 = 0, iar metoda rămâne la vectorul propriu al lui 1.',
            en: 'The hypothesis must be γ_1 ≠ 0 itself; it follows from x_1ᵀy⁽⁰⁾ ≠ 0 only when x_1 is orthogonal to the other eigenvectors. For A = [1 1; 0 2], with x_1 = (1, 1), and y⁽⁰⁾ = (1, 0): x_1ᵀy⁽⁰⁾ = 1, but γ_1 = 0, and the method stays at the eigenvector of 1.',
          },
        },
        {
          loc: { doc: 'slide', curs: 'V', titlu: 'Metoda puterii' },
          scrie: {
            ro: 'Pentru k care crește, "lim y⁽ᵏ⁾ = γx_1", "unde γ este un scalar nenul astfel incat ‖γx_1‖ = 1".',
            en: 'As k grows, "lim y⁽ᵏ⁾ = γx_1", "unde γ este un scalar nenul astfel incat ‖γx_1‖ = 1" (where γ is a nonzero scalar such that ‖γx_1‖ = 1).',
          },
          corect: {
            ro: 'Limita există doar pentru λ_1 > 0. Pentru λ_1 < 0 vectorul își schimbă semnul la fiecare pas și converge doar direcția lui.',
            en: 'The limit exists only for λ_1 > 0. For λ_1 < 0 the vector changes sign at every step and only its direction converges.',
          },
        },
        {
          loc: { doc: 'carte', loc: 'secțiunea 4.3.1' },
          scrie: {
            ro: 'Proiecția ortogonală a lui y⁽⁰⁾ pe direcția lui x_1 "este nenulă, i.e. x_1ᴴy⁽⁰⁾ ≠ 0"; de aici, pentru descompunerea lui y⁽⁰⁾ în baza vectorilor proprii, "γ_1 ≠ 0".',
            en: 'The orthogonal projection of y⁽⁰⁾ on the direction of x_1 "este nenulă, i.e. x_1ᴴy⁽⁰⁾ ≠ 0" (is nonzero, i.e. x_1ᴴy⁽⁰⁾ ≠ 0); hence, for the decomposition of y⁽⁰⁾ in the basis of the eigenvectors, "γ_1 ≠ 0".',
          },
          corect: {
            ro: 'Este adevărat doar când x_1 este ortogonal pe ceilalți vectori proprii; ipoteza trebuie să fie chiar γ_1 ≠ 0.',
            en: 'This is true only when x_1 is orthogonal to the other eigenvectors; the hypothesis must be γ_1 ≠ 0 itself.',
          },
        },
        {
          loc: { doc: 'carte', loc: 'secțiunea 4.3.1' },
          scrie: {
            ro: 'Pentru k care crește, "lim y⁽ᵏ⁾ = γx_1", "în care γ este un scalar nenul astfel încât ‖γx_1‖ = 1".',
            en: 'As k grows, "lim y⁽ᵏ⁾ = γx_1", "în care γ este un scalar nenul astfel încât ‖γx_1‖ = 1" (in which γ is a nonzero scalar such that ‖γx_1‖ = 1).',
          },
          corect: {
            ro: 'Limita există doar pentru λ_1 > 0; pentru λ_1 < 0 converge doar direcția vectorului.',
            en: 'The limit exists only for λ_1 > 0; for λ_1 < 0 only the direction of the vector converges.',
          },
        },
        {
          loc: { doc: 'carte', loc: 'relația (4.94)' },
          scrie: {
            ro: '"y⁽ᵏ⁾ = ρ̃_k Σ_(i=1:n) Aᵏx_i".',
            en: '"y⁽ᵏ⁾ = ρ̃_k Σ_(i=1:n) Aᵏx_i".',
          },
          corect: {
            ro: 'Lipsește coeficientul γ_i: y⁽ᵏ⁾ = ρ̃_k Σ_(i=1:n) γ_iAᵏx_i, pentru că y⁽⁰⁾ = Σ_(i=1:n) γ_ix_i. Restul relației îl are.',
            en: 'The coefficient γ_i is missing: y⁽ᵏ⁾ = ρ̃_k Σ_(i=1:n) γ_iAᵏx_i, because y⁽⁰⁾ = Σ_(i=1:n) γ_ix_i. The rest of the relation has it.',
          },
        },
        {
          loc: { doc: 'carte', loc: 'secțiunea 4.3.1' },
          scrie: {
            ro: '"este convergent către vectorul propriu (4.95) asociat valorii proprii dominante".',
            en: '"este convergent către vectorul propriu (4.95) asociat valorii proprii dominante" (it converges to the eigenvector (4.95) of the dominant eigenvalue).',
          },
          corect: {
            ro: 'Vectorul propriu este în relația (4.96), limita γx_1; în (4.95) este limita lui (λ_i/λ_1)ᵏ, care este 0.',
            en: 'The eigenvector is in relation (4.96), the limit γx_1; (4.95) holds the limit of (λ_i/λ_1)ᵏ, which is 0.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'V', titlu: 'Metoda puterii' },
        { doc: 'slide', curs: 'I', titlu: 'Problema Google - Formularea algebrica' },
        { doc: 'laborator', nr: 5, loc: 'Algoritmul 5.8' },
        { doc: 'carte', loc: 'secțiunea 4.3.1' },
        { doc: 'slide', curs: 'V', titlu: 'Metoda puterii inverse', pentru: { ro: 'Câtul Rayleigh', en: 'The Rayleigh quotient' } },
        { doc: 'slide', curs: 'V', titlu: 'Exemple numerice MP/MPI', pentru: EXEMPLUL },
      ],
      cere: ['valoare_proprie', 'matvec', 'norma', 'criteriu_oprire', 'valoare_dominanta', 'diagonalizabila', 'cat_rayleigh'],
    },
    {
      id: 'stocastica',
      grup: 'putere',
      titlu: { ro: 'Matrice stocastică și PageRank', en: 'Stochastic matrix and PageRank' },
      text: {
        ro: 'O matrice este stocastică pe coloane dacă elementele ei sunt ≥ 0 și suma fiecărei coloane este 1: coloana j conține probabilitățile cu care se trece din starea j în fiecare dintre stări. O astfel de matrice are valoarea proprie 1, iar nicio valoare proprie a ei nu are modulul mai mare decât 1. Teorema Perron-Frobenius adaugă că valoarea proprie 1 are un vector propriu cu toate elementele ≥ 0; dacă din orice stare se poate ajunge, prin una sau mai multe treceri, în oricare alta, el este unic, până la un factor, și are toate elementele > 0. În problema PageRank, E descrie navigarea aleatoare între pagini web, iar vectorul căutat π, cu elemente ≥ 0 și suma 1, satisface Eπ = π: π_i arată cât de des este vizitată pagina i, deci cât de importantă este. El se calculează cu metoda puterii, π ← Eπ. Iterația converge când 1 este valoarea proprie dominantă, adică singura de modul 1, de exemplu când toate elementele lui E sunt pozitive; altfel poate oscila.',
        en: 'A matrix is column stochastic when its entries are ≥ 0 and every column sums to 1: column j holds the probabilities of moving from state j to each of the states. Such a matrix has the eigenvalue 1, and none of its eigenvalues has absolute value larger than 1. The Perron-Frobenius theorem adds that the eigenvalue 1 has an eigenvector with all its entries ≥ 0; if every state can be reached from any other in one or more moves, it is unique, up to a factor, and has all its entries > 0. In the PageRank problem, E describes random navigation between web pages, and the vector sought, π, with entries ≥ 0 and sum 1, satisfies Eπ = π: π_i shows how often page i is visited, hence how important it is. It is computed with the power method, π ← Eπ. The iteration converges when 1 is the dominant eigenvalue, that is the only one of absolute value 1, for instance when all entries of E are positive; otherwise it can oscillate.',
      },
      formula: 'E \\pi = \\pi, \\qquad \\sum_{i=1}^{n} E_{ij} = 1, \\qquad \\sum_{i=1}^{n} \\pi_i = 1, \\quad \\pi \\ge 0',
      exemplu: {
        ro: 'Pentru E = [0.5 0.2; 0.5 0.8] coloanele au suma 1, iar π = (2/7, 5/7) satisface Eπ = π: 0.5 · 2/7 + 0.2 · 5/7 = 2/7. Valorile proprii sunt 1 și 0.3, deci iterația converge. Pentru E = [0 1; 1 0], tot stocastică pe coloane, valorile proprii sunt 1 și −1, iar iterația pornită din (1, 0) sare la nesfârșit între (0, 1) și (1, 0).',
        en: 'For E = [0.5 0.2; 0.5 0.8] the columns sum to 1, and π = (2/7, 5/7) satisfies Eπ = π: 0.5 · 2/7 + 0.2 · 5/7 = 2/7. The eigenvalues are 1 and 0.3, so the iteration converges. For E = [0 1; 1 0], also column stochastic, the eigenvalues are 1 and −1, and the iteration started from (1, 0) jumps forever between (0, 1) and (1, 0).',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'I', titlu: 'Problema Google - Formularea algebrica' },
          scrie: {
            ro: 'Cu E_ij = p_ij, "Ponderea p_ij = probabilitatea ca la o navigare aleatorie sa se ajunga din pagina i in pagina j" și "Matricea E este stocastica pe coloane (i.e. Σ_(j=1:n) E_ij = 1 ∀i)".',
            en: 'With E_ij = p_ij, "Ponderea p_ij = probabilitatea ca la o navigare aleatorie sa se ajunga din pagina i in pagina j" (the weight p_ij is the probability that random browsing goes from page i to page j) and "Matricea E este stocastica pe coloane (i.e. Σ_(j=1:n) E_ij = 1 ∀i)" (the matrix E is column stochastic, i.e. the sum over j of the entries E_ij is 1 for every i).',
          },
          corect: {
            ro: 'Suma scrisă este a liniei i. Pentru Eπ = π trebuie ca E_ij să fie probabilitatea trecerii din pagina j în pagina i, iar suma după i a elementelor E_ij să fie 1 pentru orice j.',
            en: 'The sum written is that of row i. For Eπ = π, E_ij must be the probability of moving from page j to page i, and the sum over i of the entries E_ij must be 1 for every j.',
          },
        },
        {
          loc: { doc: 'slide', curs: 'V', titlu: 'Problema Google - Formularea algebrica' },
          scrie: {
            ro: '"Matricea E este stocastica pe coloane (i.e. Σ_(j=1:n) E_ij = 1 ∀i)".',
            en: '"Matricea E este stocastica pe coloane (i.e. Σ_(j=1:n) E_ij = 1 ∀i)" (the matrix E is column stochastic, i.e. the sum over j of the entries E_ij is 1 for every i).',
          },
          corect: {
            ro: 'Suma scrisă este a liniei i; pe coloane, suma după i a elementelor E_ij este 1 pentru orice j.',
            en: 'The sum written is that of row i; by columns, the sum over i of the entries E_ij is 1 for every j.',
          },
        },
        {
          loc: { doc: 'slide', curs: 'V', titlu: 'Problema Google - Formularea algebrica' },
          scrie: {
            ro: '"T. Peron-Frobenius".',
            en: '"T. Peron-Frobenius" (the Peron-Frobenius theorem).',
          },
          corect: {
            ro: 'Teorema Perron-Frobenius.',
            en: 'The Perron-Frobenius theorem.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'V', titlu: 'Problema Google - Formularea algebrica' },
        { doc: 'slide', curs: 'V', titlu: 'Problema Google - PageRank' },
        { doc: 'slide', curs: 'I', titlu: 'Problema Google - Formularea algebrica' },
      ],
      cere: ['valoare_proprie', 'metoda_puterii', 'matvec', 'valoare_dominanta'],
    },
    {
      id: 'spectru_transformat',
      grup: 'putere',
      titlu: { ro: 'Spectrul lui Aᵏ, A − μI și A⁻¹', en: 'The spectrum of Aᵏ, A − μI and A⁻¹' },
      text: {
        ro: 'Dacă A are valorile proprii λ_1, ..., λ_n, atunci Aᵏ, A − μI și, când A este nesingulară, A⁻¹ au valorile proprii λ_iᵏ, λ_i − μ, respectiv 1/λ_i, iar orice vector propriu al lui A este și vector propriu al lor. Verificarea este directă: din Ax = λx rezultă A²x = λ²x, (A − μI)x = (λ − μ)x și A⁻¹x = x/λ. Combinând ultimele două relații, (μI − A)⁻¹ are valorile proprii 1/(μ − λ_i), dacă μ nu este valoare proprie. A − μI și A⁻¹ au exact vectorii proprii ai lui A; Aᵏ poate avea în plus și alții: pentru A = [0 1; 1 0], A² = I și orice vector nenul este vector propriu al lui A². Relațiile arată cum se schimbă modulele valorilor proprii fără să se piardă vectorii proprii: ridicarea la putere mărește raportul |λ_i|/|λ_j| când |λ_i| > |λ_j| > 0, scăderea lui μ mută tot spectrul, iar inversarea face din valoarea cea mai mică în modul pe cea mai mare. Pe ele se sprijină metoda puterii, deplasarea și metoda puterii inverse.',
        en: 'If A has the eigenvalues λ_1, ..., λ_n, then Aᵏ, A − μI and, when A is nonsingular, A⁻¹ have the eigenvalues λ_iᵏ, λ_i − μ and 1/λ_i respectively, and every eigenvector of A is also an eigenvector of each of them. The check is direct: Ax = λx gives A²x = λ²x, (A − μI)x = (λ − μ)x and A⁻¹x = x/λ. Combining the last two relations, (μI − A)⁻¹ has the eigenvalues 1/(μ − λ_i), if μ is not an eigenvalue. A − μI and A⁻¹ have exactly the eigenvectors of A; Aᵏ can have others as well: for A = [0 1; 1 0], A² = I and every nonzero vector is an eigenvector of A². The relations show how the absolute values of the eigenvalues change without losing the eigenvectors: raising to a power increases the ratio |λ_i|/|λ_j| when |λ_i| > |λ_j| > 0, subtracting μ moves the whole spectrum, and inversion turns the value smallest in absolute value into the largest. The power method, the shift and the inverse power method rest on them.',
      },
      formula: '\\lambda(A^k) = \\{ \\lambda_i^k \\}, \\qquad \\lambda(A - \\mu I_n) = \\{ \\lambda_i - \\mu \\}, \\qquad \\lambda(A^{-1}) = \\Bigl\\{ \\frac{1}{\\lambda_i} \\Bigr\\}, \\qquad \\lambda\\bigl((\\mu I_n - A)^{-1}\\bigr) = \\Bigl\\{ \\frac{1}{\\mu - \\lambda_i} \\Bigr\\}',
      exemplu: {
        ro: 'Pentru A = [2 1; 1 2], cu valorile proprii 3 și 1 și vectorii proprii (1, 1) și (1, −1): A² = [5 4; 4 5] are valorile proprii 9 și 1, A − 2I = [0 1; 1 0] are 1 și −1, iar A⁻¹ = (1/3) · [2 −1; −1 2] are 1/3 și 1, toate cu aceiași vectori proprii. Două consecințe: dacă Aᵏ = 0 (matrice nilpotentă), toate valorile proprii sunt 0; dacă A² = A (matrice idempotentă), λ² = λ, deci valorile proprii sunt doar 0 sau 1.',
        en: 'For A = [2 1; 1 2], with the eigenvalues 3 and 1 and the eigenvectors (1, 1) and (1, −1): A² = [5 4; 4 5] has the eigenvalues 9 and 1, A − 2I = [0 1; 1 0] has 1 and −1, and A⁻¹ = (1/3) · [2 −1; −1 2] has 1/3 and 1, all with the same eigenvectors. Two consequences: if Aᵏ = 0 (nilpotent matrix), all the eigenvalues are 0; if A² = A (idempotent matrix), λ² = λ, so the eigenvalues are only 0 or 1.',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'V', titlu: 'Metoda puterii si metoda puterii inverse' },
          scrie: {
            ro: '"matricele Aᵏ, k ∈ N*, A − μI_n, μ ∈ R si, in cazul in care A este nesingulara, A⁻¹ au aceiasi vectori proprii cu matricea A".',
            en: '"matricele Aᵏ, k ∈ N*, A − μI_n, μ ∈ R si, in cazul in care A este nesingulara, A⁻¹ au aceiasi vectori proprii cu matricea A" (the matrices Aᵏ, k ∈ N*, A − μI_n, μ ∈ R and, when A is nonsingular, A⁻¹ have the same eigenvectors as the matrix A).',
          },
          corect: {
            ro: 'Orice vector propriu al lui A este și al lui Aᵏ, dar Aᵏ poate avea și alții. Pentru A = [0 1; 1 0], A² = I, deci (1, 0) este vector propriu al lui A², dar nu al lui A. Pentru A − μI și A⁻¹ enunțul este corect.',
            en: 'Every eigenvector of A is also one of Aᵏ, but Aᵏ can have others too. For A = [0 1; 1 0], A² = I, so (1, 0) is an eigenvector of A², but not of A. For A − μI and A⁻¹ the statement is correct.',
          },
        },
        {
          loc: { doc: 'carte', loc: 'Lema 4.4' },
          scrie: {
            ro: '"matricele Aᵏ, k ∈ N*, A − μI_n, μ ∈ C, și, în cazul în care A este nesingulară, A⁻¹ au aceiași vectori proprii cu matricea A".',
            en: '"matricele Aᵏ, k ∈ N*, A − μI_n, μ ∈ C, și, în cazul în care A este nesingulară, A⁻¹ au aceiași vectori proprii cu matricea A" (the matrices Aᵏ, k ∈ N*, A − μI_n, μ ∈ C, and, when A is nonsingular, A⁻¹ have the same eigenvectors as the matrix A).',
          },
          corect: {
            ro: 'Orice vector propriu al lui A este și al lui Aᵏ, dar Aᵏ poate avea și alții, ca A² = I pentru A = [0 1; 1 0].',
            en: 'Every eigenvector of A is also one of Aᵏ, but Aᵏ can have others too, like A² = I for A = [0 1; 1 0].',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'V', titlu: 'Metoda puterii si metoda puterii inverse' },
        { doc: 'slide', curs: 'V', titlu: 'Metoda puterii inverse' },
        { doc: 'carte', loc: 'Lema 4.4' },
        { doc: 'seminar', nr: 4, loc: 'Problema 4.14', pentru: { ro: 'Matricele nilpotente și idempotente', en: 'Nilpotent and idempotent matrices' } },
      ],
      cere: ['spectru', 'identitate'],
    },
    {
      id: 'deplasare',
      grup: 'putere',
      titlu: { ro: 'Deplasarea spectrului', en: 'Shifting the spectrum' },
      text: {
        ro: 'O deplasare este un număr μ scăzut de pe diagonala matricei: în loc de A se lucrează cu A − μI. Vectorii proprii nu se schimbă, iar fiecare valoare proprie scade cu μ; ordinea lor după modul se poate deci schimba. Deplasarea se folosește în trei feluri. La metoda puterii, μ se alege astfel încât A − μI să aibă o valoare proprie net dominantă; ea corespunde valorii proprii a lui A celei mai depărtate de μ, iar o deplasare utilă nu este ușor de ales cât timp valorile proprii nu se cunosc. La metoda puterii inverse se iterează cu (μI − A)⁻¹, a cărei valoare proprie dominantă corespunde valorii proprii a lui A celei mai apropiate de μ. La algoritmul QR, deplasarea μ_k se scade înaintea factorizării și se adună la loc după ea; bine aleasă, ea grăbește convergența șirului. În ultimele două cazuri convergența este cu atât mai rapidă cu cât μ este mai aproape de valoarea proprie căutată, față de celelalte, iar deplasarea folosită de obicei la un pas este câtul Rayleigh al aproximării curente a vectorului propriu.',
        en: 'A shift is a number μ subtracted from the diagonal of the matrix: one works with A − μI instead of A. The eigenvectors do not change, and every eigenvalue decreases by μ; their order by absolute value can therefore change. The shift is used in three ways. In the power method, μ is chosen so that A − μI has a clearly dominant eigenvalue; it corresponds to the eigenvalue of A farthest from μ, and a useful shift is not easy to choose as long as the eigenvalues are not known. In the inverse power method one iterates with (μI − A)⁻¹, whose dominant eigenvalue corresponds to the eigenvalue of A closest to μ. In the QR algorithm, the shift μ_k is subtracted before the factorization and added back after it; well chosen, it speeds up the convergence of the sequence. In the last two cases the convergence is the faster the closer μ is to the eigenvalue sought, compared with the others, and the shift usually taken at a step is the Rayleigh quotient of the current approximation of the eigenvector.',
      },
      formula: '(A - \\mu I_n)\\, x = (\\lambda - \\mu)\\, x \\iff A x = \\lambda x',
      exemplu: {
        ro: 'A = [0 1; 1 0] are valorile proprii 1 și −1, de același modul: pornită din (0.6, 0.8), metoda puterii sare între (0.8, 0.6) și (0.6, 0.8) fără să se oprească. Cu μ = −1, A − μI = [1 1; 1 1] are valorile proprii 2 și 0, iar metoda puterii ajunge dintr-un pas la (1, 1)/√2, vectorul propriu al lui A pentru λ = 1.',
        en: 'A = [0 1; 1 0] has the eigenvalues 1 and −1, of the same absolute value: started from (0.6, 0.8), the power method jumps between (0.8, 0.6) and (0.6, 0.8) without stopping. With μ = −1, A − μI = [1 1; 1 1] has the eigenvalues 2 and 0, and the power method reaches in one step (1, 1)/√2, the eigenvector of A for λ = 1.',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'V', titlu: 'Algoritm QR cu deplasare explicita' },
          scrie: {
            ro: '"Scalarul μ_k, denumit deplasare, asigura convergenta sirului".',
            en: '"Scalarul μ_k, denumit deplasare, asigura convergenta sirului" (the scalar μ_k, called shift, ensures the convergence of the sequence).',
          },
          corect: {
            ro: 'Bine aleasă, deplasarea grăbește convergența, dar nu o asigură. Pentru H = [0 0 0 1; 1 0 0 0; 0 1 0 0; 0 0 1 0] și μ_k = h_44 = 0, modulele elementelor nu se schimbă la niciun pas.',
            en: 'Well chosen, the shift speeds up the convergence, but does not ensure it. For H = [0 0 0 1; 1 0 0 0; 0 1 0 0; 0 0 1 0] and μ_k = h_44 = 0, the absolute values of the entries do not change at any step.',
          },
        },
        {
          loc: { doc: 'carte', loc: 'secțiunea 4.3.1' },
          scrie: {
            ro: '"Se calculează vectorul y⁽ᵏ⁾ = (A − μ_k)y⁽ᵏ⁻¹⁾", la metoda puterii cu deplasare.',
            en: '"Se calculează vectorul y⁽ᵏ⁾ = (A − μ_k)y⁽ᵏ⁻¹⁾" (compute this vector), in the power method with shift.',
          },
          corect: {
            ro: 'y⁽ᵏ⁾ = (A − μ_kI)y⁽ᵏ⁻¹⁾: dintr-o matrice nu se scade un număr.',
            en: 'y⁽ᵏ⁾ = (A − μ_kI)y⁽ᵏ⁻¹⁾: a number is not subtracted from a matrix.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'V', titlu: 'Metoda puterii' },
        { doc: 'slide', curs: 'V', titlu: 'Metoda puterii inverse' },
        { doc: 'slide', curs: 'V', titlu: 'Algoritm QR cu deplasare explicita' },
        { doc: 'carte', loc: 'secțiunea 4.3' },
      ],
      cere: ['spectru_transformat', 'valoare_dominanta', 'identitate', 'cat_rayleigh', 'metoda_puterii'],
    },
    {
      id: 'metoda_puterii_inverse',
      grup: 'putere',
      titlu: { ro: 'Metoda puterii inverse', en: 'The inverse power method' },
      text: {
        ro: 'Metoda puterii inverse este metoda puterii aplicată matricei (μI − A)⁻¹, unde μ este o deplasare care nu este valoare proprie. Inversa nu se calculează: la fiecare iterație se rezolvă sistemul (μI − A)z = y și se normează z. Cu deplasare constantă, șirul tinde spre direcția vectorului propriu al valorii proprii celei mai apropiate de μ, dacă aceasta este una singură, vectorii proprii ai lui A formează o bază, iar vectorul de pornire are în această bază un coeficient nenul pentru vectorul căutat. Convergența este cu atât mai rapidă cu cât μ este mai aproape de această valoare proprie decât de celelalte. Se poate ajunge astfel la orice valoare proprie reală, nu doar la cea dominantă. Cu deplasarea egală la fiecare pas cu câtul Rayleigh μ = yᵀAy (Algoritmul MPI), convergența la vectorul propriu al unei valori proprii simple, care nu se repetă, este pătratică, iar μ tinde la acea valoare; ea nu este neapărat cea mai apropiată de prima deplasare. Pentru o matrice reală fără valori proprii reale, șirul pornit dintr-un vector real rămâne real și nu converge. Fiecare iterație cere rezolvarea unui sistem, mult mai ieftină pe o matrice superior Hessenberg; cu deplasare constantă, matricea sistemului se factorizează o singură dată.',
        en: 'The inverse power method is the power method applied to the matrix (μI − A)⁻¹, where μ is a shift that is not an eigenvalue. The inverse is not computed: at every iteration the system (μI − A)z = y is solved and z is normalized. With a constant shift, the sequence tends to the direction of the eigenvector of the eigenvalue closest to μ, provided that there is only one such eigenvalue, the eigenvectors of A form a basis, and the starting vector has in this basis a nonzero coefficient for the vector sought. The convergence is the faster the closer μ is to this eigenvalue than to the others. Any real eigenvalue can be reached this way, not only the dominant one. With the shift equal at every step to the Rayleigh quotient μ = yᵀAy (Algorithm MPI), the convergence to the eigenvector of a simple eigenvalue, one that does not repeat, is quadratic, and μ tends to that value; it is not necessarily the one closest to the first shift. For a real matrix with no real eigenvalues, the sequence started from a real vector stays real and does not converge. Every iteration requires the solution of a system, much cheaper on an upper Hessenberg matrix; with a constant shift, the matrix of the system is factorized only once.',
      },
      formula: '(\\mu I_n - A)\\, z = y, \\qquad y \\leftarrow \\frac{z}{\\|z\\|}, \\qquad \\mu = y^T A y',
      exemplu: {
        ro: 'Fie A = [2 3 2 −6; 1 0 0 0; 0 1 0 0; 0 0 1 0], cu valorile proprii 3, −1 ± i și 1, și vectorul de pornire (1, 0, 0, 0). Cu deplasarea Rayleigh, μ pornește de la 2, care este la aceeași distanță de valorile proprii 1 și 3, și devine 2.941176, 3.004516, 3.000017, 3.0000000002, apoi 3 cu toate cifrele: 5 iterații, față de 23 ale metodei puterii pentru aceeași toleranță, 10⁻¹⁵. Cu deplasare constantă, μ = 0.9 duce la valoarea proprie 1, iar μ = 2.5 la valoarea proprie 3. Deplasarea Rayleigh nu duce mereu la cea mai apropiată valoare: pentru diag(0, 5, 10) și pornirea (3, 1, 4), prima deplasare este 6.346, mai aproape de 5, dar șirul ajunge la 10.',
        en: 'Let A = [2 3 2 −6; 1 0 0 0; 0 1 0 0; 0 0 1 0], with the eigenvalues 3, −1 ± i and 1, and the starting vector (1, 0, 0, 0). With the Rayleigh shift, μ starts from 2, which is at the same distance from the eigenvalues 1 and 3, and becomes 2.941176, 3.004516, 3.000017, 3.0000000002, then 3 to all digits: 5 iterations, against 23 of the power method for the same tolerance, 10⁻¹⁵. With a constant shift, μ = 0.9 leads to the eigenvalue 1, and μ = 2.5 to the eigenvalue 3. The Rayleigh shift does not always lead to the closest value: for diag(0, 5, 10) and the start (3, 1, 4), the first shift is 6.346, closer to 5, but the sequence reaches 10.',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'V', titlu: 'Metoda puterii inverse' },
          scrie: {
            ro: 'Cu deplasarea Rayleigh, convergența este pătratică "la un vector propriu corespunzator valorii proprii celei mai apropiate de μ_0 = (y⁰)ᵀAy⁰/‖y⁰‖²".',
            en: 'With the Rayleigh shift, the convergence is quadratic "la un vector propriu corespunzator valorii proprii celei mai apropiate de μ_0 = (y⁰)ᵀAy⁰/‖y⁰‖²" (to an eigenvector of the eigenvalue closest to μ_0).',
          },
          corect: {
            ro: 'Când converge, limita este un vector propriu, dar nu neapărat al valorii celei mai apropiate de μ_0. Pentru A = diag(0, 5, 10) și pornirea (3, 1, 4), μ_0 = 6.346 este mai aproape de 5, dar șirul ajunge la 10.',
            en: 'When it converges, the limit is an eigenvector, but not necessarily of the value closest to μ_0. For A = diag(0, 5, 10) and the start (3, 1, 4), μ_0 = 6.346 is closer to 5, but the sequence reaches 10.',
          },
        },
        {
          loc: { doc: 'slide', curs: 'V', titlu: 'Metoda puterii inverse' },
          scrie: {
            ro: '"algoritmul MPI calculeaza simultan si valoarea proprie dominanta asociata, data de valoarea finala a deplasarii μ".',
            en: '"algoritmul MPI calculeaza simultan si valoarea proprie dominanta asociata, data de valoarea finala a deplasarii μ" (algorithm MPI also computes, at the same time, the associated dominant eigenvalue, given by the final value of the shift μ).',
          },
          corect: {
            ro: 'Valoarea finală a lui μ este valoarea proprie asociată vectorului găsit, care nu este neapărat cea dominantă. Pe A = [2 3 2 −6; 1 0 0 0; 0 1 0 0; 0 0 1 0], pornit din (1, 1.1, 0.9, 1), algoritmul dă valoarea proprie 1, nu 3.',
            en: 'The final value of μ is the eigenvalue associated with the vector found, which is not necessarily the dominant one. On A = [2 3 2 −6; 1 0 0 0; 0 1 0 0; 0 0 1 0], started from (1, 1.1, 0.9, 1), the algorithm gives the eigenvalue 1, not 3.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'V', titlu: 'Metoda puterii inverse' },
        { doc: 'slide', curs: 'V', titlu: 'Algoritmul QR' },
        { doc: 'carte', loc: 'secțiunea 4.3.2' },
        { doc: 'seminar', nr: 2, loc: 'Problema 2.3', pentru: { ro: 'Sistemul cu o matrice Hessenberg', en: 'The system with a Hessenberg matrix' } },
        { doc: 'slide', curs: 'V', titlu: 'Exemple numerice MP/MPI', pentru: EXEMPLUL },
      ],
      cere: ['metoda_puterii', 'deplasare', 'cat_rayleigh', 'sistem_liniar', 'factorizare', 'convergenta_patratica', 'hessenberg'],
    },
    {
      id: 'deflatie_rang1',
      grup: 'putere',
      titlu: { ro: 'Deflația printr-o modificare de rang 1', en: 'Deflation by a rank-1 modification' },
      text: {
        ro: 'O valoare proprie cunoscută se poate înlocui cu 0 și fără o transformare de asemănare, printr-o modificare de rang 1. Fie x_1 un vector propriu real al matricei reale A, pentru valoarea proprie λ_1, și v un vector cu vᵀx_1 = 1, de exemplu v = x_1/‖x_1‖². Matricea B = (I − x_1vᵀ)A are aceleași valori proprii ca A, cu excepția unei apariții a lui λ_1, care este înlocuită cu 0. Vectorul x_1 rămâne vector propriu, pentru valoarea 0, iar dacă x_i este un vector propriu al lui A pentru o valoare proprie λ_i ≠ λ_1, atunci x_i − (vᵀx_i)x_1 este un vector propriu al lui B pentru λ_i. Modificarea este utilă după ce metoda puterii a găsit valoarea dominantă: dacă |λ_1| > |λ_2| > |λ_3| ≥ ... ≥ |λ_n|, valoarea dominantă a lui B este λ_2, deci metoda puterii aplicată lui B dă un vector propriu al lui B pentru λ_2. B nu se calculează ca produs de două matrice: B = A − x_1(vᵀA) cere doar un produs vector-matrice și un produs exterior. Matricea B are tot ordinul n, spre deosebire de blocul rămas după deflația ortogonală.',
        en: 'A known eigenvalue can also be replaced by 0 without a similarity transformation, by a rank-1 modification. Let x_1 be a real eigenvector of the real matrix A, for the eigenvalue λ_1, and v a vector with vᵀx_1 = 1, for example v = x_1/‖x_1‖². The matrix B = (I − x_1vᵀ)A has the same eigenvalues as A, except for one occurrence of λ_1, which is replaced by 0. The vector x_1 stays an eigenvector, for the value 0, and if x_i is an eigenvector of A for an eigenvalue λ_i ≠ λ_1, then x_i − (vᵀx_i)x_1 is an eigenvector of B for λ_i. The modification is useful after the power method has found the dominant value: if |λ_1| > |λ_2| > |λ_3| ≥ ... ≥ |λ_n|, the dominant value of B is λ_2, so the power method applied to B gives an eigenvector of B for λ_2. B is not computed as a product of two matrices: B = A − x_1(vᵀA) takes only one vector-matrix product and one outer product. The matrix B still has order n, unlike the block left after the orthogonal deflation.',
      },
      formula: 'B = (I_n - x_1 v^T)\\, A, \\quad v^T x_1 = 1 \\;\\Longrightarrow\\; \\lambda(B) = \\{ 0, \\lambda_2, \\dots, \\lambda_n \\}',
      exemplu: {
        ro: 'Pentru A = [2 1; 1 2], cu λ_1 = 3 și x_1 = (1, 1): v = x_1/‖x_1‖² = (0.5, 0.5), vᵀA = (1.5, 1.5) și B = A − x_1(vᵀA) = [0.5 −0.5; −0.5 0.5]. Valorile proprii ale lui B sunt 0 și 1: valoarea 1 a lui A s-a păstrat, cu vectorul propriu (1, −1), iar 3 a devenit 0.',
        en: 'For A = [2 1; 1 2], with λ_1 = 3 and x_1 = (1, 1): v = x_1/‖x_1‖² = (0.5, 0.5), vᵀA = (1.5, 1.5) and B = A − x_1(vᵀA) = [0.5 −0.5; −0.5 0.5]. The eigenvalues of B are 0 and 1: the value 1 of A was kept, with the eigenvector (1, −1), and 3 became 0.',
      },
      greseli: [
        {
          loc: { doc: 'seminar', nr: 4, loc: 'Problema 4.11' },
          scrie: {
            ro: '"x_1ᴮ = x_1, x_iᴮ = x_i − (v_1ᵀx_i)x_1 sunt vectori proprii ai matricei B". La fel scrie cartea cursului, cu v_1ᴴ.',
            en: '"x_1ᴮ = x_1, x_iᴮ = x_i − (v_1ᵀx_i)x_1 sunt vectori proprii ai matricei B" (they are eigenvectors of the matrix B). The course book writes the same, with v_1ᴴ.',
          },
          corect: {
            ro: 'Pentru i = 2 : n, vectorii proprii sunt x_i − (vᵀx_i)x_1: vectorul v din B = (I − x_1vᵀ)A nu are indice.',
            en: 'For i = 2 : n, the eigenvectors are x_i − (vᵀx_i)x_1: the vector v in B = (I − x_1vᵀ)A has no index.',
          },
        },
      ],
      sursa: [
        { doc: 'seminar', nr: 4, loc: 'Problema 4.11' },
        { doc: 'carte', loc: 'Problema 4.45' },
      ],
      cere: ['deflatie', 'produs_exterior', 'proprii_unitate_plus_rang1', 'metoda_puterii'],
    },
  ],
}

export default grup
