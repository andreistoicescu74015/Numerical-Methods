import type { GrupNotiuni } from './_tipuri'

const grup: GrupNotiuni = {
  id: 'proprii',
  ordine: 70,
  titlu: { ro: 'Valori proprii', en: 'Eigenvalues' },
  notiuni: [
    {
      id: 'valoare_proprie',
      grup: 'proprii',
      titlu: { ro: 'Valori și vectori proprii', en: 'Eigenvalues and eigenvectors' },
      text: {
        ro: 'v ≠ 0 este vector propriu al lui A cu valoarea proprie λ dacă Av = λv: înmulțirea cu A îl lasă pe aceeași dreaptă, doar îl scalează cu λ (îl întoarce dacă λ < 0, îl anulează dacă λ = 0). O matrice n × n are n valori proprii, posibil complexe sau repetate; pentru matrice simetrice ele sunt reale și există n vectori proprii ortogonali. λ₁ este dominantă dacă |λ₁| > |λ₂| ≥ ... .',
        en: 'v ≠ 0 is an eigenvector of A with eigenvalue λ when Av = λv: multiplying by A keeps it on the same line and only scales it by λ (flips it when λ < 0, annihilates it when λ = 0). An n × n matrix has n eigenvalues, possibly complex or repeated; for symmetric matrices they are real and there are n orthogonal eigenvectors. λ₁ is dominant when |λ₁| > |λ₂| ≥ ... .',
      },
      formula: 'Av = \\lambda v, \\quad v \\neq 0',
      greseli: [
        {
          loc: { doc: 'slide', curs: 'II', titlu: 'Valori si vectori proprii' },
          scrie: {
            ro: 'λ ∈ C este valoare proprie a lui A dacă există v ∈ Rⁿ, v ≠ 0, cu Av = λv.',
            en: 'λ ∈ C is an eigenvalue of A when there is v ∈ Rⁿ, v ≠ 0, with Av = λv.',
          },
          corect: {
            ro: 'v ∈ Cⁿ: vectorii proprii ai unei valori proprii care nu este reală au elemente complexe. A = [1 1; −1 1] are valorile proprii 1 ± i și niciun vector propriu real.',
            en: 'v ∈ Cⁿ: the eigenvectors of an eigenvalue that is not real have complex entries. A = [1 1; −1 1] has the eigenvalues 1 ± i and no real eigenvector.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'II', titlu: 'Valori si vectori proprii' },
        { doc: 'slide', curs: 'V', titlu: 'Matrici simetrice - Teorema Spectrala', pentru: { ro: 'Matricele simetrice', en: 'Symmetric matrices' } },
        { doc: 'slide', curs: 'V', titlu: 'Metoda puterii', pentru: { ro: 'Valoarea dominantă', en: 'The dominant eigenvalue' } },
      ],
      cere: ['matrice', 'matvec'],
    },
    {
      id: 'proprii_triunghiulara',
      grup: 'proprii',
      titlu: { ro: 'Valorile și vectorii proprii ai unei matrice triunghiulare', en: 'Eigenvalues and eigenvectors of a triangular matrix' },
      text: {
        ro: 'Valorile proprii ale unei matrice triunghiulare U sunt elementele de pe diagonală, λ_i = u_ii. Vectorul propriu v_j al valorii u_jj se obține dintr-un sistem superior triunghiular: se alege v_jj = 1 (orice multiplu nenul al unui vector propriu este tot vector propriu), componentele de sub poziția j sunt 0, iar cele de deasupra ies prin substituție înapoi. Dacă valorile proprii sunt distincte, cei n vectori proprii sunt liniar independenți, iar matricea V care îi are pe coloane dă V⁻¹UV = diag(λ_i). Dacă unele valori se repetă, substituția poate cere o împărțire la 0 care nu se poate ocoli; atunci U nu are n vectori proprii liniar independenți și se numește defectivă.',
        en: 'The eigenvalues of a triangular matrix U are the entries on its diagonal, λ_i = u_ii. The eigenvector v_j of the value u_jj comes from an upper triangular system: v_jj = 1 is chosen (every nonzero multiple of an eigenvector is again an eigenvector), the components below position j are 0, and those above come out by back substitution. If the eigenvalues are distinct, the n eigenvectors are linearly independent, and the matrix V that has them as columns gives V⁻¹UV = diag(λ_i). If some values repeat, the substitution may ask for a division by 0 that cannot be avoided; then U does not have n linearly independent eigenvectors and is called defective.',
      },
      formula: '\\lambda_i = u_{ii}, \\qquad v_{ij} = \\frac{\\beta}{u_{jj} - u_{ii}}, \\quad \\beta = u_{ij} + \\sum_{k=i+1}^{j-1} u_{ik}\\, v_{kj} \\quad (i < j)',
      exemplu: {
        ro: 'Pentru U = [1 2; 0 3]: valorile proprii sunt 1 și 3, cu vectorii proprii v_1 = (1, 0) și v_2 = (1, 1), pentru că U · (1, 1) = (3, 3). Pentru U = [1 1; 0 1] valoarea 1 se repetă și singura direcție proprie este (1, 0): matricea este defectivă.',
        en: 'For U = [1 2; 0 3]: the eigenvalues are 1 and 3, with eigenvectors v_1 = (1, 0) and v_2 = (1, 1), because U · (1, 1) = (3, 3). For U = [1 1; 0 1] the value 1 repeats and the only eigendirection is (1, 0): the matrix is defective.',
      },
      sursa: [
        { doc: 'slide', curs: 'II', titlu: 'Valori si vectori proprii' },
        { doc: 'slide', curs: 'II', titlu: 'Vectori proprii pentru matrici triunghiulare' },
      ],
      cere: ['valoare_proprie', 'triunghiulara', 'substitutie', 'independenta_liniara'],
    },
    {
      id: 'metoda_puterii',
      grup: 'proprii',
      titlu: { ro: 'Metoda puterii', en: 'The power method' },
      text: {
        ro: 'Ipoteze: A are o valoare proprie dominantă, |λ₁| > |λ₂| ≥ ... ≥ |λₙ|, vectorii ei proprii formează o bază, iar vectorul de pornire y, scris în această bază, are coeficientul vectorului propriu dominant nenul (la un vector ales aleator este așa aproape sigur). Se repetă y ← Ay / ‖Ay‖: componenta pe direcția dominantă crește cel mai repede, așa că y se aliniază cu vectorul propriu dominant, cu rata |λ₂/λ₁| pe iterație; pentru λ₁ < 0 y își schimbă semnul la fiecare pas și se stabilizează doar direcția lui. Algoritmul dă vectorul propriu; valoarea proprie se obține apoi din câtul Rayleigh λ = yᵀAy (y având norma 1), care este și deplasarea folosită de metoda puterii inverse (MPI). Oprirea se face când direcția nu se mai schimbă: |1 - |zᵀy|| sub toleranță. Fiecare iterație costă cât un produs matrice-vector, aproximativ 2n² flopi.',
        en: 'Hypotheses: A has a dominant eigenvalue, |λ₁| > |λ₂| ≥ ... ≥ |λₙ|, its eigenvectors form a basis, and the starting vector y, written in this basis, has a nonzero coefficient of the dominant eigenvector (for a vector chosen at random this is almost surely so). Repeat y ← Ay / ‖Ay‖: the component along the dominant direction grows fastest, so y lines up with the dominant eigenvector, at rate |λ₂/λ₁| per iteration; for λ₁ < 0, y changes sign at every step and only its direction settles. The algorithm gives the eigenvector; the eigenvalue is then obtained from the Rayleigh quotient λ = yᵀAy (y having norm 1), which is also the shift used by the inverse power method (MPI). The iteration stops when the direction no longer changes: |1 - |zᵀy|| below the tolerance. Each iteration costs one matrix-vector product, about 2n² flops.',
      },
      formula: 'y \\leftarrow \\frac{Ay}{\\|Ay\\|}, \\qquad \\lambda \\approx y^T A y',
      greseli: [
        {
          loc: { doc: 'slide', curs: 'V', titlu: 'Metoda puterii' },
          scrie: {
            ro: 'Vectorul de pornire satisface x_1ᵀy⁽⁰⁾ ≠ 0; atunci, scris în baza vectorilor proprii, are coeficientul γ_1 ≠ 0.',
            en: 'The starting vector satisfies x_1ᵀy⁽⁰⁾ ≠ 0; then, written in the basis of the eigenvectors, it has the coefficient γ_1 ≠ 0.',
          },
          corect: {
            ro: 'Ipoteza trebuie să fie chiar γ_1 ≠ 0; din x_1ᵀy⁽⁰⁾ ≠ 0 ea rezultă doar când x_1 este ortogonal pe ceilalți vectori proprii. Pentru A = [1 1; 0 2], cu x_1 = (1, 1), și y⁽⁰⁾ = (1, 0): x_1ᵀy⁽⁰⁾ = 1, dar γ_1 = 0, iar metoda rămâne la vectorul propriu al lui 1.',
            en: 'The hypothesis must be γ_1 ≠ 0 itself; it follows from x_1ᵀy⁽⁰⁾ ≠ 0 only when x_1 is orthogonal to the other eigenvectors. For A = [1 1; 0 2], with x_1 = (1, 1), and y⁽⁰⁾ = (1, 0): x_1ᵀy⁽⁰⁾ = 1, but γ_1 = 0, and the method stays at the eigenvector of 1.',
          },
        },
        {
          loc: { doc: 'slide', curs: 'V', titlu: 'Metoda puterii' },
          scrie: {
            ro: 'Limita șirului y⁽ᵏ⁾ este γx_1.',
            en: 'The limit of the sequence y⁽ᵏ⁾ is γx_1.',
          },
          corect: {
            ro: 'Limita există doar pentru λ_1 > 0. Pentru λ_1 < 0 vectorul își schimbă semnul la fiecare pas și converge doar direcția lui.',
            en: 'The limit exists only for λ_1 > 0. For λ_1 < 0 the vector changes sign at every step and only its direction converges.',
          },
        },
        {
          loc: { doc: 'carte', loc: 'secțiunea 4.3.1' },
          scrie: {
            ro: 'Dacă proiecția ortogonală a lui y⁽⁰⁾ pe direcția lui x_1 este nenulă, atunci γ_1 ≠ 0.',
            en: 'If the orthogonal projection of y⁽⁰⁾ onto the direction of x_1 is nonzero, then γ_1 ≠ 0.',
          },
          corect: {
            ro: 'Este adevărat doar când x_1 este ortogonal pe ceilalți vectori proprii; ipoteza trebuie să fie chiar γ_1 ≠ 0.',
            en: 'This is true only when x_1 is orthogonal to the other eigenvectors; the hypothesis must be γ_1 ≠ 0 itself.',
          },
        },
        {
          loc: { doc: 'carte', loc: 'secțiunea 4.3.1' },
          scrie: {
            ro: 'Limita șirului y⁽ᵏ⁾ este γx_1.',
            en: 'The limit of the sequence y⁽ᵏ⁾ is γx_1.',
          },
          corect: {
            ro: 'Limita există doar pentru λ_1 > 0; pentru λ_1 < 0 converge doar direcția vectorului.',
            en: 'The limit exists only for λ_1 > 0; for λ_1 < 0 only the direction of the vector converges.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'V', titlu: 'Metoda puterii' },
        { doc: 'slide', curs: 'V', titlu: 'Metoda puterii inverse', pentru: { ro: 'Câtul Rayleigh', en: 'The Rayleigh quotient' } },
        { doc: 'slide', curs: 'I', titlu: 'Problema Google - Formularea algebrica' },
      ],
      cere: ['valoare_proprie', 'matvec', 'norma', 'criteriu_oprire'],
    },
    {
      id: 'stocastica',
      grup: 'proprii',
      titlu: { ro: 'Matrice stocastică și PageRank', en: 'Stochastic matrix and PageRank' },
      text: {
        ro: 'O matrice este stocastică pe coloane dacă elementele ei sunt ≥ 0 și suma fiecărei coloane este 1: coloana j conține probabilitățile cu care se trece din starea j în fiecare dintre stări. O astfel de matrice are valoarea proprie 1, iar nicio valoare proprie a ei nu are modulul mai mare decât 1. În problema PageRank, E descrie navigarea aleatoare între pagini web, iar vectorul căutat π, cu elemente ≥ 0 și suma 1, satisface Eπ = π: este un vector propriu al valorii proprii 1 și se calculează cu metoda puterii, π ← Eπ. Iterația converge când 1 este singura valoare proprie de modul 1, de exemplu când toate elementele lui E sunt pozitive; altfel poate oscila.',
        en: 'A matrix is column stochastic when its entries are ≥ 0 and every column sums to 1: column j holds the probabilities of moving from state j to each of the states. Such a matrix has the eigenvalue 1, and none of its eigenvalues has absolute value larger than 1. In the PageRank problem, E describes random navigation between web pages, and the vector sought, π, with entries ≥ 0 and sum 1, satisfies Eπ = π: it is an eigenvector of the eigenvalue 1 and is computed with the power method, π ← Eπ. The iteration converges when 1 is the only eigenvalue of absolute value 1, for instance when all entries of E are positive; otherwise it can oscillate.',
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
            ro: 'E, cu E_ij probabilitatea trecerii din pagina i în pagina j, este stocastică pe coloane, adică suma după j a elementelor E_ij este 1 pentru orice i.',
            en: 'E, with E_ij the probability of moving from page i to page j, is column stochastic, that is the sum over j of the entries E_ij is 1 for every i.',
          },
          corect: {
            ro: 'Suma scrisă este a liniei i. Pentru Eπ = π trebuie ca E_ij să fie probabilitatea trecerii din pagina j în pagina i, iar suma după i a elementelor E_ij să fie 1 pentru orice j.',
            en: 'The sum written is that of row i. For Eπ = π, E_ij must be the probability of moving from page j to page i, and the sum over i of the entries E_ij must be 1 for every j.',
          },
        },
        {
          loc: { doc: 'slide', curs: 'V', titlu: 'Problema Google - Formularea algebrica' },
          scrie: {
            ro: 'E este stocastică pe coloane, adică suma după j a elementelor E_ij este 1 pentru orice i.',
            en: 'E is column stochastic, that is the sum over j of the entries E_ij is 1 for every i.',
          },
          corect: {
            ro: 'Suma scrisă este a liniei i; pe coloane, suma după i a elementelor E_ij este 1 pentru orice j.',
            en: 'The sum written is that of row i; by columns, the sum over i of the entries E_ij is 1 for every j.',
          },
        },
        {
          loc: { doc: 'slide', curs: 'V', titlu: 'Problema Google - Formularea algebrica' },
          scrie: {
            ro: 'Teorema Peron-Frobenius.',
            en: 'The Peron-Frobenius theorem.',
          },
          corect: {
            ro: 'Teorema Perron-Frobenius.',
            en: 'The Perron-Frobenius theorem.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'I', titlu: 'Problema Google - Formularea algebrica' },
      ],
      cere: ['valoare_proprie', 'metoda_puterii', 'matvec'],
    },
  ],
}

export default grup
