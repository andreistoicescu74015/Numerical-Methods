import { EXEMPLUL } from './_sursa'
import type { GrupNotiuni } from './_tipuri'

const grup: GrupNotiuni = {
  id: 'schur',
  ordine: 72,
  titlu: { ro: 'Forma Schur și deflația', en: 'The Schur form and deflation' },
  notiuni: [
    {
      id: 'calcul_iterativ_proprii',
      grup: 'schur',
      titlu: { ro: 'De ce valorile proprii se calculează iterativ', en: 'Why eigenvalues are computed iteratively' },
      text: {
        ro: 'Valorile proprii sunt rădăcinile polinomului caracteristic, iar orice polinom cu coeficientul dominant 1 este polinomul caracteristic al matricei lui companion, C. Calculul valorilor proprii este deci la fel de greu ca găsirea rădăcinilor unui polinom. Teorema lui Abel spune că rădăcinile ecuațiilor algebrice generale de grad mai mare decât patru nu se pot obține printr-o secvență finită de operații aritmetice și extrageri de radical. De aceea, pentru n > 4, niciun algoritm făcut din astfel de operații nu calculează exact, într-un număr finit de pași, valorile proprii ale oricărei matrice; se poate doar pentru matrice speciale, cum sunt cele triunghiulare. În general este nevoie de un proces iterativ, oprit când aproximarea este acceptabilă. Aceeași teoremă explică cele două faze ale algoritmului QR: într-un număr finit de operații, transformările de asemănare pot aduce orice matrice la forma superior Hessenberg, dar în general nu și la forma triunghiulară, de care se apropie prin iterații.',
        en: 'The eigenvalues are the roots of the characteristic polynomial, and every polynomial with leading coefficient 1 is the characteristic polynomial of its companion matrix, C. Computing eigenvalues is therefore as hard as finding the roots of a polynomial. The theorem of Abel says that the roots of general algebraic equations of degree higher than four cannot be obtained by a finite sequence of arithmetic operations and root extractions. Hence, for n > 4, no algorithm made of such operations computes exactly, in a finite number of steps, the eigenvalues of every matrix; this is possible only for special matrices, such as the triangular ones. In general an iterative process is needed, stopped when the approximation is acceptable. The same theorem explains the two phases of the QR algorithm: in a finite number of operations, similarity transformations can bring every matrix to the upper Hessenberg form, but in general not to the triangular form, which is approached by iterations.',
      },
      formula: '\\lambda^n + p_2\\, \\lambda^{n-1} + \\dots + p_{n+1} = 0 \\iff \\lambda \\in \\lambda(C)',
      exemplu: {
        ro: 'Matricea companion [2 3 2 −6; 1 0 0 0; 0 1 0 0; 0 0 1 0] are polinomul caracteristic λ⁴ − 2λ³ − 3λ² − 2λ + 6 = (λ − 3)(λ − 1)(λ² + 2λ + 2), cu rădăcinile 3, 1 și −1 ± i. Legătura se folosește și în sens invers: o metodă bună de a găsi rădăcinile unui polinom este să i se formeze matricea companion și să i se calculeze valorile proprii cu algoritmul QR.',
        en: 'The companion matrix [2 3 2 −6; 1 0 0 0; 0 1 0 0; 0 0 1 0] has the characteristic polynomial λ⁴ − 2λ³ − 3λ² − 2λ + 6 = (λ − 3)(λ − 1)(λ² + 2λ + 2), with the roots 3, 1 and −1 ± i. The link is also used the other way round: a good method to find the roots of a polynomial is to form its companion matrix and compute its eigenvalues with the QR algorithm.',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'V', titlu: 'Reducerea la forma superior Hessenberg' },
          scrie: {
            ro: 'Ecuațiile algebrice generale de grad mai mare decât patru nu se pot rezolva printr-o secvență finită de operații aritmetice.',
            en: 'General algebraic equations of degree higher than four cannot be solved by a finite sequence of arithmetic operations.',
          },
          corect: {
            ro: 'Nu se pot rezolva nici dacă se admit, pe lângă operațiile aritmetice, extrageri de radical. Fără radicali nu se rezolvă nici x² = 2, deci pragul de la gradul patru are sens doar cu ei.',
            en: 'They cannot be solved even when root extractions are allowed besides the arithmetic operations. Without roots not even x² = 2 can be solved, so the limit at degree four makes sense only with them.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'V', titlu: 'Forma Schur complexa' },
        { doc: 'slide', curs: 'V', titlu: 'Reducerea la forma superior Hessenberg' },
        { doc: 'seminar', nr: 4, loc: 'secțiunea 4.1' },
        { doc: 'carte', loc: 'secțiunea 4.4.1' },
        { doc: 'carte', loc: 'Problema 4.18', pentru: { ro: 'Matricea companion', en: 'The companion matrix' } },
        { doc: 'carte', loc: 'Problema 4.71', pentru: { ro: 'Matricea companion', en: 'The companion matrix' } },
        { doc: 'slide', curs: 'V', titlu: 'Exemple numerice MP/MPI', pentru: EXEMPLUL },
      ],
      cere: ['polinom_caracteristic', 'metode_iterative', 'asemanare', 'hessenberg'],
    },
    {
      id: 'vector_din_valoare',
      grup: 'schur',
      titlu: { ro: 'Vectorul propriu al unei valori proprii cunoscute', en: 'The eigenvector of a known eigenvalue' },
      text: {
        ro: 'Dintr-o pereche (valoare proprie, vector propriu), fiecare element se poate calcula când celălalt este cunoscut. Dacă se cunoaște vectorul x, valoarea proprie este câtul Rayleigh. Dacă se cunoaște λ, vectorii proprii sunt soluțiile nenule ale sistemului omogen (λI − A)x = 0, a cărui matrice este singulară. Eliminarea gaussiană cu pivotare parțială o aduce la o matrice superior triunghiulară U cu cel puțin un element diagonal nul; un pas cu pivotul nul se sare, pentru că sub pivot sunt deja zerouri. Dacă primul element diagonal nul este u_kk, se aleg x_k = 1 și x_i = 0 pentru i > k, iar primele k − 1 componente rezultă din sistemul superior triunghiular U(1 : k − 1, 1 : k − 1) x(1 : k − 1) = −U(1 : k − 1, k). Al doilea calcul este mai scump și mai delicat: în virgulă mobilă pivotul iese de obicei de mărimea erorilor de rotunjire, nu exact 0, deci în locul testului u_kk = 0 se compară |u_kk| cu o toleranță, un prag mic ales după mărimea elementelor lui A. Când nu se cunoaște nici λ, nici x, amândouă se obțin iterativ.',
        en: 'Of a pair (eigenvalue, eigenvector), each element can be computed when the other is known. If the vector x is known, the eigenvalue is the Rayleigh quotient. If λ is known, the eigenvectors are the nonzero solutions of the homogeneous system (λI − A)x = 0, whose matrix is singular. Gaussian elimination with partial pivoting brings it to an upper triangular matrix U with at least one zero diagonal entry; a step with a zero pivot is skipped, because below the pivot there are already zeros. If the first zero diagonal entry is u_kk, one chooses x_k = 1 and x_i = 0 for i > k, and the first k − 1 components follow from the upper triangular system U(1 : k − 1, 1 : k − 1) x(1 : k − 1) = −U(1 : k − 1, k). The second computation is more expensive and more delicate: in floating point the pivot usually comes out of the size of the rounding errors, not exactly 0, so instead of the test u_kk = 0 one compares |u_kk| with a tolerance, a small threshold chosen according to the size of the entries of A. When neither λ nor x is known, both are obtained iteratively.',
      },
      formula: '(\\lambda I_n - A)\\, x = 0, \\qquad \\begin{bmatrix} U_{11} & U_{12} & U_{13} \\\\ 0 & 0 & U_{23} \\\\ 0 & 0 & U_{33} \\end{bmatrix} \\begin{bmatrix} \\tilde{x} \\\\ 1 \\\\ 0 \\end{bmatrix} = 0 \\;\\Longrightarrow\\; U_{11}\\, \\tilde{x} = -U_{12}',
      exemplu: {
        ro: 'Pentru A = [2 1; 1 2] și λ = 3: λI − A = [1 −1; −1 1], iar eliminarea dă U = [1 −1; 0 0]. Primul element diagonal nul este u_22, deci x_2 = 1, iar din u_11 x_1 = −u_12 rezultă x_1 = 1: x = (1, 1). Pentru A = [1 1 0; 1 1 1; 0 1 1] și λ = 1 + √2, calculul în virgulă mobilă dă ultimul pivot de ordinul 10⁻¹⁶, nu 0.',
        en: 'For A = [2 1; 1 2] and λ = 3: λI − A = [1 −1; −1 1], and the elimination gives U = [1 −1; 0 0]. The first zero diagonal entry is u_22, so x_2 = 1, and u_11 x_1 = −u_12 gives x_1 = 1: x = (1, 1). For A = [1 1 0; 1 1 1; 0 1 1] and λ = 1 + √2, the computation in floating point gives the last pivot of the order of 10⁻¹⁶, not 0.',
      },
      greseli: [
        {
          loc: { doc: 'seminar', nr: 4, loc: 'secțiunea 4.1' },
          scrie: {
            ro: 'Pentru calculul unui element al perechii (λ, x) din celălalt trimite la problema rezolvată 4.1.',
            en: 'For computing one element of the pair (λ, x) from the other it points to solved problem 4.1.',
          },
          corect: {
            ro: 'Calculul este în problema rezolvată 4.5; problema 4.1 este despre determinantul și urma matricelor asemenea.',
            en: 'The computation is in solved problem 4.5; problem 4.1 is about the determinant and the trace of similar matrices.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'V', titlu: 'Forma Schur' },
        { doc: 'seminar', nr: 4, loc: 'secțiunea 4.1' },
        { doc: 'seminar', nr: 4, loc: 'Problema 4.5', pentru: { ro: 'Calculul vectorului propriu', en: 'Computing the eigenvector' } },
      ],
      cere: ['subspatiu_propriu', 'cat_rayleigh', 'pivot', 'substitutie', 'rotunjire'],
    },
    {
      id: 'deflatie',
      grup: 'schur',
      titlu: { ro: 'Deflația', en: 'Deflation' },
      text: {
        ro: 'Deflația reduce dimensiunea problemei cu ajutorul unui vector propriu cunoscut. Lema de deflație ortogonală: dacă x este un vector propriu real, de normă 1, al matricei reale A, pentru valoarea proprie λ, și Q este o matrice ortogonală cu x pe prima coloană, atunci QᵀAQ are prima coloană egală cu λe_1, adică QᵀAQ = [λ S_12; 0 S_22]. Motivul: prima coloană este QᵀAx = λQᵀx = λe_1. Valoarea λ este astfel izolată, iar celelalte valori proprii ale lui A sunt cele ale blocului S_22, de ordin n − 1. Matricea Q se poate lua un reflector care duce e_1 în x sau în −x; în al doilea caz prima ei coloană este −x, tot un vector propriu de normă 1. Pentru o pereche de valori proprii complex conjugate, deflația se face cu o bază ortonormală a planului invariant corespunzător și izolează un bloc 2 × 2. Lema cere un vector propriu; de aceea deflația se completează cu o metodă care îl calculează: metoda puterii sau metoda puterii inverse.',
        en: 'Deflation reduces the size of the problem with the help of a known eigenvector. The orthogonal deflation lemma: if x is a real eigenvector, of norm 1, of the real matrix A, for the eigenvalue λ, and Q is an orthogonal matrix with x as its first column, then QᵀAQ has its first column equal to λe_1, that is QᵀAQ = [λ S_12; 0 S_22]. The reason: the first column is QᵀAx = λQᵀx = λe_1. The value λ is thus isolated, and the other eigenvalues of A are those of the block S_22, of order n − 1. The matrix Q can be taken as a reflector that takes e_1 to x or to −x; in the second case its first column is −x, again an eigenvector of norm 1. For a pair of complex conjugate eigenvalues, the deflation is done with an orthonormal basis of the corresponding invariant plane and isolates a 2 × 2 block. The lemma needs an eigenvector; this is why deflation is completed with a method that computes one: the power method or the inverse power method.',
      },
      formula: 'Q = \\begin{bmatrix} x & Y \\end{bmatrix}, \\quad Q^T Q = I_n, \\quad Ax = \\lambda x \\;\\Longrightarrow\\; Q^T A Q = \\begin{bmatrix} \\lambda & S_{12} \\\\ 0 & S_{22} \\end{bmatrix}, \\qquad \\lambda(A) = \\{\\lambda\\} \\cup \\lambda(S_{22})',
      exemplu: {
        ro: 'A = [1 1 0; 1 1 1; 0 1 1] are valoarea proprie 1, cu vectorul propriu x = (1, 0, −1)/√2. Cu Q_1 = [1/√2 1/√2 0; 0 0 1; −1/√2 1/√2 0], care are x pe prima coloană, Q_1ᵀAQ_1 = [1 0 0; 0 1 √2; 0 √2 1]. Celelalte două valori proprii ale lui A sunt cele ale blocului [1 √2; √2 1], adică 1 + √2 și 1 − √2.',
        en: 'A = [1 1 0; 1 1 1; 0 1 1] has the eigenvalue 1, with the eigenvector x = (1, 0, −1)/√2. With Q_1 = [1/√2 1/√2 0; 0 0 1; −1/√2 1/√2 0], which has x as its first column, Q_1ᵀAQ_1 = [1 0 0; 0 1 √2; 0 √2 1]. The other two eigenvalues of A are those of the block [1 √2; √2 1], that is 1 + √2 and 1 − √2.',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'V', titlu: 'Forma Schur complexa' },
          scrie: {
            ro: 'Primele coloane ale matricei unitare Q sunt o bază ortogonală a subspațiului invariant, iar la forma Schur reală tot o bază ortogonală dă matricea ortogonală Q. La fel scrie cartea cursului.',
            en: 'The first columns of the unitary matrix Q are an orthogonal basis of the invariant subspace, and for the real Schur form the orthogonal matrix Q is again given by an orthogonal basis. The course book writes the same.',
          },
          corect: {
            ro: 'Baza trebuie să fie ortonormală: vectorii au și norma 1. Baza ortogonală (2, 0, 0), (0, 3, 0) nu dă coloane ale unei matrice unitare.',
            en: 'The basis must be orthonormal: the vectors also have norm 1. The orthogonal basis (2, 0, 0), (0, 3, 0) does not give columns of a unitary matrix.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'V', titlu: 'Forma Schur complexa' },
        { doc: 'slide', curs: 'V', titlu: 'Forma Schur reala' },
        { doc: 'slide', curs: 'V', titlu: 'Metoda puterii si metoda puterii inverse' },
        { doc: 'seminar', nr: 4, loc: 'Problema 4.4' },
        { doc: 'seminar', nr: 4, loc: 'Problema 4.6' },
        { doc: 'carte', loc: 'Lemele 4.2 și 4.3' },
        { doc: 'slide', curs: 'V', titlu: 'Exemplu - forma Schur reala', pentru: EXEMPLUL },
      ],
      cere: ['asemanare', 'ortogonala', 'reflector', 'bloc', 'subspatiu_invariant', 'ortonormali'],
    },
    {
      id: 'forma_schur',
      grup: 'schur',
      titlu: { ro: 'Forma Schur', en: 'The Schur form' },
      text: {
        ro: 'Pentru orice matrice pătrată A, chiar și defectivă, există o matrice unitară Q astfel încât QᴴAQ = S este superior triunghiulară; S se numește o formă Schur a lui A. Valorile proprii ale lui A sunt elementele diagonale ale lui S și pot fi așezate în orice ordine. Coloanele lui Q se numesc vectori Schur: primul este un vector propriu, iar primii k generează un subspațiu invariant. Forma Schur se obține prin cel mult n − 1 deflații, fiecare cu un vector propriu al blocului rămas. Dacă A este reală și toate valorile ei proprii sunt reale, Q și S se pot alege reale. Transformările sunt unitare (ortogonale, când Q este reală), iar forma Schur nu este unică. Algoritmul QR o calculează iterativ, la o matrice reală în varianta ei reală, fără să cunoască dinainte vectorii proprii.',
        en: 'For every square matrix A, even a defective one, there is a unitary matrix Q such that QᴴAQ = S is upper triangular; S is called a Schur form of A. The eigenvalues of A are the diagonal entries of S and can be placed in any order. The columns of Q are called Schur vectors: the first is an eigenvector, and the first k span an invariant subspace. The Schur form is obtained by at most n − 1 deflations, each with an eigenvector of the remaining block. If A is real and all its eigenvalues are real, Q and S can be chosen real. The transformations are unitary (orthogonal, when Q is real), and the Schur form is not unique. The QR algorithm computes it iteratively, for a real matrix in its real variant, without knowing the eigenvectors in advance.',
      },
      formula: 'Q^H A Q = S = \\begin{bmatrix} \\lambda_1 & \\times & \\cdots & \\times \\\\ & \\lambda_2 & \\cdots & \\times \\\\ & & \\ddots & \\vdots \\\\ & & & \\lambda_n \\end{bmatrix}, \\qquad Q^H Q = I_n',
      exemplu: {
        ro: 'Pentru A = [1 1 0; 1 1 1; 0 1 1], deflația cu vectorul propriu (1, 0, −1)/√2 al valorii 1 dă A_1 = [1 0 0; 0 1 √2; 0 √2 1]. Blocul [1 √2; √2 1] are vectorul propriu (1, −1)/√2 pentru valoarea 1 − √2; cu Q_2 = [1 0 0; 0 1/√2 1/√2; 0 −1/√2 1/√2], Q_2ᵀA_1Q_2 = diag(1, 1 − √2, 1 + √2). Forma Schur este aici diagonală, pentru că este triunghiulară și, ca A, simetrică. Dacă al doilea pas se face cu vectorul (1, 1)/√2, al valorii 1 + √2, rezultă diag(1, 1 + √2, 1 − √2), altă formă Schur a aceleiași matrice.',
        en: 'For A = [1 1 0; 1 1 1; 0 1 1], the deflation with the eigenvector (1, 0, −1)/√2 of the value 1 gives A_1 = [1 0 0; 0 1 √2; 0 √2 1]. The block [1 √2; √2 1] has the eigenvector (1, −1)/√2 for the value 1 − √2; with Q_2 = [1 0 0; 0 1/√2 1/√2; 0 −1/√2 1/√2], Q_2ᵀA_1Q_2 = diag(1, 1 − √2, 1 + √2). The Schur form is diagonal here, because it is triangular and, like A, symmetric. If the second step is done with the vector (1, 1)/√2, of the value 1 + √2, the result is diag(1, 1 + √2, 1 − √2), another Schur form of the same matrix.',
      },
      demonstratie: [
        {
          text: {
            ro: 'De demonstrat: pentru orice matrice pătrată A de ordin n există o matrice unitară Q pentru care S = QᴴAQ este superior triunghiulară. Pe diagonala lui S sunt valorile proprii ale lui A, în orice ordine, iar dacă A și valorile ei proprii sunt reale, Q și S se pot alege reale.',
            en: 'To prove: for every square matrix A of order n there is a unitary matrix Q for which S = QᴴAQ is upper triangular. The diagonal of S holds the eigenvalues of A, in any order, and if A and its eigenvalues are real, Q and S can be chosen real.',
          },
        },
        {
          text: {
            ro: 'Prin inducție după ordinul n. Pentru n = 1, Q = [1] și S = A.',
            en: 'By induction on the order n. For n = 1, Q = [1] and S = A.',
          },
        },
        {
          text: {
            ro: 'Fie n > 1. Polinomul caracteristic al lui A are cel puțin o rădăcină, reală sau complexă, deci A are o valoare proprie λ_1 și un vector propriu x de normă 1. Se ia o matrice unitară Q_1 cu x pe prima coloană.',
            en: 'Let n > 1. The characteristic polynomial of A has at least one root, real or complex, so A has an eigenvalue λ_1 and an eigenvector x of norm 1. One takes a unitary matrix Q_1 with x as its first column.',
          },
          formula: 'A x = \\lambda_1 x, \\qquad Q_1 = \\begin{bmatrix} x & Y \\end{bmatrix}, \\qquad Q_1^H Q_1 = I_n',
        },
        {
          text: {
            ro: 'Prima coloană a lui Q_1ᴴAQ_1 este Q_1ᴴAx = λ_1Q_1ᴴx = λ_1e_1. Este pasul deflației, cu ᴴ în loc de ᵀ, pentru că x poate fi complex.',
            en: 'The first column of Q_1ᴴAQ_1 is Q_1ᴴAx = λ_1Q_1ᴴx = λ_1e_1. This is the step of deflation, with ᴴ instead of ᵀ, because x can be complex.',
          },
          formula: 'Q_1^H A\\, Q_1 = \\begin{bmatrix} \\lambda_1 & w^H \\\\ 0 & A_2 \\end{bmatrix}',
        },
        {
          text: {
            ro: 'Blocul A_2 are ordinul n − 1, deci, după ipoteza inducției, există o matrice unitară Q_2 pentru care S_2 = Q_2ᴴA_2Q_2 este superior triunghiulară. Matricea Q = Q_1 diag(1, Q_2) este unitară, ca produs de matrice unitare, iar QᴴAQ este superior triunghiulară.',
            en: 'The block A_2 has order n − 1, so, by the induction hypothesis, there is a unitary matrix Q_2 for which S_2 = Q_2ᴴA_2Q_2 is upper triangular. The matrix Q = Q_1 diag(1, Q_2) is unitary, being a product of unitary matrices, and QᴴAQ is upper triangular.',
          },
          formula: 'Q^H A\\, Q = \\begin{bmatrix} \\lambda_1 & w^H Q_2 \\\\ 0 & S_2 \\end{bmatrix} = S',
        },
        {
          text: {
            ro: 'A și S sunt asemenea, deci au aceleași valori proprii, iar ale lui S sunt pe diagonală. La fiecare pas se poate începe cu oricare dintre valorile proprii ale blocului rămas, deci ordinea lor pe diagonală este la alegere.',
            en: 'A and S are similar, so they have the same eigenvalues, and those of S are on its diagonal. At every step one can start with any eigenvalue of the remaining block, so their order on the diagonal can be chosen.',
          },
        },
        {
          text: {
            ro: 'Dacă A este reală și toate valorile ei proprii sunt reale, vectorul propriu se poate lua real la fiecare pas. Matricele Q_1 și Q_2 sunt atunci ortogonale, iar Q și S sunt reale.',
            en: 'If A is real and all its eigenvalues are real, the eigenvector can be taken real at every step. The matrices Q_1 and Q_2 are then orthogonal, and Q and S are real.',
          },
        },
      ],
      greseli: [
        {
          loc: { doc: 'slide', curs: 'V', titlu: 'Forma Schur complexa' },
          scrie: {
            ro: 'Primul pas al demonstrației dă S_1 = QᴴAQ = [λ_1 S_11⁽¹⁾; 0 S_22⁽²⁾].',
            en: 'The first step of the proof gives S_1 = QᴴAQ = [λ_1 S_11⁽¹⁾; 0 S_22⁽²⁾].',
          },
          corect: {
            ro: 'S_1 = Q_1ᴴAQ_1 = [λ_1 S_12⁽¹⁾; 0 S_22⁽¹⁾]: blocul de lângă λ_1 are tipul 1 × (n − 1), iar toate mărimile pasului 1 poartă indicele (1).',
            en: 'S_1 = Q_1ᴴAQ_1 = [λ_1 S_12⁽¹⁾; 0 S_22⁽¹⁾]: the block next to λ_1 is of type 1 × (n − 1), and all the quantities of step 1 carry the index (1).',
          },
        },
        {
          loc: { doc: 'slide', curs: 'V', titlu: 'Forma Schur complexa' },
          scrie: {
            ro: 'Triangularizarea produce matricea S după n pași.',
            en: 'The triangularization produces the matrix S after n steps.',
          },
          corect: {
            ro: 'După n − 1 pași: Q = Q_1Q_2 ... Q_(n−1).',
            en: 'After n − 1 steps: Q = Q_1Q_2 ... Q_(n−1).',
          },
        },
        {
          loc: { doc: 'slide', curs: 'V', titlu: 'Exemplu - forma Schur reala' },
          scrie: {
            ro: 'Spectrul blocului [1 √2; √2 1] este {1 + √2, √2 − 1}.',
            en: 'The spectrum of the block [1 √2; √2 1] is {1 + √2, √2 − 1}.',
          },
          corect: {
            ro: 'Este {1 + √2, 1 − √2}: suma valorilor proprii este urma blocului, 2.',
            en: 'It is {1 + √2, 1 − √2}: the sum of the eigenvalues is the trace of the block, 2.',
          },
        },
        {
          loc: { doc: 'slide', curs: 'V', titlu: 'Exemplu - forma Schur reala' },
          scrie: {
            ro: 'Pentru λ̃_1 = 1 + √2, vectorul propriu normat este x̃_1 = (1/√2, −1/√2), iar baza ortonormată îl include pe x̃_2.',
            en: 'For λ̃_1 = 1 + √2, the normalized eigenvector is x̃_1 = (1/√2, −1/√2), and the orthonormal basis includes x̃_2.',
          },
          corect: {
            ro: '(1, −1)/√2 este vectorul propriu al valorii 1 − √2; al valorii 1 + √2 este (1, 1)/√2. Baza îl include pe x̃_1.',
            en: '(1, −1)/√2 is the eigenvector of the value 1 − √2; that of the value 1 + √2 is (1, 1)/√2. The basis includes x̃_1.',
          },
        },
        {
          loc: { doc: 'slide', curs: 'V', titlu: 'Exemplu - forma Schur reala' },
          scrie: {
            ro: 'S = Q_2ᵀA_1Q_2 = diag(1, 1 + √2, 1 − √2).',
            en: 'S = Q_2ᵀA_1Q_2 = diag(1, 1 + √2, 1 − √2).',
          },
          corect: {
            ro: 'Cu Q_2 folosită acolo, S = diag(1, 1 − √2, 1 + √2). Ordinea tipărită se obține dacă prima coloană a lui Q̃_2 este (1, 1)/√2.',
            en: 'With the Q_2 used there, S = diag(1, 1 − √2, 1 + √2). The printed order is obtained when the first column of Q̃_2 is (1, 1)/√2.',
          },
        },
        {
          loc: { doc: 'slide', curs: 'V', titlu: 'Exemplu - forma Schur reala' },
          scrie: {
            ro: 'S obținută este o matrice inferior triunghiulară particulară (diagonală).',
            en: 'The S obtained is a particular lower triangular matrix (a diagonal one).',
          },
          corect: {
            ro: 'Forma Schur este superior triunghiulară; aici este diagonală pentru că A este simetrică.',
            en: 'The Schur form is upper triangular; here it is diagonal because A is symmetric.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'V', titlu: 'Forma Schur' },
        { doc: 'slide', curs: 'V', titlu: 'Forma Schur complexa' },
        { doc: 'seminar', nr: 4, loc: 'Problema 4.6' },
        { doc: 'carte', loc: 'Teorema 4.12' },
        { doc: 'carte', loc: 'secțiunea 4.3.2' },
        { doc: 'slide', curs: 'V', titlu: 'Exemplu - forma Schur reala', pentru: EXEMPLUL },
      ],
      cere: ['deflatie', 'triunghiulara', 'spectru', 'subspatiu_invariant', 'transpusa_conjugata', 'defectiva'],
    },
    {
      id: 'forma_schur_reala',
      grup: 'schur',
      titlu: { ro: 'Forma Schur reală', en: 'The real Schur form' },
      text: {
        ro: 'O matrice reală poate avea valori proprii complexe, iar atunci forma ei Schur triunghiulară este complexă. Ca să se lucreze numai cu numere reale, perechile de valori proprii complex conjugate se păstrează în blocuri 2 × 2. Teorema: pentru orice matrice reală A există o matrice ortogonală Q astfel încât QᵀAQ = S este cvasi-superior triunghiulară, adică superior triunghiulară pe blocuri, cu blocuri diagonale de ordin 1 sau 2, fiecare bloc de ordin 2 având valori proprii complex conjugate. S se numește o formă Schur reală a lui A, iar coloanele lui Q vectori Schur. Valorile proprii reale sunt blocurile de ordin 1, iar cele complexe se obțin din ecuația de gradul al doilea det(λI − S_ii) = 0 a fiecărui bloc S_ii de ordin 2; elementele diagonale ale unui astfel de bloc nu sunt valorile lui proprii. Pentru o matrice simetrică toate blocurile au ordinul 1 și forma Schur reală este diagonală.',
        en: 'A real matrix can have complex eigenvalues, and then its triangular Schur form is complex. To work with real numbers only, the pairs of complex conjugate eigenvalues are kept in 2 × 2 blocks. The theorem: for every real matrix A there is an orthogonal matrix Q such that QᵀAQ = S is quasi-upper triangular, that is block upper triangular, with diagonal blocks of order 1 or 2, every block of order 2 having complex conjugate eigenvalues. S is called a real Schur form of A, and the columns of Q Schur vectors. The real eigenvalues are the blocks of order 1, and the complex ones come from the second-degree equation det(λI − S_ii) = 0 of every block S_ii of order 2; the diagonal entries of such a block are not its eigenvalues. For a symmetric matrix all the blocks have order 1 and the real Schur form is diagonal.',
      },
      formula: 'Q^T A Q = S = \\begin{bmatrix} S_{11} & S_{12} & \\cdots & S_{1p} \\\\ 0 & S_{22} & \\cdots & S_{2p} \\\\ \\vdots & & \\ddots & \\vdots \\\\ 0 & 0 & \\cdots & S_{pp} \\end{bmatrix}, \\qquad \\lambda(A) = \\bigcup_{i=1}^{p} \\lambda(S_{ii})',
      exemplu: {
        ro: 'S = [2 1 3; 0 1 1; 0 −1 1] este o formă Schur reală: blocul [2] dă valoarea proprie 2, iar blocul [1 1; −1 1], cu ecuația (λ − 1)² + 1 = 0, dă perechea 1 + i și 1 − i. Numărul 1, care apare de două ori pe diagonală, nu este valoare proprie. Matricea [1 1; −1 1] are valori proprii complexe, deci este propria ei formă Schur reală.',
        en: 'S = [2 1 3; 0 1 1; 0 −1 1] is a real Schur form: the block [2] gives the eigenvalue 2, and the block [1 1; −1 1], with the equation (λ − 1)² + 1 = 0, gives the pair 1 + i and 1 − i. The number 1, which appears twice on the diagonal, is not an eigenvalue. The matrix [1 1; −1 1] has complex eigenvalues, so it is its own real Schur form.',
      },
      sursa: [
        { doc: 'slide', curs: 'V', titlu: 'Forma Schur reala' },
        { doc: 'seminar', nr: 4, loc: 'secțiunea 4.1' },
        { doc: 'seminar', nr: 4, loc: 'Problema 4.6' },
        { doc: 'seminar', nr: 4, loc: 'Problema 4.7' },
        { doc: 'laborator', nr: 5, loc: 'Definiția 5.5' },
        { doc: 'laborator', nr: 5, loc: 'Teorema 5.7' },
        { doc: 'carte', loc: 'Teorema 4.13' },
      ],
      cere: ['forma_schur', 'subspatiu_invariant', 'bloc', 'teorema_spectrala'],
    },
  ],
}

export default grup
