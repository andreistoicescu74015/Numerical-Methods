import { EXEMPLUL } from './_sursa'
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
        ro: 'Un vector v ≠ 0 este vector propriu al matricei pătrate A, cu valoarea proprie λ, dacă Av = λv: înmulțirea cu A îl lasă pe aceeași dreaptă și doar îl scalează cu λ (îl întoarce dacă λ < 0, îl anulează dacă λ = 0). Orice multiplu nenul αv este tot vector propriu pentru același λ, deci lungimea unui vector propriu nu contează, doar direcția lui; de aceea algoritmii îl normează. O matrice n × n are n valori proprii, dacă fiecare se numără de câte ori se repetă. Ele pot fi complexe și pentru o matrice reală, iar atunci apar în perechi conjugate și au vectori proprii complecși. Pentru matrice simetrice valorile proprii sunt reale și există n vectori proprii ortogonali. λ₁ este dominantă dacă |λ₁| > |λ₂| ≥ ... .',
        en: 'A vector v ≠ 0 is an eigenvector of the square matrix A, with eigenvalue λ, when Av = λv: multiplying by A keeps it on the same line and only scales it by λ (flips it when λ < 0, annihilates it when λ = 0). Every nonzero multiple αv is again an eigenvector for the same λ, so the length of an eigenvector does not matter, only its direction; this is why the algorithms normalize it. An n × n matrix has n eigenvalues, if each is counted as many times as it repeats. They can be complex even for a real matrix, and then they come in conjugate pairs and have complex eigenvectors. For symmetric matrices the eigenvalues are real and there are n orthogonal eigenvectors. λ₁ is dominant when |λ₁| > |λ₂| ≥ ... .',
      },
      formula: 'Av = \\lambda v, \\quad v \\neq 0',
      exemplu: {
        ro: 'Pentru A = [2 1; 1 2]: A · (1, 1) = (3, 3) = 3 · (1, 1) și A · (1, −1) = (1, −1). Valorile proprii sunt 3 și 1, cu vectorii proprii (1, 1) și (1, −1), perpendiculari, pentru că A este simetrică. Pentru A = [0 −1; 1 0], rotația cu 90 de grade, valorile proprii sunt i și −i: niciun vector real nu rămâne pe dreapta lui.',
        en: 'For A = [2 1; 1 2]: A · (1, 1) = (3, 3) = 3 · (1, 1) and A · (1, −1) = (1, −1). The eigenvalues are 3 and 1, with the eigenvectors (1, 1) and (1, −1), perpendicular, because A is symmetric. For A = [0 −1; 1 0], the rotation by 90 degrees, the eigenvalues are i and −i: no real vector stays on its line.',
      },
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
        { doc: 'slide', curs: 'V', titlu: 'Valori si vectori proprii - generalitati' },
        { doc: 'seminar', nr: 4, loc: 'secțiunea 4.1' },
        { doc: 'slide', curs: 'V', titlu: 'Matrici simetrice - Teorema Spectrala', pentru: { ro: 'Matricele simetrice', en: 'Symmetric matrices' } },
        { doc: 'slide', curs: 'V', titlu: 'Metoda puterii', pentru: { ro: 'Valoarea dominantă', en: 'The dominant eigenvalue' } },
      ],
      cere: ['matrice', 'vector', 'matvec'],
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
      id: 'polinom_caracteristic',
      grup: 'proprii',
      titlu: { ro: 'Polinomul caracteristic', en: 'The characteristic polynomial' },
      text: {
        ro: 'Polinomul caracteristic al unei matrice pătrate A de ordin n este p(λ) = det(λI − A), un polinom de gradul n, cu coeficientul lui λⁿ egal cu 1. Numărul λ este valoare proprie a lui A exact când matricea λI − A este singulară, adică atunci când p(λ) = 0: valorile proprii sunt rădăcinile lui p, în număr de n dacă fiecare se numără de câte ori se repetă. Dacă A este reală, p are coeficienți reali, deci valorile proprii complexe apar în perechi complex conjugate. Uneori se scrie det(A − λI), care diferă de p doar prin factorul (−1)ⁿ și are aceleași rădăcini. Orice polinom cu coeficientul dominant 1 este polinomul caracteristic al unei matrice, numită matricea lui companion: C, din formula de mai jos, are pe prima linie coeficienții −p_2, ..., −p_(n+1), imediat sub diagonală numai 1 și în rest 0. Pentru rădăcinile unui polinom de grad mai mare decât 4 nu există o formulă generală cu operații aritmetice și radicali; de aceea valorile proprii se calculează iterativ, lucrând cu matricea, iar din ecuația p(λ) = 0 se obțin direct doar cele ale blocurilor 2 × 2. Coeficienții lui p se calculează apoi din valorile proprii: se pornește cu p_1 = 1 și p_2 = ... = p_(n+1) = 0, iar pentru i = 1 : n înmulțirea cu (λ − λ_i) se face prin p_j ← p_j − λ_i p_(j−1), cu j descrescător de la i + 1 la 2.',
        en: 'The characteristic polynomial of a square matrix A of order n is p(λ) = det(λI − A), a polynomial of degree n, with the coefficient of λⁿ equal to 1. The number λ is an eigenvalue of A exactly when the matrix λI − A is singular, that is when p(λ) = 0: the eigenvalues are the roots of p, n of them if each is counted as many times as it repeats. If A is real, p has real coefficients, so complex eigenvalues come in complex conjugate pairs. Sometimes det(A − λI) is written, which differs from p only by the factor (−1)ⁿ and has the same roots. Every polynomial with leading coefficient 1 is the characteristic polynomial of a matrix, called its companion matrix: C, in the formula below, has the coefficients −p_2, ..., −p_(n+1) in its first row, only 1 right below the diagonal and 0 elsewhere. For the roots of a polynomial of degree greater than 4 there is no general formula with arithmetic operations and radicals; this is why the eigenvalues are computed iteratively, working with the matrix, and only those of the 2 × 2 blocks are obtained directly from the equation p(λ) = 0. The coefficients of p are then computed from the eigenvalues: one starts with p_1 = 1 and p_2 = ... = p_(n+1) = 0, and for i = 1 : n the multiplication by (λ − λ_i) is done through p_j ← p_j − λ_i p_(j−1), with j decreasing from i + 1 to 2.',
      },
      formula: 'p(\\lambda) = \\det(\\lambda I_n - A) = \\prod_{i=1}^{n} (\\lambda - \\lambda_i) = \\lambda^n + p_2\\, \\lambda^{n-1} + \\dots + p_{n+1}, \\qquad C = \\begin{bmatrix} -p_2 & -p_3 & \\cdots & -p_n & -p_{n+1} \\\\ 1 & 0 & \\cdots & 0 & 0 \\\\ 0 & 1 & \\cdots & 0 & 0 \\\\ \\vdots & & \\ddots & & \\vdots \\\\ 0 & 0 & \\cdots & 1 & 0 \\end{bmatrix}, \\quad \\det(\\lambda I_n - C) = p(\\lambda)',
      exemplu: {
        ro: 'Pentru A = [2 1; 1 2]: p(λ) = (λ − 2)² − 1 = λ² − 4λ + 3 = (λ − 1)(λ − 3), cu rădăcinile 1 și 3. Invers, din λ_1 = 3 și λ_2 = 1: se pornește cu coeficienții (1, 0, 0); după λ_1 devin (1, −3, 0), iar după λ_2 devin (1, −4, 3). Aici al doilea coeficient este minus suma elementelor de pe diagonala lui A, iar ultimul este determinantul. Matricea companion a lui p este [4 −3; 1 0], cu aceleași valori proprii.',
        en: 'For A = [2 1; 1 2]: p(λ) = (λ − 2)² − 1 = λ² − 4λ + 3 = (λ − 1)(λ − 3), with roots 1 and 3. Conversely, from λ_1 = 3 and λ_2 = 1: one starts with the coefficients (1, 0, 0); after λ_1 they become (1, −3, 0), and after λ_2 they become (1, −4, 3). Here the second coefficient is minus the sum of the diagonal entries of A, and the last one is the determinant. The companion matrix of p is [4 −3; 1 0], with the same eigenvalues.',
      },
      greseli: [
        {
          loc: { doc: 'seminar', nr: 4, loc: 'Problema 4.12' },
          scrie: {
            ro: 'După înmulțirea cu (λ − λ_i), coeficientul lui λ este p_(i−1)⁽ⁱ⁾ − p_i⁽ⁱ⁻¹⁾λ_i.',
            en: 'After the multiplication by (λ − λ_i), the coefficient of λ is p_(i−1)⁽ⁱ⁾ − p_i⁽ⁱ⁻¹⁾λ_i.',
          },
          corect: {
            ro: 'Este p_i⁽ⁱ⁻¹⁾ − p_(i−1)⁽ⁱ⁻¹⁾λ_i.',
            en: 'It is p_i⁽ⁱ⁻¹⁾ − p_(i−1)⁽ⁱ⁻¹⁾λ_i.',
          },
        },
        {
          loc: { doc: 'seminar', nr: 4, loc: 'Problema 4.12' },
          scrie: {
            ro: 'p⁽ⁱ⁾(λ) = λⁱ⁻¹ + p_2⁽ⁱ⁾λⁱ⁻² + ... + p_i⁽ⁱ⁾λ + p_(i+1)⁽ⁱ⁾, cu p_j⁽ⁱ⁾ = p_j⁽ⁱ⁻¹⁾ − p_(j+1)⁽ⁱ⁻¹⁾λ_i.',
            en: 'p⁽ⁱ⁾(λ) = λⁱ⁻¹ + p_2⁽ⁱ⁾λⁱ⁻² + ... + p_i⁽ⁱ⁾λ + p_(i+1)⁽ⁱ⁾, with p_j⁽ⁱ⁾ = p_j⁽ⁱ⁻¹⁾ − p_(j+1)⁽ⁱ⁻¹⁾λ_i.',
          },
          corect: {
            ro: 'Polinomul are gradul i: p⁽ⁱ⁾(λ) = λⁱ + p_2⁽ⁱ⁾λⁱ⁻¹ + ... + p_i⁽ⁱ⁾λ + p_(i+1)⁽ⁱ⁾, cu p_j⁽ⁱ⁾ = p_j⁽ⁱ⁻¹⁾ − p_(j−1)⁽ⁱ⁻¹⁾λ_i.',
            en: 'The polynomial has degree i: p⁽ⁱ⁾(λ) = λⁱ + p_2⁽ⁱ⁾λⁱ⁻¹ + ... + p_i⁽ⁱ⁾λ + p_(i+1)⁽ⁱ⁾, with p_j⁽ⁱ⁾ = p_j⁽ⁱ⁻¹⁾ − p_(j−1)⁽ⁱ⁻¹⁾λ_i.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'II', titlu: 'Valori si vectori proprii' },
        { doc: 'slide', curs: 'V', titlu: 'Valori si vectori proprii - generalitati' },
        { doc: 'slide', curs: 'V', titlu: 'Forma Schur complexa' },
        { doc: 'seminar', nr: 4, loc: 'secțiunea 4.1' },
        { doc: 'seminar', nr: 4, loc: 'Problema 4.12', pentru: { ro: 'Calculul coeficienților', en: 'Computing the coefficients' } },
      ],
      cere: ['valoare_proprie', 'determinant'],
    },
    {
      id: 'spectru',
      grup: 'proprii',
      titlu: { ro: 'Spectrul unei matrice, λ(A)', en: 'The spectrum of a matrix, λ(A)' },
      text: {
        ro: 'Spectrul matricei A este mulțimea valorilor ei proprii și se notează λ(A); se întâlnește și notația Λ(A). Când valorile proprii se numără, fiecare se ia de câte ori se repetă ca rădăcină a polinomului caracteristic. A și Aᵀ au același polinom caracteristic, deci același spectru, dar vectorii lor proprii sunt în general diferiți. Spectrul unei matrice superior triunghiulare pe blocuri, cu blocurile de pe diagonală pătrate, este reuniunea spectrelor acestor blocuri; în particular, valorile proprii ale unei matrice triunghiulare sunt elementele diagonalei. De aceea algoritmii care calculează tot spectrul aduc matricea, prin transformări care nu îl schimbă, la o formă triunghiulară sau aproape triunghiulară, cu blocuri mici pe diagonală, din care valorile proprii se obțin ușor.',
        en: 'The spectrum of the matrix A is the set of its eigenvalues and is written λ(A); the notation Λ(A) is also used. When the eigenvalues are counted, each is taken as many times as it repeats as a root of the characteristic polynomial. A and Aᵀ have the same characteristic polynomial, hence the same spectrum, but their eigenvectors are in general different. The spectrum of a block upper triangular matrix, with square blocks on the diagonal, is the union of the spectra of these blocks; in particular, the eigenvalues of a triangular matrix are the entries of its diagonal. This is why the algorithms that compute the whole spectrum bring the matrix, by transformations that do not change it, to a triangular or nearly triangular form, with small blocks on the diagonal, from which the eigenvalues are easily obtained.',
      },
      formula: '\\lambda(A) = {\\{ \\lambda \\in \\mathbb{C} : \\det(\\lambda I_n - A) = 0 \\}}, \\qquad \\lambda\\!\\left( \\begin{bmatrix} S_{11} & S_{12} \\\\ 0 & S_{22} \\end{bmatrix} \\right) = \\lambda(S_{11}) \\cup \\lambda(S_{22})',
      exemplu: {
        ro: 'Matricea [3 1 4; 0 1 1; 0 −1 1] este superior triunghiulară pe blocuri, cu blocurile diagonale [3] și [1 1; −1 1]. Spectrul ei este {3} ∪ {1 + i, 1 − i}: al doilea bloc are polinomul caracteristic (λ − 1)² + 1.',
        en: 'The matrix [3 1 4; 0 1 1; 0 −1 1] is block upper triangular, with the diagonal blocks [3] and [1 1; −1 1]. Its spectrum is {3} ∪ {1 + i, 1 − i}: the second block has the characteristic polynomial (λ − 1)² + 1.',
      },
      sursa: [
        { doc: 'slide', curs: 'I', titlu: 'Notatii' },
        { doc: 'slide', curs: 'V', titlu: 'Valori si vectori proprii - generalitati' },
        { doc: 'slide', curs: 'V', titlu: 'Forma Schur complexa' },
        { doc: 'slide', curs: 'V', titlu: 'Forma Schur reala' },
        { doc: 'seminar', nr: 4, loc: 'secțiunea 4.1' },
      ],
      cere: ['valoare_proprie', 'polinom_caracteristic', 'triunghiulara', 'bloc', 'transpusa'],
    },
    {
      id: 'subspatiu_propriu',
      grup: 'proprii',
      titlu: { ro: 'Subspațiul propriu', en: 'The eigenspace' },
      text: {
        ro: 'Vectorii proprii asociați valorii proprii λ_i sunt soluțiile nenule ale sistemului omogen (λ_i I − A)x = 0. Împreună cu vectorul nul ei formează un subspațiu, V_i = Ker(λ_i I − A), numit subspațiul propriu al lui λ_i: suma a doi vectori din el și orice multiplu al unui vector din el rămân în el. Dacă λ_i nu este reală, vectorii lui proprii au elemente complexe. Subspațiul are cel puțin dimensiunea 1, pentru că matricea λ_i I − A este singulară. Dacă valoarea proprie dominantă, cea mai mare în modul, se repetă, metoda puterii tinde spre direcția unui vector din subspațiul ei propriu, care depinde în general de vectorul de pornire.',
        en: 'The eigenvectors associated with the eigenvalue λ_i are the nonzero solutions of the homogeneous system (λ_i I − A)x = 0. Together with the zero vector they form a subspace, V_i = Ker(λ_i I − A), called the eigenspace of λ_i: the sum of two vectors of it and every multiple of a vector of it stay in it. If λ_i is not real, its eigenvectors have complex entries. The subspace has dimension at least 1, because the matrix λ_i I − A is singular. If the dominant eigenvalue, the largest in absolute value, repeats, the power method tends to the direction of a vector of its eigenspace, which in general depends on the starting vector.',
      },
      formula: '\\mathcal{V}_i = \\mathrm{Ker}(\\lambda_i I_n - A) = {\\{ x : A x = \\lambda_i x \\}}',
      exemplu: {
        ro: 'Pentru A = diag(2, 2, 1): subspațiul propriu al valorii 2 este planul vectorilor (a, b, 0), de dimensiune 2, iar cel al valorii 1 este dreapta vectorilor (0, 0, c). Metoda puterii pornită din (1, 2, 2) converge la (1, 2, 0)/√5, iar pornită din (2, 1, 2) la (2, 1, 0)/√5: amândoi sunt vectori proprii ai valorii 2.',
        en: 'For A = diag(2, 2, 1): the eigenspace of the value 2 is the plane of the vectors (a, b, 0), of dimension 2, and that of the value 1 is the line of the vectors (0, 0, c). The power method started from (1, 2, 2) converges to (1, 2, 0)/√5, and started from (2, 1, 2) to (2, 1, 0)/√5: both are eigenvectors of the value 2.',
      },
      sursa: [
        { doc: 'slide', curs: 'V', titlu: 'Valori si vectori proprii - generalitati' },
        { doc: 'slide', curs: 'V', titlu: 'Metoda puterii' },
        { doc: 'carte', loc: 'secțiunea 4.1' },
      ],
      cere: ['valoare_proprie', 'imagine_nucleu', 'baza'],
    },
    {
      id: 'multiplicitate',
      grup: 'proprii',
      titlu: { ro: 'Multiplicitatea algebrică și geometrică', en: 'Algebraic and geometric multiplicity' },
      text: {
        ro: 'O valoare proprie λ_i are două multiplicități. Multiplicitatea algebrică n_i este numărul de apariții ale lui λ_i ca rădăcină a polinomului caracteristic; dacă n_i = 1, valoarea proprie se numește simplă. Multiplicitatea geometrică ν_i este dimensiunea subspațiului propriu, adică numărul maxim de vectori proprii liniar independenți asociați lui λ_i. Întotdeauna 1 ≤ ν_i ≤ n_i, iar multiplicitățile algebrice ale valorilor proprii distincte au suma n. Dacă ν_i = n_i pentru fiecare valoare proprie, matricea are n vectori proprii liniar independenți; dacă ν_i < n_i pentru cel puțin una, nu are.',
        en: 'An eigenvalue λ_i has two multiplicities. The algebraic multiplicity n_i is the number of times λ_i occurs as a root of the characteristic polynomial; if n_i = 1, the eigenvalue is called simple. The geometric multiplicity ν_i is the dimension of the eigenspace, that is the largest number of linearly independent eigenvectors associated with λ_i. Always 1 ≤ ν_i ≤ n_i, and the algebraic multiplicities of the distinct eigenvalues add up to n. If ν_i = n_i for every eigenvalue, the matrix has n linearly independent eigenvectors; if ν_i < n_i for at least one, it does not.',
      },
      formula: '\\nu_i = \\dim \\mathrm{Ker}(\\lambda_i I_n - A), \\qquad 1 \\le \\nu_i \\le n_i, \\qquad \\sum_i n_i = n',
      exemplu: {
        ro: 'Pentru A = [1 −2; 2 −3], p(λ) = (λ − 1)(λ + 3) + 4 = (λ + 1)², deci λ = −1 are multiplicitatea algebrică 2. Sistemul (A + I)x = 0 dă x_1 = x_2, deci vectorii proprii sunt doar multiplii lui (1, 1): multiplicitatea geometrică este 1. Pentru matricea unitate I_2, valoarea 1 are ambele multiplicități egale cu 2.',
        en: 'For A = [1 −2; 2 −3], p(λ) = (λ − 1)(λ + 3) + 4 = (λ + 1)², so λ = −1 has algebraic multiplicity 2. The system (A + I)x = 0 gives x_1 = x_2, so the eigenvectors are only the multiples of (1, 1): the geometric multiplicity is 1. For the identity matrix I_2, the value 1 has both multiplicities equal to 2.',
      },
      greseli: [
        {
          loc: { doc: 'seminar', nr: 4, loc: 'Problema 4.6' },
          scrie: {
            ro: 'Pentru A = [1 −2; 2 −3], p(λ) = (λ − 1)(λ + 3) + 4 = (λ − 1)².',
            en: 'For A = [1 −2; 2 −3], p(λ) = (λ − 1)(λ + 3) + 4 = (λ − 1)².',
          },
          corect: {
            ro: 'p(λ) = (λ + 1)²: valorile proprii sunt amândouă −1.',
            en: 'p(λ) = (λ + 1)²: the eigenvalues are both −1.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'V', titlu: 'Valori si vectori proprii - generalitati' },
        { doc: 'carte', loc: 'secțiunea 4.1' },
        { doc: 'seminar', nr: 4, loc: 'Problema 4.6', pentru: EXEMPLUL },
      ],
      cere: ['polinom_caracteristic', 'subspatiu_propriu', 'independenta_liniara'],
    },
    {
      id: 'raza_spectrala',
      grup: 'proprii',
      titlu: { ro: 'Raza spectrală', en: 'The spectral radius' },
      text: {
        ro: 'Raza spectrală ρ(A) este cel mai mare modul al valorilor proprii ale lui A: în planul complex, toate valorile proprii se află în discul cu centrul în origine și raza ρ(A), iar cel puțin una este pe marginea lui. Pentru orice normă de matrice care satisface ‖Ax‖ ≤ ‖A‖ ‖x‖ (o asemenea normă se numește consistentă), ρ(A) ≤ ‖A‖: dacă Ax = λx și ‖x‖ = 1, atunci |λ| = ‖Ax‖ ≤ ‖A‖. O normă ușor de calculat dă deci o margine pentru toate valorile proprii. Puterile Aᵏ tind la 0 exact când ρ(A) < 1. De aici vine condiția de convergență ρ(M⁻¹N) < 1 a metodelor iterative pentru sisteme liniare, în care matricea sistemului se scrie M − N și x⁽ᵏ⁺¹⁾ = M⁻¹(Nx⁽ᵏ⁾ + b). Tot de aici, un sistem discret x_(t+1) = Ax_t este stabil, adică x_t tinde la 0 din orice stare inițială, exact când toate valorile proprii ale lui A sunt în interiorul discului unitate, |λ_i| < 1.',
        en: 'The spectral radius ρ(A) is the largest absolute value of the eigenvalues of A: in the complex plane, all the eigenvalues lie in the disc centred at the origin with radius ρ(A), and at least one is on its boundary. For every matrix norm that satisfies ‖Ax‖ ≤ ‖A‖ ‖x‖ (such a norm is called consistent), ρ(A) ≤ ‖A‖: if Ax = λx and ‖x‖ = 1, then |λ| = ‖Ax‖ ≤ ‖A‖. A norm that is easy to compute thus gives a bound for all the eigenvalues. The powers Aᵏ tend to 0 exactly when ρ(A) < 1. This is where the convergence condition ρ(M⁻¹N) < 1 of the iterative methods for linear systems comes from, in which the matrix of the system is written M − N and x⁽ᵏ⁺¹⁾ = M⁻¹(Nx⁽ᵏ⁾ + b). For the same reason, a discrete system x_(t+1) = Ax_t is stable, that is x_t tends to 0 from every initial state, exactly when all the eigenvalues of A are inside the unit disc, |λ_i| < 1.',
      },
      formula: '\\rho(A) = \\max_{i = 1 : n} |\\lambda_i| \\le \\|A\\|, \\qquad \\lim_{k \\to \\infty} A^k = 0 \\iff \\rho(A) < 1',
      exemplu: {
        ro: 'A = [1 0 1; 1 5 0; −1 1 −1] are valorile proprii 5.0394 și −0.0197 ± 0.4450i, deci ρ(A) = 5.0394 și puterile ei nu tind la 0. Normele sunt mai mari: ‖A‖_F = 5.5678, iar norma 1 și norma ∞ sunt amândouă 6.',
        en: 'A = [1 0 1; 1 5 0; −1 1 −1] has the eigenvalues 5.0394 and −0.0197 ± 0.4450i, so ρ(A) = 5.0394 and its powers do not tend to 0. The norms are larger: ‖A‖_F = 5.5678, and the 1-norm and the ∞-norm are both 6.',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'V', titlu: 'Stabilitatea sistemelor - cazul discret' },
          scrie: {
            ro: 'Sistemul x_(t+1) = Ax_t este stabil dacă toate valorile proprii ale lui A sunt în discul unitate.',
            en: 'The system x_(t+1) = Ax_t is stable when all the eigenvalues of A are in the unit disc.',
          },
          corect: {
            ro: 'Valorile proprii trebuie să fie în interiorul discului, |λ_i| < 1, cum spune și concluzia demonstrației. A = [1] are valoarea proprie 1, pe marginea discului, iar x_(t+1) = x_t nu tinde la 0.',
            en: 'The eigenvalues must be inside the disc, |λ_i| < 1, as the conclusion of the proof says too. A = [1] has the eigenvalue 1, on the boundary of the disc, and x_(t+1) = x_t does not tend to 0.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'V', titlu: 'Valori si vectori proprii - generalitati' },
        { doc: 'slide', curs: 'V', titlu: 'Stabilitatea sistemelor - cazul discret' },
        { doc: 'slide', curs: 'III', titlu: 'Metode iterative pentru rezolvarea sistemelor liniare' },
        { doc: 'seminar', nr: 4, loc: 'Problema 4.2', pentru: { ro: 'Marginea dată de o normă', en: 'The bound given by a norm' } },
        { doc: 'carte', loc: 'Teorema 4.10', pentru: { ro: 'Marginea dată de o normă', en: 'The bound given by a norm' } },
        { doc: 'carte', loc: 'Exemplul 4.2', pentru: EXEMPLUL },
      ],
      cere: ['spectru', 'norma_matriceala'],
    },
    {
      id: 'vector_propriu_stanga',
      grup: 'proprii',
      titlu: { ro: 'Vectori proprii la stânga', en: 'Left eigenvectors' },
      text: {
        ro: 'Un vector x ≠ 0 cu Ax = λx se numește și vector propriu la dreapta. Un vector propriu la stânga al lui A, asociat valorii proprii λ, este un vector y ≠ 0 cu yᴴA = λyᴴ. Pentru o matrice reală și o valoare proprie reală condiția este yᵀA = λyᵀ, adică Aᵀy = λy: vectorii proprii la stânga ai lui A sunt vectorii proprii ai lui Aᵀ. Un vector propriu la dreapta al lui λ_1 este ortogonal pe orice vector propriu la stânga al unei valori proprii λ_2 ≠ λ_1, adică yᴴx = 0, iar pentru x și y ai aceleiași valori proprii simple yᴴx ≠ 0. Cu ei se măsoară sensibilitatea unei valori proprii simple: pentru x și y de normă 1, o perturbație mică a matricei, de normă spectrală ε, deplasează valoarea proprie cu cel mult aproximativ ε/|yᴴx|. Numărul 1/|yᴴx| se numește numărul de condiționare al valorii proprii. La o matrice simetrică vectorul propriu la dreapta este și vector propriu la stânga, deci numărul este 1, cel mai bun posibil.',
        en: 'A vector x ≠ 0 with Ax = λx is also called a right eigenvector. A left eigenvector of A, associated with the eigenvalue λ, is a vector y ≠ 0 with yᴴA = λyᴴ. For a real matrix and a real eigenvalue the condition is yᵀA = λyᵀ, that is Aᵀy = λy: the left eigenvectors of A are the eigenvectors of Aᵀ. A right eigenvector of λ_1 is orthogonal to every left eigenvector of an eigenvalue λ_2 ≠ λ_1, that is yᴴx = 0, while for x and y of the same simple eigenvalue yᴴx ≠ 0. They measure the sensitivity of a simple eigenvalue: for x and y of norm 1, a small perturbation of the matrix, of spectral norm ε, moves the eigenvalue by at most about ε/|yᴴx|. The number 1/|yᴴx| is called the condition number of the eigenvalue. For a symmetric matrix the right eigenvector is also a left eigenvector, so the number is 1, the best possible.',
      },
      formula: 'y^H A = \\lambda\\, y^H \\iff A^H y = \\bar{\\lambda}\\, y, \\qquad \\kappa_\\lambda = \\frac{1}{|y^H x|} \\quad (\\|x\\| = \\|y\\| = 1)',
      exemplu: {
        ro: 'Pentru A = [1 1; 0 2]: vectorii proprii la dreapta sunt x_1 = (1, 1) pentru λ_1 = 2 și x_2 = (1, 0) pentru λ_2 = 1; cei la stânga sunt y_1 = (0, 1) și y_2 = (1, −1). Într-adevăr y_1ᵀx_2 = 0 și y_2ᵀx_1 = 0, iar y_1ᵀx_1 = 1 ≠ 0. Pentru o valoare proprie care nu este simplă, produsul poate fi 0: A = [0 1; 0 0] are x = (1, 0), y = (0, 1) și yᵀx = 0. La o valoare proprie complexă se folosește ᴴ, nu ᵀ: pentru A = [1 1; −1 1] și λ = 1 + i, x = y = (1, i) dau yᴴx = 2, dar yᵀx = 0.',
        en: 'For A = [1 1; 0 2]: the right eigenvectors are x_1 = (1, 1) for λ_1 = 2 and x_2 = (1, 0) for λ_2 = 1; the left ones are y_1 = (0, 1) and y_2 = (1, −1). Indeed y_1ᵀx_2 = 0 and y_2ᵀx_1 = 0, and y_1ᵀx_1 = 1 ≠ 0. For an eigenvalue that is not simple, the product can be 0: A = [0 1; 0 0] has x = (1, 0), y = (0, 1) and yᵀx = 0. For a complex eigenvalue ᴴ is used, not ᵀ: for A = [1 1; −1 1] and λ = 1 + i, x = y = (1, i) give yᴴx = 2, but yᵀx = 0.',
      },
      greseli: [
        {
          loc: { doc: 'seminar', nr: 4, loc: 'Problema 4.4' },
          scrie: {
            ro: 'Din zᵀB = λzᵀ, cu B = [λ bᵀ; 0 C], rezultă z(2 : n) = (λ̄I − Cᵀ)⁻¹bz_1. Un vector propriu la stânga este definit prin aceeași relație, scrisă de două ori: yᵀA = λyᵀ sau yᵀA = λyᵀ.',
            en: 'From zᵀB = λzᵀ, with B = [λ bᵀ; 0 C], it follows that z(2 : n) = (λ̄I − Cᵀ)⁻¹bz_1. A left eigenvector is defined by the same relation, written twice: yᵀA = λyᵀ or yᵀA = λyᵀ.',
          },
          corect: {
            ro: 'z(2 : n) = (λI − Cᵀ)⁻¹bz_1, fără conjugarea lui λ. A doua relație trebuia să fie Aᵀy = λy.',
            en: 'z(2 : n) = (λI − Cᵀ)⁻¹bz_1, without conjugating λ. The second relation should have been Aᵀy = λy.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'V', titlu: 'Valori si vectori proprii - generalitati' },
        { doc: 'carte', loc: 'secțiunea 4.1' },
        { doc: 'seminar', nr: 4, loc: 'Problema 4.4', pentru: { ro: 'Ortogonalitatea', en: 'Orthogonality' } },
        { doc: 'carte', loc: 'secțiunea 4.10.1', pentru: { ro: 'Sensibilitatea', en: 'The sensitivity' } },
        { doc: 'carte', loc: 'secțiunea 4.10.2', pentru: { ro: 'Cazul simetric', en: 'The symmetric case' } },
      ],
      cere: ['valoare_proprie', 'transpusa', 'transpusa_conjugata', 'produs_scalar', 'multiplicitate', 'conditionare'],
    },
    {
      id: 'subspatiu_invariant',
      grup: 'proprii',
      titlu: { ro: 'Subspațiu invariant', en: 'Invariant subspace' },
      text: {
        ro: 'Un subspațiu S este invariant pentru A (A-invariant) dacă Ax rămâne în S pentru orice x din S. Subspațiul generat de câțiva vectori proprii este invariant; subspațiul propriu al unei valori proprii este un caz particular. Dacă coloanele matricei V, de tip n × p, formează o bază a lui S, există o matrice B de ordin p cu AV = VB, iar valorile proprii ale lui B sunt valori proprii ale lui A; invers, o relație AV = VB arată că Im V este invariant. B descrie cum acționează A în interiorul subspațiului: de aici vine reducerea problemei la una mai mică, deflația. Dacă S este invariant pentru A, complementul lui ortogonal este invariant pentru Aᴴ: pentru x din S și y din complement, (Aᴴy)ᴴx = yᴴ(Ax) = 0. O matrice reală A cu o pereche de valori proprii complex conjugate α ± iβ, β ≠ 0, are vectorii proprii v_1 ± iv_2, cu v_1 și v_2 reali și liniar independenți. Separând părțile reale și imaginare, Av_1 = αv_1 − βv_2 și Av_2 = βv_1 + αv_2, deci planul Im[v_1 v_2] este invariant: A[v_1 v_2] = [v_1 v_2] · [α β; −β α]. Pe această relație se sprijină blocurile 2 × 2 ale formei Schur reale.',
        en: 'A subspace S is invariant for A (A-invariant) when Ax stays in S for every x in S. The subspace spanned by a few eigenvectors is invariant; the eigenspace of an eigenvalue is a particular case. If the columns of the n × p matrix V form a basis of S, there is a matrix B of order p with AV = VB, and the eigenvalues of B are eigenvalues of A; conversely, a relation AV = VB shows that Im V is invariant. B describes how A acts inside the subspace: this is where the reduction of the problem to a smaller one, deflation, comes from. If S is invariant for A, its orthogonal complement is invariant for Aᴴ: for x in S and y in the complement, (Aᴴy)ᴴx = yᴴ(Ax) = 0. A real matrix A with a pair of complex conjugate eigenvalues α ± iβ, β ≠ 0, has the eigenvectors v_1 ± iv_2, with v_1 and v_2 real and linearly independent. Separating the real and imaginary parts, Av_1 = αv_1 − βv_2 and Av_2 = βv_1 + αv_2, so the plane Im[v_1 v_2] is invariant: A[v_1 v_2] = [v_1 v_2] · [α β; −β α]. The 2 × 2 blocks of the real Schur form rest on this relation.',
      },
      formula: 'A\\mathcal{S} \\subseteq \\mathcal{S}, \\qquad \\mathcal{S} = \\mathrm{Im}\\,V, \\quad AV = VB, \\quad \\lambda(B) \\subseteq \\lambda(A)',
      exemplu: {
        ro: 'A = (1/6) · [5 25 9; −1 −5 −9; 0 24 24] are valorile proprii 2 și 1 ± i, cu vectorii proprii v_1 = (−1, −1, 2) și v_2 ± iv_3, unde v_2 = (5, −1, 2) și v_3 = (2, 2, −2). Dreapta Im[v_1] este invariantă, cu B_1 = 2. Planul Im[v_2 v_3] este invariant: A[v_2 v_3] = [v_2 v_3] · [1 1; −1 1], iar blocul [1 1; −1 1] are valorile proprii 1 + i și 1 − i.',
        en: 'A = (1/6) · [5 25 9; −1 −5 −9; 0 24 24] has the eigenvalues 2 and 1 ± i, with the eigenvectors v_1 = (−1, −1, 2) and v_2 ± iv_3, where v_2 = (5, −1, 2) and v_3 = (2, 2, −2). The line Im[v_1] is invariant, with B_1 = 2. The plane Im[v_2 v_3] is invariant: A[v_2 v_3] = [v_2 v_3] · [1 1; −1 1], and the block [1 1; −1 1] has the eigenvalues 1 + i and 1 − i.',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'V', titlu: 'Subspatii invariante' },
          scrie: {
            ro: 'Vectorii x_(1,2) = v_1 ± iv_2 sunt vectori proprii reali, asociați valorilor proprii complex conjugate α ± iβ, cu β ≠ 0.',
            en: 'The vectors x_(1,2) = v_1 ± iv_2 are real eigenvectors, associated with the complex conjugate eigenvalues α ± iβ, with β ≠ 0.',
          },
          corect: {
            ro: 'Sunt vectori proprii complecși; reali sunt v_1 și v_2. Dacă A este reală și β ≠ 0, un vector real x ar da Ax real, dar (α + iβ)x nereal.',
            en: 'They are complex eigenvectors; the real ones are v_1 and v_2. If A is real and β ≠ 0, a real vector x would give a real Ax, but an (α + iβ)x that is not real.',
          },
        },
        {
          loc: { doc: 'slide', curs: 'V', titlu: 'Forma Schur reala' },
          scrie: {
            ro: 'Pentru V = [v_1 v_2], AV = VB cu B = [α −β; β α].',
            en: 'For V = [v_1 v_2], AV = VB with B = [α −β; β α].',
          },
          corect: {
            ro: 'B = [α β; −β α], pentru că Av_1 = αv_1 − βv_2 și Av_2 = βv_1 + αv_2.',
            en: 'B = [α β; −β α], because Av_1 = αv_1 − βv_2 and Av_2 = βv_1 + αv_2.',
          },
        },
        {
          loc: { doc: 'carte', loc: 'Propoziția 4.1' },
          scrie: {
            ro: 'Din Av_1 = αv_1 − βv_2 și Av_2 = βv_1 + αv_2 rezultă AV = VB cu B = [α −β; β α].',
            en: 'From Av_1 = αv_1 − βv_2 and Av_2 = βv_1 + αv_2 it follows that AV = VB with B = [α −β; β α].',
          },
          corect: {
            ro: 'B = [α β; −β α]: coloanele lui B sunt coeficienții celor două egalități, (α, −β) și (β, α).',
            en: 'B = [α β; −β α]: the columns of B are the coefficients of the two equalities, (α, −β) and (β, α).',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'V', titlu: 'Subspatii invariante' },
        { doc: 'slide', curs: 'V', titlu: 'Forma Schur reala' },
        { doc: 'carte', loc: 'Propoziția 4.1' },
        { doc: 'slide', curs: 'V', titlu: 'Subspatii invariante - Exemplu', pentru: EXEMPLUL },
        { doc: 'carte', loc: 'Exemplul 4.1', pentru: EXEMPLUL },
      ],
      cere: ['valoare_proprie', 'baza', 'imagine_nucleu', 'spectru', 'subspatiu_propriu', 'complement_ortogonal', 'transpusa_conjugata'],
    },
    {
      id: 'asemanare',
      grup: 'proprii',
      titlu: { ro: 'Matrice asemenea', en: 'Similar matrices' },
      text: {
        ro: 'Matricele A și B sunt asemenea dacă B = T⁻¹AT pentru o matrice nesingulară T. Două matrice asemenea au același spectru, iar dacă x este vector propriu al lui A, atunci T⁻¹x este vector propriu al lui B pentru aceeași valoare proprie. Dacă T este ortogonală, B = TᵀAT și matricele se numesc ortogonal asemenea (unitar asemenea, dacă T este unitară). O transformare de asemănare înmulțește deci matricea din ambele părți; înmulțirea numai la stânga, ca în eliminarea gaussiană sau în triangularizarea ortogonală, schimbă în general valorile proprii. Algoritmul QR și deflația ortogonală aplică transformări ortogonale de asemănare: ele creează zerouri fără să schimbe valorile proprii și fără să schimbe sensibilitatea lor la perturbații. Forma Hessenberg, cu zerouri sub prima subdiagonală, se poate obține și cu transformări gaussiene de asemănare, la jumătate din cost, dar ele nu păstrează această sensibilitate. Relația se scrie și B = TAT⁻¹; atunci vectorii proprii sunt legați prin x_B = Tx_A.',
        en: 'The matrices A and B are similar when B = T⁻¹AT for a nonsingular matrix T. Two similar matrices have the same spectrum, and if x is an eigenvector of A, then T⁻¹x is an eigenvector of B for the same eigenvalue. If T is orthogonal, B = TᵀAT and the matrices are called orthogonally similar (unitarily similar, if T is unitary). A similarity transformation thus multiplies the matrix on both sides; multiplying only on the left, as in Gaussian elimination or in orthogonal triangularization, changes the eigenvalues in general. The QR algorithm and the orthogonal deflation apply orthogonal similarity transformations: they create zeros without changing the eigenvalues and without changing their sensitivity to perturbations. The Hessenberg form, with zeros below the first subdiagonal, can also be reached with Gaussian similarity transformations, at half the cost, but they do not keep this sensitivity. The relation is also written B = TAT⁻¹; then the eigenvectors are linked by x_B = Tx_A.',
      },
      formula: 'B = T^{-1} A T \\;\\Longrightarrow\\; \\lambda(B) = \\lambda(A), \\qquad Ax = \\lambda x \\;\\Longrightarrow\\; B\\,(T^{-1}x) = \\lambda\\,(T^{-1}x)',
      exemplu: {
        ro: 'Pentru A = [2 1; 1 2] și T = [1 1; 0 1]: T⁻¹ = [1 −1; 0 1] și B = T⁻¹AT = [1 0; 1 3], cu aceleași valori proprii 3 și 1. Vectorul propriu x = (1, 1) al lui A pentru λ = 3 devine T⁻¹x = (0, 1), iar B · (0, 1) = (0, 3). Înmulțită numai la stânga, T⁻¹A = [1 −1; 1 2] are alte valori proprii: (3 ± i√3)/2.',
        en: 'For A = [2 1; 1 2] and T = [1 1; 0 1]: T⁻¹ = [1 −1; 0 1] and B = T⁻¹AT = [1 0; 1 3], with the same eigenvalues 3 and 1. The eigenvector x = (1, 1) of A for λ = 3 becomes T⁻¹x = (0, 1), and B · (0, 1) = (0, 3). Multiplied only on the left, T⁻¹A = [1 −1; 1 2] has other eigenvalues: (3 ± i√3)/2.',
      },
      sursa: [
        { doc: 'slide', curs: 'V', titlu: 'Matrice asemenea' },
        { doc: 'slide', curs: 'V', titlu: 'Forma Schur' },
        { doc: 'seminar', nr: 4, loc: 'secțiunea 4.1' },
        { doc: 'carte', loc: 'Definiția 4.3' },
        { doc: 'carte', loc: 'Propoziția 4.5', pentru: { ro: 'Păstrarea sensibilității', en: 'Keeping the sensitivity' } },
        { doc: 'carte', loc: 'Observația 4.4', pentru: { ro: 'Transformările gaussiene', en: 'Gaussian transformations' } },
      ],
      cere: ['spectru', 'identitate', 'ortogonala', 'transpusa_conjugata'],
    },
    {
      id: 'urma_determinant',
      grup: 'proprii',
      titlu: { ro: 'Urma, determinantul și valorile proprii', en: 'Trace, determinant and eigenvalues' },
      text: {
        ro: 'Suma valorilor proprii ale unei matrice, numărate cu multiplicitatea lor, este egală cu urma ei, iar produsul lor este egal cu determinantul. De aici, A este singulară exact când 0 este valoare proprie. Motivul: două matrice asemenea au aceeași urmă și același determinant, iar orice matrice este asemenea cu una superior triunghiulară, eventual cu elemente complexe, care are pe diagonală chiar valorile proprii. Relațiile dau o verificare rapidă a unor valori proprii calculate: suma lor trebuie să fie urma. Pentru un bloc real 2 × 2, urma și determinantul sunt suma și produsul celor două valori proprii, deci sunt numere reale chiar când valorile proprii sunt complexe; de aceea pasul dublu al algoritmului QR și triangularizarea blocurilor 2 × 2 lucrează cu ele.',
        en: 'The sum of the eigenvalues of a matrix, counted with their multiplicity, equals its trace, and their product equals the determinant. Hence A is singular exactly when 0 is an eigenvalue. The reason: two similar matrices have the same trace and the same determinant, and every matrix is similar to an upper triangular one, possibly with complex entries, which has exactly the eigenvalues on its diagonal. The relations give a quick check of computed eigenvalues: their sum must be the trace. For a real 2 × 2 block, the trace and the determinant are the sum and the product of the two eigenvalues, so they are real numbers even when the eigenvalues are complex; this is why the double step of the QR algorithm and the triangularization of the 2 × 2 blocks work with them.',
      },
      formula: '\\sum_{i=1}^{n} \\lambda_i = \\mathrm{tr}(A), \\qquad \\prod_{i=1}^{n} \\lambda_i = \\det(A)',
      exemplu: {
        ro: 'Matricea A = (1/6) · [5 25 9; −1 −5 −9; 0 24 24] are valorile proprii 2, 1 + i și 1 − i. Suma lor este 4 = (5 − 5 + 24)/6 = tr(A), iar produsul lor, 2 · (1 + i)(1 − i) = 4, este det(A).',
        en: 'The matrix A = (1/6) · [5 25 9; −1 −5 −9; 0 24 24] has the eigenvalues 2, 1 + i and 1 − i. Their sum is 4 = (5 − 5 + 24)/6 = tr(A), and their product, 2 · (1 + i)(1 − i) = 4, is det(A).',
      },
      greseli: [
        {
          loc: { doc: 'seminar', nr: 4, loc: 'Problema 4.1' },
          scrie: {
            ro: 'Spectrul lui A este {λ_i, λ_i, ..., λ_i}.',
            en: 'The spectrum of A is {λ_i, λ_i, ..., λ_i}.',
          },
          corect: {
            ro: 'Este {λ_1, λ_2, ..., λ_n}.',
            en: 'It is {λ_1, λ_2, ..., λ_n}.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'V', titlu: 'Valori si vectori proprii - generalitati' },
        { doc: 'slide', curs: 'V', titlu: 'Strategia pasilor dubli - schema de calcul' },
        { doc: 'slide', curs: 'V', titlu: 'Triangularizarea blocurilor diagonale 2 × 2' },
        { doc: 'seminar', nr: 4, loc: 'Problema 4.1', pentru: { ro: 'Motivul', en: 'The reason' } },
        { doc: 'slide', curs: 'V', titlu: 'Subspatii invariante - Exemplu', pentru: EXEMPLUL },
      ],
      cere: ['spectru', 'urma', 'determinant', 'asemanare'],
    },
    {
      id: 'diagonalizabila',
      grup: 'proprii',
      titlu: { ro: 'Matrice diagonalizabilă', en: 'Diagonalizable matrix' },
      text: {
        ro: 'O matrice de ordin n este diagonalizabilă dacă are n vectori proprii liniar independenți; se mai numește și matrice simplă (o valoare proprie simplă este altceva: una care nu se repetă). Cu acești vectori drept coloane ale unei matrice X, AX = XΛ, deci X⁻¹AX = Λ este diagonală și are pe diagonală valorile proprii: A este asemenea cu o matrice diagonală. Vectorii proprii asociați unor valori proprii distincte sunt liniar independenți, deci o matrice cu n valori proprii distincte este diagonalizabilă; reciproca este falsă. Din A = XΛX⁻¹ rezultă Aᵏ = XΛᵏX⁻¹: puterile lui A se reduc la puterile valorilor proprii. Pe această relație se sprijină studiul stabilității sistemelor x_(t+1) = Ax_t și metoda puterii, care presupune că vectorii proprii formează o bază. Valorile proprii pot fi complexe, deci și X; de aceea se spune și "diagonalizabilă peste C".',
        en: 'A matrix of order n is diagonalizable when it has n linearly independent eigenvectors; it is also called a simple matrix (a simple eigenvalue is something else: one that does not repeat). With these vectors as the columns of a matrix X, AX = XΛ, so X⁻¹AX = Λ is diagonal and carries the eigenvalues on its diagonal: A is similar to a diagonal matrix. Eigenvectors associated with distinct eigenvalues are linearly independent, so a matrix with n distinct eigenvalues is diagonalizable; the converse is false. From A = XΛX⁻¹ it follows that Aᵏ = XΛᵏX⁻¹: the powers of A reduce to the powers of the eigenvalues. The study of the stability of the systems x_(t+1) = Ax_t and the power method, which assumes that the eigenvectors form a basis, rest on this relation. The eigenvalues can be complex, hence X too; this is why one also says "diagonalizable over C".',
      },
      formula: 'X^{-1} A X = \\Lambda = \\mathrm{diag}(\\lambda_1, \\dots, \\lambda_n), \\qquad A^k = X \\Lambda^k X^{-1}',
      exemplu: {
        ro: 'Pentru A = [2 1; 1 2], cu X = [1 1; 1 −1]: AX = [3 1; 3 −1] = X · diag(3, 1), deci X⁻¹AX = diag(3, 1). De aici A⁵ = X · diag(243, 1) · X⁻¹ = [122 121; 121 122]. Matricea unitate I_2 are valoarea proprie 1 dublă și este diagonalizabilă: valorile proprii distincte nu sunt necesare.',
        en: 'For A = [2 1; 1 2], with X = [1 1; 1 −1]: AX = [3 1; 3 −1] = X · diag(3, 1), so X⁻¹AX = diag(3, 1). Hence A⁵ = X · diag(243, 1) · X⁻¹ = [122 121; 121 122]. The identity matrix I_2 has the double eigenvalue 1 and is diagonalizable: distinct eigenvalues are not necessary.',
      },
      sursa: [
        { doc: 'slide', curs: 'II', titlu: 'Valori si vectori proprii' },
        { doc: 'slide', curs: 'V', titlu: 'Stabilitatea sistemelor - cazul discret' },
        { doc: 'slide', curs: 'V', titlu: 'Valori si vectori proprii - generalitati' },
        { doc: 'slide', curs: 'V', titlu: 'Matrice asemenea - Caz particular' },
        { doc: 'slide', curs: 'V', titlu: 'Metoda puterii' },
        { doc: 'seminar', nr: 4, loc: 'secțiunea 4.1' },
        { doc: 'carte', loc: 'secțiunea 4.1.3' },
      ],
      cere: ['asemanare', 'independenta_liniara', 'diagonala', 'baza'],
    },
    {
      id: 'defectiva',
      grup: 'proprii',
      titlu: { ro: 'Matrice defectivă și forma Jordan', en: 'Defective matrix and the Jordan form' },
      text: {
        ro: 'O matrice este defectivă dacă nu este diagonalizabilă: are mai puțin de n vectori proprii liniar independenți. Aceasta se întâmplă numai când o valoare proprie se repetă și subspațiul ei propriu are dimensiunea mai mică decât numărul de repetări. Cea mai simplă formă la care se poate aduce prin asemănare orice matrice este forma canonică Jordan: ea are valorile proprii pe diagonală, 1 pe unele poziții imediat deasupra diagonalei, între două valori proprii egale, și 0 în rest. Forma Jordan este diagonală exact pentru matricele diagonalizabile. Ea este foarte sensibilă la perturbații: o schimbare oricât de mică a matricei îi poate schimba structura. De aceea calculul numeric folosește forma Schur, tot superior triunghiulară, care se obține prin transformări ortogonale și există și pentru matricele defective.',
        en: 'A matrix is defective when it is not diagonalizable: it has fewer than n linearly independent eigenvectors. This happens only when an eigenvalue repeats and its eigenspace has a dimension smaller than the number of repetitions. The simplest form to which every matrix can be brought by similarity is the Jordan canonical form: it has the eigenvalues on the diagonal, 1 in some of the positions just above the diagonal, between two equal eigenvalues, and 0 elsewhere. The Jordan form is diagonal exactly for diagonalizable matrices. It is very sensitive to perturbations: an arbitrarily small change of the matrix can change its structure. This is why numerical computation uses the Schur form, also upper triangular, which is obtained by orthogonal transformations and exists for defective matrices too.',
      },
      formula: 'T^{-1} A T = \\begin{bmatrix} \\lambda_1 & \\delta_1 & & \\\\ & \\lambda_2 & \\ddots & \\\\ & & \\ddots & \\delta_{n-1} \\\\ & & & \\lambda_n \\end{bmatrix}, \\qquad \\delta_i \\in \\{0, 1\\}, \\qquad \\lambda_i \\ne \\lambda_{i+1} \\;\\Longrightarrow\\; \\delta_i = 0',
      exemplu: {
        ro: 'A = [1 −2; 2 −3] are valoarea proprie −1 dublă și o singură direcție proprie, (1, 1), deci este defectivă. Cu T = [1 1/2; 1 0], T⁻¹AT = [−1 1; 0 −1] este forma ei Jordan. Dacă elementul 0 de sub diagonala acestei forme se înlocuiește cu 10⁻⁸, valorile proprii devin −1 ± 10⁻⁴, distincte, iar forma Jordan devine diagonală: de aici sensibilitatea. Cu matricea ortogonală Q = (1/√2) · [1 1; 1 −1], QᵀAQ = [−1 4; 0 −1] este o formă Schur a lui A: valoarea proprie se citește pe diagonală, deși A nu se poate diagonaliza.',
        en: 'A = [1 −2; 2 −3] has the double eigenvalue −1 and a single eigendirection, (1, 1), so it is defective. With T = [1 1/2; 1 0], T⁻¹AT = [−1 1; 0 −1] is its Jordan form. If the entry 0 below the diagonal of this form is replaced by 10⁻⁸, the eigenvalues become −1 ± 10⁻⁴, distinct, and the Jordan form becomes diagonal: this is the sensitivity. With the orthogonal matrix Q = (1/√2) · [1 1; 1 −1], QᵀAQ = [−1 4; 0 −1] is a Schur form of A: the eigenvalue is read on the diagonal, although A cannot be diagonalized.',
      },
      sursa: [
        { doc: 'slide', curs: 'II', titlu: 'Vectori proprii pentru matrici triunghiulare' },
        { doc: 'slide', curs: 'V', titlu: 'Stabilitatea sistemelor - cazul continuu' },
        { doc: 'seminar', nr: 4, loc: 'secțiunea 4.1', pentru: { ro: 'Forma Jordan', en: 'The Jordan form' } },
        { doc: 'carte', loc: 'secțiunea 4.1.3', pentru: { ro: 'Forma Jordan', en: 'The Jordan form' } },
        { doc: 'seminar', nr: 4, loc: 'Problema 4.6', pentru: EXEMPLUL },
      ],
      cere: ['diagonalizabila', 'multiplicitate'],
    },
    {
      id: 'gershgorin',
      grup: 'proprii',
      titlu: { ro: 'Discurile Gershgorin', en: 'The Gershgorin discs' },
      text: {
        ro: 'Discul Gershgorin al liniei i este discul din planul complex cu centrul în a_ii și raza egală cu suma modulelor celorlalte elemente ale liniei. Teorema lui Gershgorin: fiecare valoare proprie a lui A se află în cel puțin unul dintre cele n discuri. Valorile proprii se localizează astfel direct din elementele matricei, fără să fie calculate. Dacă m discuri nu se ating cu celelalte, reuniunea lor conține exact m valori proprii, numărate cu multiplicitatea lor; în particular, un disc izolat conține exact una. Aplicată lui Aᵀ, care are același spectru, teorema dă discuri construite pe coloane. Când elementele din afara diagonalei sunt mici, discurile sunt mici și diagonala aproximează valorile proprii: de aceea teorema ajută la decizia de a neglija elemente din afara diagonalei.',
        en: 'The Gershgorin disc of row i is the disc of the complex plane centred at a_ii, with radius equal to the sum of the absolute values of the other entries of the row. The Gershgorin theorem: every eigenvalue of A lies in at least one of the n discs. The eigenvalues are thus located directly from the entries of the matrix, without being computed. If m discs do not touch the others, their union contains exactly m eigenvalues, counted with their multiplicity; in particular, an isolated disc contains exactly one. Applied to Aᵀ, which has the same spectrum, the theorem gives discs built on the columns. When the entries off the diagonal are small, the discs are small and the diagonal approximates the eigenvalues: this is why the theorem helps to decide when entries off the diagonal can be neglected.',
      },
      formula: '\\mathcal{D}_i = \\Bigl\\{ z \\in \\mathbb{C} : |z - a_{ii}| \\le \\sum_{j \\ne i} |a_{ij}| \\Bigr\\}, \\qquad \\lambda(A) \\subset \\bigcup_{i=1}^{n} \\mathcal{D}_i',
      exemplu: {
        ro: 'Pentru A = [1 0 1; 1 5 0; −1 1 −1] discurile au centrele 1, 5, −1 și razele 1, 1, 2. Discul al doilea nu le atinge pe celelalte și conține valoarea proprie 5.0394. Primul și al treilea se intersectează, iar reuniunea lor conține celelalte două valori proprii, −0.0197 ± 0.4450i, aflate amândouă în discul al treilea.',
        en: 'For A = [1 0 1; 1 5 0; −1 1 −1] the discs have centres 1, 5, −1 and radii 1, 1, 2. The second disc does not touch the others and contains the eigenvalue 5.0394. The first and the third intersect, and their union contains the other two eigenvalues, −0.0197 ± 0.4450i, both of them in the third disc.',
      },
      sursa: [
        { doc: 'carte', loc: 'Teorema 4.11' },
        { doc: 'seminar', nr: 4, loc: 'Problema 4.2' },
        { doc: 'carte', loc: 'Exemplul 4.2', pentru: EXEMPLUL },
      ],
      cere: ['spectru'],
    },
    {
      id: 'spectru_produs',
      grup: 'proprii',
      titlu: { ro: 'Valorile proprii ale lui AB și BA', en: 'The eigenvalues of AB and BA' },
      text: {
        ro: 'Pentru A de tip m × n și B de tip n × m, cu m > n, matricea AB, de ordin m, are valorile proprii ale lui BA, de ordin n, și încă m − n valori proprii nule. În particular, AB și BA au aceleași valori proprii nenule, iar pentru m = n au același spectru. Luând B = Aᵀ: AAᵀ și AᵀA au aceleași valori proprii nenule. Proprietatea ajută când una dintre cele două matrice este mult mai mică. La analiza componentelor principale, o metodă de reducere a dimensiunii datelor, vectorii proprii ai unei matrice mari XᵀX se obțin din cei ai matricei mici XXᵀ: dacă XXᵀu = λu și λ ≠ 0, atunci Xᵀu este vector propriu al lui XᵀX pentru același λ. Pentru λ = 0, Xᵀu este vectorul nul, deci nu este vector propriu. Pe aceeași proprietate se sprijină valorile singulare nenule ale unei matrice A, ale căror pătrate sunt valorile proprii nenule ale lui AᵀA și ale lui AAᵀ.',
        en: 'For A of type m × n and B of type n × m, with m > n, the matrix AB, of order m, has the eigenvalues of BA, of order n, and m − n more zero eigenvalues. In particular, AB and BA have the same nonzero eigenvalues, and for m = n they have the same spectrum. Taking B = Aᵀ: AAᵀ and AᵀA have the same nonzero eigenvalues. The property helps when one of the two matrices is much smaller. In principal component analysis, a method that reduces the dimension of data, the eigenvectors of a large matrix XᵀX are obtained from those of the small matrix XXᵀ: if XXᵀu = λu and λ ≠ 0, then Xᵀu is an eigenvector of XᵀX for the same λ. For λ = 0, Xᵀu is the zero vector, so it is not an eigenvector. The nonzero singular values of a matrix A, whose squares are the nonzero eigenvalues of AᵀA and of AAᵀ, rest on the same property.',
      },
      formula: '\\lambda(AB) = \\lambda(BA) \\cup \\{ \\underbrace{0, \\dots, 0}_{m - n} \\}',
      exemplu: {
        ro: 'Pentru A = [1; 2], o coloană, și B = [3 4], o linie: AB = [3 4; 6 8] are valorile proprii 11 și 0, iar BA = 11.',
        en: 'For A = [1; 2], a column, and B = [3 4], a row: AB = [3 4; 6 8] has the eigenvalues 11 and 0, and BA = 11.',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'V', titlu: 'Aplicatia IV: eigenfaces + PCA' },
          scrie: {
            ro: 'Dacă u_i este vector propriu al lui TᵀT, atunci v_i = Tu_i este vector propriu al lui S = TTᵀ.',
            en: 'If u_i is an eigenvector of TᵀT, then v_i = Tu_i is an eigenvector of S = TTᵀ.',
          },
          corect: {
            ro: 'Este adevărat numai pentru λ_i ≠ 0: ‖Tu_i‖² = λ_i‖u_i‖², deci pentru λ_i = 0 vectorul Tu_i este nul. Cazul apare mereu când datele sunt centrate, cu u_i = (1, ..., 1).',
            en: 'This is true only for λ_i ≠ 0: ‖Tu_i‖² = λ_i‖u_i‖², so for λ_i = 0 the vector Tu_i is zero. The case always occurs when the data are centred, with u_i = (1, ..., 1).',
          },
        },
        {
          loc: { doc: 'slide', curs: 'V', titlu: 'Recunoastere faciala folosind PCA' },
          scrie: {
            ro: 'Dacă u_i este vector propriu al lui XXᵀ, atunci v_i = Xᵀu_i este vector propriu al lui XᵀX.',
            en: 'If u_i is an eigenvector of XXᵀ, then v_i = Xᵀu_i is an eigenvector of XᵀX.',
          },
          corect: {
            ro: 'Este adevărat numai pentru λ_i ≠ 0. Datele fiind centrate, XXᵀu = 0 pentru u = (1, ..., 1), iar Xᵀu este vectorul nul.',
            en: 'This is true only for λ_i ≠ 0. The data being centred, XXᵀu = 0 for u = (1, ..., 1), and Xᵀu is the zero vector.',
          },
        },
        {
          loc: { doc: 'seminar', nr: 4, loc: 'Problema 4.3' },
          scrie: {
            ro: 'Matricele C = [AB 0; B 0] și D = [0 0; B BA] sunt asemenea, pentru că D = TCT⁻¹ cu T = [I A; 0 I].',
            en: 'The matrices C = [AB 0; B 0] and D = [0 0; B BA] are similar, because D = TCT⁻¹ with T = [I A; 0 I].',
          },
          corect: {
            ro: 'D = T⁻¹CT, cu același T; concluzia rămâne.',
            en: 'D = T⁻¹CT, with the same T; the conclusion stays.',
          },
        },
      ],
      sursa: [
        { doc: 'seminar', nr: 4, loc: 'Problema 4.3' },
        { doc: 'slide', curs: 'V', titlu: 'Aplicatia IV: eigenfaces + PCA' },
        { doc: 'slide', curs: 'V', titlu: 'Recunoastere faciala folosind PCA' },
        { doc: 'slide', curs: 'VI', titlu: 'DVS' },
      ],
      cere: ['spectru', 'asemanare', 'matmul', 'bloc'],
    },
    {
      id: 'proprii_unitate_plus_rang1',
      grup: 'proprii',
      titlu: { ro: 'Valorile proprii ale matricei I + uvᵀ', en: 'The eigenvalues of the matrix I + uvᵀ' },
      text: {
        ro: 'Matricea A = I + uvᵀ, cu u și v vectori nenuli din Rⁿ, are valoarea proprie 1 + vᵀu și, de n − 1 ori, valoarea proprie 1. Direct din definiție: u este vector propriu pentru 1 + vᵀu, pentru că (I + uvᵀ)u = (1 + vᵀu)u, iar orice vector x ≠ 0 cu vᵀx = 0 este vector propriu pentru 1. Tot spectrul se vede cu un singur reflector Q, care duce u într-un multiplu al lui e_1: matricea ortogonal asemenea QᵀAQ = I + e_1wᵀ este superior triunghiulară și are pe diagonală 1 + vᵀu, 1, ..., 1. Este un caz în care valorile proprii se obțin printr-un număr finit de operații. Produsul lor, 1 + vᵀu, este determinantul matricei. Dacă vᵀu = 0, cele două valori coincid: 1 are multiplicitatea n, dar numai n − 1 vectori proprii liniar independenți, deci matricea este defectivă.',
        en: 'The matrix A = I + uvᵀ, with u and v nonzero vectors of Rⁿ, has the eigenvalue 1 + vᵀu and, n − 1 times, the eigenvalue 1. Directly from the definition: u is an eigenvector for 1 + vᵀu, because (I + uvᵀ)u = (1 + vᵀu)u, and every vector x ≠ 0 with vᵀx = 0 is an eigenvector for 1. The whole spectrum is seen with a single reflector Q, which takes u to a multiple of e_1: the orthogonally similar matrix QᵀAQ = I + e_1wᵀ is upper triangular and has 1 + vᵀu, 1, ..., 1 on its diagonal. It is a case in which the eigenvalues are obtained in a finite number of operations. Their product, 1 + vᵀu, is the determinant of the matrix. If vᵀu = 0, the two values coincide: 1 has multiplicity n but only n − 1 linearly independent eigenvectors, so the matrix is defective.',
      },
      formula: '\\lambda(I_n + u v^T) = \\{ 1 + v^T u,\\ \\underbrace{1, \\dots, 1}_{n - 1} \\}',
      exemplu: {
        ro: 'Pentru u = (1, 2) și v = (3, 1): vᵀu = 5 și I + uvᵀ = [4 1; 6 3], cu valorile proprii 6 = 1 + vᵀu și 1. Vectorii proprii sunt u = (1, 2), pentru că [4 1; 6 3] · (1, 2) = (6, 12), și (1, −3), care este perpendicular pe v.',
        en: 'For u = (1, 2) and v = (3, 1): vᵀu = 5 and I + uvᵀ = [4 1; 6 3], with the eigenvalues 6 = 1 + vᵀu and 1. The eigenvectors are u = (1, 2), because [4 1; 6 3] · (1, 2) = (6, 12), and (1, −3), which is perpendicular to v.',
      },
      greseli: [
        {
          loc: { doc: 'seminar', nr: 4, loc: 'Problema 4.10' },
          scrie: {
            ro: '1 este valoare proprie a matricei I + uvᵀ cu ordinul de multiplicitate n − 1.',
            en: '1 is an eigenvalue of the matrix I + uvᵀ with multiplicity n − 1.',
          },
          corect: {
            ro: 'Multiplicitatea este n − 1 dacă vᵀu ≠ 0 și n dacă vᵀu = 0. Pentru u = (1, 2, −1) și v = (1, 1, 3) polinomul caracteristic este (λ − 1)³.',
            en: 'The multiplicity is n − 1 if vᵀu ≠ 0 and n if vᵀu = 0. For u = (1, 2, −1) and v = (1, 1, 3) the characteristic polynomial is (λ − 1)³.',
          },
        },
      ],
      sursa: [
        { doc: 'seminar', nr: 4, loc: 'Problema 4.10' },
      ],
      cere: ['unitate_plus_rang1', 'asemanare', 'reflector', 'multiplicitate', 'triunghiulara', 'defectiva'],
    },
    {
      id: 'valoare_dominanta',
      grup: 'proprii',
      titlu: { ro: 'Valoarea proprie dominantă', en: 'The dominant eigenvalue' },
      text: {
        ro: 'O valoare proprie este dominantă dacă modulul ei este strict mai mare decât modulul oricărei valori proprii diferite de ea. Dacă ea nu se repetă și valorile proprii se numerotează în ordinea descrescătoare a modulelor, |λ_1| > |λ_2| ≥ ... ≥ |λ_n|. Sub ipotezele metodei puterii, vectorul calculat tinde spre direcția vectorului propriu al lui λ_1 (dacă λ_1 < 0, el își schimbă semnul la fiecare pas), iar raportul |λ_2/λ_1| dă viteza: cu cât este mai mic, cu atât convergența este mai rapidă. Valoarea este net dominantă când raportul este mic. Dacă valoarea dominantă se repetă, metoda puterii tinde spre direcția unui vector din subspațiul ei propriu. O matrice poate să nu aibă valoare dominantă: când două valori proprii diferite au amândouă modulul maxim, de exemplu λ și −λ sau, la o matrice reală, o pereche complex conjugată. Atunci șirul metodei puterii în general nu converge. Când lipsește o valoare net dominantă, se poate încerca o deplasare μ pentru care A − μI să aibă una.',
        en: 'An eigenvalue is dominant when its absolute value is strictly larger than the absolute value of every eigenvalue different from it. If it does not repeat and the eigenvalues are numbered in decreasing order of the absolute values, |λ_1| > |λ_2| ≥ ... ≥ |λ_n|. Under the hypotheses of the power method, the computed vector tends to the direction of the eigenvector of λ_1 (if λ_1 < 0, it changes sign at every step), and the ratio |λ_2/λ_1| gives the speed: the smaller it is, the faster the convergence. The value is clearly dominant when the ratio is small. If the dominant value repeats, the power method tends to the direction of a vector of its eigenspace. A matrix may have no dominant eigenvalue: when two different eigenvalues both have the largest absolute value, for example λ and −λ or, for a real matrix, a complex conjugate pair. Then the sequence of the power method in general does not converge. When a clearly dominant value is missing, one can try a shift μ for which A − μI has one.',
      },
      formula: '|\\lambda_1| > |\\lambda_2| \\ge \\dots \\ge |\\lambda_n|',
      exemplu: {
        ro: 'Matricea [2 3 2 −6; 1 0 0 0; 0 1 0 0; 0 0 1 0] are valorile proprii 3, −1 ± i și 1, cu modulele 3, √2, √2 și 1: 3 este dominantă, cu raportul √2/3 ≈ 0.47. Matricea [α 1 1; 0 1 β; 0 1 1] are valorile proprii α și 1 ± √β; pentru β > 0, una dintre ele este dominantă ori de câte ori |α| ≠ 1 + √β. Pentru α = −3 și β = 4 ele sunt −3, 3 și −1, deci nu există valoare dominantă: pornită din (1, 1, 1), metoda puterii oscilează între două direcții și nu se oprește.',
        en: 'The matrix [2 3 2 −6; 1 0 0 0; 0 1 0 0; 0 0 1 0] has the eigenvalues 3, −1 ± i and 1, with the absolute values 3, √2, √2 and 1: 3 is dominant, with the ratio √2/3 ≈ 0.47. The matrix [α 1 1; 0 1 β; 0 1 1] has the eigenvalues α and 1 ± √β; for β > 0, one of them is dominant whenever |α| ≠ 1 + √β. For α = −3 and β = 4 they are −3, 3 and −1, so there is no dominant value: started from (1, 1, 1), the power method oscillates between two directions and does not stop.',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'V', titlu: 'Metoda puterii' },
          scrie: {
            ro: 'Valoarea proprie dominantă are modulul strict mai mare decât modulele tuturor celorlalte; dacă ea este multiplă, metoda puterii converge la un vector din subspațiul ei.',
            en: 'The dominant eigenvalue has an absolute value strictly larger than those of all the others; if it is multiple, the power method converges to a vector of its subspace.',
          },
          corect: {
            ro: 'O valoare care se repetă are |λ_1| = |λ_2|, deci după această definiție nu poate fi dominantă. Definiția care admite și valoarea repetată cere un modul strict mai mare decât al oricărei valori proprii diferite de ea.',
            en: 'A value that repeats has |λ_1| = |λ_2|, so by this definition it cannot be dominant. The definition that also admits a repeated value asks for an absolute value strictly larger than that of every eigenvalue different from it.',
          },
        },
        {
          loc: { doc: 'slide', curs: 'V', titlu: 'Exemplu MP' },
          scrie: {
            ro: 'Matricea [α 1 1; 0 1 β; 0 1 1] are o valoare proprie dominantă, pentru β ≤ 0, dacă α > √(1 − β), iar pentru β > 0, dacă α ≠ 1 + √β.',
            en: 'The matrix [α 1 1; 0 1 β; 0 1 1] has a dominant eigenvalue, for β ≤ 0, if α > √(1 − β), and for β > 0, if α ≠ 1 + √β.',
          },
          corect: {
            ro: 'Condițiile sunt despre modulul lui α: |α| > √(1 − β), respectiv |α| ≠ 1 + √β. Pentru α = −3 și β = 4 valorile proprii sunt −3, 3 și −1, fără una dominantă; pentru α = −2 și β = −1 sunt −2 și 1 ± i, iar −2 este dominantă.',
            en: 'The conditions are about the absolute value of α: |α| > √(1 − β) and |α| ≠ 1 + √β respectively. For α = −3 and β = 4 the eigenvalues are −3, 3 and −1, with no dominant one; for α = −2 and β = −1 they are −2 and 1 ± i, and −2 is dominant.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'V', titlu: 'Metoda puterii' },
        { doc: 'carte', loc: 'secțiunea 4.3.1' },
        { doc: 'slide', curs: 'V', titlu: 'Exemple numerice MP/MPI', pentru: EXEMPLUL },
        { doc: 'slide', curs: 'V', titlu: 'Exemplu MP', pentru: EXEMPLUL },
      ],
      cere: ['valoare_proprie', 'spectru', 'subspatiu_propriu'],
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
