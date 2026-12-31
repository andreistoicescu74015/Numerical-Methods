// Cursul I: notatiile, tipurile de matrice, numerele in calculator si marimile dupa care se judeca un algoritm. Nu
// are algoritmi.
import type { FisierCapitol } from './_forma'

const capitol: FisierCapitol = {
  curs: 'I',
  titlu: { ro: 'Introducere', en: 'Introduction' },
  introducere: {
    ro: 'Un algoritm numeric este o secvență finită de operații făcute cu numere pe care calculatorul le memorează cu un număr finit de cifre. Capitolul strânge ce folosesc toate celelalte: vectorii și matricele, tipurile de matrice, numerele din calculator și mărimile după care se judecă un algoritm, adică numărul de operații, memoria și erorile. Unele noțiuni numesc lucruri explicate în capitolele următoare, cum sunt valorile proprii sau eliminarea gaussiană; textul fiecărei secțiuni spune pe scurt ce înseamnă. Algoritmii încep în capitolul următor.',
    en: 'A numerical algorithm is a finite sequence of operations done with numbers that the computer stores with a finite number of digits. The chapter gathers what all the others use: vectors and matrices, the types of matrices, the numbers in the computer and the quantities by which an algorithm is judged, namely the number of operations, the memory and the errors. Some notions name things explained in the next chapters, such as eigenvalues or Gaussian elimination; the text of each section says briefly what they mean. The algorithms begin in the next chapter.',
  },
  sectiuni: [
    {
      id: 'vectori-matrice',
      titlu: { ro: 'Vectori, matrice și primul cost', en: 'Vectors, matrices and the first cost' },
      text: {
        ro: 'Algoritmii lucrează cu vectori și cu matrice, iar elementele lor se numesc prin indici: x_i, a_ij. Produsul scalar adună produsele componentelor pereche, iar costul lui se numără în flopi; de aceea flopul este explicat înaintea lui. Transpusa Aᵀ are pe linii coloanele lui A, iar matricea unitate I_n are 1 pe diagonală și 0 în rest.',
        en: 'Algorithms work with vectors and matrices, and the entries are named by indices: x_i, a_ij. The dot product adds the products of paired components, and its cost is counted in flops; this is why the flop is explained before it. The transpose Aᵀ has the columns of A as its rows, and the identity matrix I_n has 1 on the diagonal and 0 elsewhere.',
      },
      notiuni: ['vector', 'matrice', 'baza_standard', 'flop', 'produs_scalar'],
      algoritmi: [],
    },
    {
      id: 'norme',
      titlu: { ro: 'Cât de mare este un vector sau o matrice', en: 'How large a vector or a matrix is' },
      text: {
        ro: 'O normă măsoară mărimea unui vector sau a unei matrice cu un singur număr. Norma 2 a unui vector se calculează din produsul scalar al vectorului cu el însuși, de aceea normele vin după el. Norma unei matrice indusă de una de vectori se definește cu produsul Ax, ale cărui componente sunt produsele scalare dintre liniile lui A și x. Norma spectrală a lui A folosește valorile proprii ale lui AᵀA, adică numerele λ pentru care AᵀAv = λv cu un vector v ≠ 0.',
        en: 'A norm measures the size of a vector or of a matrix with a single number. The 2-norm of a vector is computed from the dot product of the vector with itself, which is why the norms come after it. The matrix norm induced by a vector norm is defined with the product Ax, whose components are the dot products of the rows of A and x. The spectral norm of A uses the eigenvalues of AᵀA, that is, the numbers λ for which AᵀAv = λv with a vector v ≠ 0.',
      },
      notiuni: ['norma', 'norma_matriceala', 'urma'],
      algoritmi: [],
    },
    {
      id: 'zerouri',
      titlu: { ro: 'Matrice cu zerouri în locuri știute', en: 'Matrices with zeros in known places' },
      text: {
        ro: 'Tipurile de aici se definesc prin locul zerourilor: de o parte a diagonalei, de amândouă părțile sau departe de ea. Un algoritm scris pentru o astfel de structură sare peste operațiile cu zerouri, deci costă mai puțin. Eliminarea gaussiană, numită la matricele bandă, face zerouri sub diagonală, coloană cu coloană, iar pivotul ei este elementul la care se împarte. O matrice pătrată se numește nesingulară dacă are inversă și singulară dacă nu are.',
        en: 'The types here are defined by the place of the zeros: on one side of the diagonal, on both sides or far from it. An algorithm written for such a structure skips the operations with zeros, so it costs less. Gaussian elimination, named at the banded matrices, makes zeros below the diagonal, column by column, and its pivot is the entry it divides by. A square matrix is called nonsingular if it has an inverse and singular if it does not.',
      },
      notiuni: ['triunghiulara', 'diagonala', 'banda', 'hessenberg', 'matrice_structurata'],
      algoritmi: [],
    },
    {
      id: 'simetrie-ortogonalitate',
      titlu: { ro: 'Matrice simetrice, pozitiv definite și ortogonale', en: 'Symmetric, positive definite and orthogonal matrices' },
      text: {
        ro: 'Tipurile de aici se recunosc dintr-o relație în care intră toate elementele: A = Aᵀ, xᵀAx > 0 pentru orice x ≠ 0, QᵀQ = I. Pozitiv definirea se cere unei matrice simetrice, de aceea simetria vine prima. Valorile proprii ale lui A sunt numerele λ pentru care Av = λv cu un vector v ≠ 0; la o matrice simetrică ele sunt reale, deci semnul lor spune dacă matricea este pozitiv definită. Coloanele lui A sunt liniar independente când Ax = 0 are doar soluția x = 0.',
        en: 'The types here are recognized from a relation that involves all the entries: A = Aᵀ, xᵀAx > 0 for every x ≠ 0, QᵀQ = I. Positive definiteness is asked of a symmetric matrix, which is why symmetry comes first. The eigenvalues of A are the numbers λ for which Av = λv with a vector v ≠ 0; for a symmetric matrix they are real, so their sign tells whether the matrix is positive definite. The columns of A are linearly independent when Ax = 0 has only the solution x = 0.',
      },
      notiuni: ['simetrica', 'pozitiv_definita', 'semidefinita', 'ortogonala'],
      algoritmi: [],
    },
    {
      id: 'numere-in-calculator',
      titlu: { ro: 'Numerele în calculator', en: 'Numbers in the computer' },
      text: {
        ro: 'Un calculator memorează un număr real cu un număr finit de cifre, deci aproximativ. Secțiunea arată cum se scrie un număr, cum se măsoară eroarea lui și cât de mare este ea după o operație. Pentru vectori și matrice eroarea se măsoară cu o normă, de aceea normele vin înainte. Două urmări încheie secțiunea: ordinea adunărilor poate schimba ultimele cifre, iar un rezultat cu modulul prea mare sau prea mic iese din format.',
        en: 'A computer stores a real number with a finite number of digits, hence approximately. The section shows how a number is written, how its error is measured and how large the error is after one operation. For vectors and matrices the error is measured with a norm, which is why the norms come before. Two consequences close the section: the order of the additions can change the last digits, and a result whose absolute value is too large or too small falls outside the format.',
      },
      notiuni: ['virgula_mobila', 'eroare_relativa', 'rotunjire', 'precizia_masinii', 'neasociativitate', 'depasire'],
      algoritmi: [],
    },
    {
      id: 'cum-se-judeca-un-algoritm',
      titlu: { ro: 'Cum se judecă un algoritm', en: 'How an algorithm is judged' },
      text: {
        ro: 'Un algoritm se judecă după numărul de operații, după memoria pe care o cere și după cât de mult se adună în el rotunjirile. Regulile de eficiență le micșorează pe primele două fără să schimbe rezultatul; la matricele cu structură, de exemplu, ele cer ca zerourile știute să nu se memoreze și să nu intre în calcule. Produsul AB are pe locul (i, j) produsul scalar dintre linia i a lui A și coloana j a lui B; algoritmul Strassen îl calculează pe blocuri, adică pe matrice mai mici tăiate din A și din B. Stabilitatea se vede aici la eliminarea gaussiană, care scade din fiecare linie de sub pivot linia pivotului înmulțită cu un multiplicator.',
        en: 'An algorithm is judged by the number of operations, by the memory it needs and by how much the roundings accumulate in it. The efficiency rules reduce the first two without changing the result; for the matrices with structure, for example, they ask that the known zeros be neither stored nor used in the computations. The product AB has at the place (i, j) the dot product of row i of A and column j of B; the Strassen algorithm computes it on blocks, that is, on smaller matrices cut out of A and B. Stability is shown here on Gaussian elimination, which subtracts from every row below the pivot the pivot row times a multiplier.',
      },
      notiuni: ['complexitate', 'memorie', 'reguli_eficienta', 'exponent_inmultire', 'stabilitate'],
      algoritmi: [],
    },
    {
      id: 'pagini-web',
      titlu: { ro: 'O aplicație: ordonarea paginilor web', en: 'An application: ranking web pages' },
      text: {
        ro: 'Problema PageRank caută un vector π cu Eπ = π, adică un vector propriu al matricei E pentru valoarea proprie 1. Matricea E are elementele cel puțin 0 și suma 1 pe fiecare coloană. Metoda puterii, cu care se calculează π, înmulțește repetat un vector cu matricea; fiecare componentă a produsului este produsul scalar dintre o linie a matricei și vector.',
        en: 'The PageRank problem looks for a vector π with Eπ = π, that is, an eigenvector of the matrix E for the eigenvalue 1. The matrix E has entries of at least 0 and the sum 1 on every column. The power method, with which π is computed, multiplies a vector repeatedly by the matrix; each component of the product is the dot product of a row of the matrix and the vector.',
      },
      notiuni: ['stocastica'],
      algoritmi: [],
    },
  ],
}

export default capitol
