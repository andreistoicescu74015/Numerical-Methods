// Cursul I: notatiile, tipurile de matrice, numerele in calculator si marimile dupa care se judeca un algoritm. Nu
// are algoritmi.
import type { FisierCapitol } from './_forma'

const capitol: FisierCapitol = {
  curs: 'I',
  titlu: { ro: 'Introducere', en: 'Introduction' },
  introducere: {
    ro: 'Un algoritm numeric este o secvență finită de operații făcute cu numere pe care calculatorul le memorează cu un număr finit de cifre. Capitolul strânge ce folosesc toate celelalte: vectorii și matricele, tipurile de matrice, numerele din calculator și mărimile după care se judecă un algoritm, adică numărul de operații, memoria și erorile. Unele noțiuni numesc lucruri explicate în capitolele următoare, cum sunt valorile proprii sau eliminarea gaussiană; textul secțiunii spune pe scurt ce înseamnă cele fără de care noțiunea nu se înțelege, iar celelalte sunt doar numite. Algoritmii încep în capitolul următor.',
    en: 'A numerical algorithm is a finite sequence of operations done with numbers that the computer stores with a finite number of digits. The chapter gathers what all the others use: vectors and matrices, the types of matrices, the numbers in the computer and the quantities by which an algorithm is judged, namely the number of operations, the memory and the errors. Some notions name things explained in the next chapters, such as eigenvalues or Gaussian elimination; the text of the section explains briefly the ones without which the notion cannot be understood, and the others are only named. The algorithms begin in the next chapter.',
  },
  sectiuni: [
    {
      id: 'vectori-matrice',
      titlu: { ro: 'Vectori, matrice și primul cost', en: 'Vectors, matrices and the first cost' },
      text: {
        ro: 'Algoritmii lucrează cu vectori și cu matrice, iar elementele lor se numesc prin indici: x_i, a_ij. Produsul scalar, scris xᵀy, adună produsele componentelor pereche, iar costul lui se numără în flopi, de aceea transpusa și flopul sunt explicate înaintea lui; substituția, eliminarea și factorizarea Cholesky, numite la flopi, sunt algoritmi din capitolele următoare. Produsul Ax are drept componente produsele scalare dintre liniile lui A și x, iar produsul AB are pe locul (i, j) produsul scalar dintre linia i a lui A și coloana j a lui B. Matricea unitate I_n, numită la baza standard, are 1 pe diagonală, adică pe locurile (i, i), și 0 în rest.',
        en: 'Algorithms work with vectors and matrices, and the entries are named by indices: x_i, a_ij. The dot product, written xᵀy, adds the products of paired components, and its cost is counted in flops, which is why the transpose and the flop are explained before it; substitution, elimination and the Cholesky factorization, named in the notion on flops, are algorithms of the next chapters. The components of the product Ax are the dot products of the rows of A and x, and the product AB has at the place (i, j) the dot product of row i of A and column j of B. The identity matrix I_n, named in the notion on the standard basis, has 1 on the diagonal, that is, at the places (i, i), and 0 elsewhere.',
      },
      notiuni: ['vector', 'matrice', 'transpusa', 'flop', 'produs_scalar', 'baza_standard'],
      algoritmi: [],
    },
    {
      id: 'norme',
      titlu: { ro: 'Cât de mare este un vector sau o matrice', en: 'How large a vector or a matrix is' },
      text: {
        ro: 'O normă măsoară mărimea unui vector sau a unei matrice cu un singur număr. Norma 2 a unui vector se calculează din produsul scalar al vectorului cu el însuși, de aceea normele vin după el. Norma de matrice indusă de o normă de vectori este cel mai mare factor cu care înmulțirea cu matricea poate lungi un vector. Norma spectrală a lui A este radicalul celei mai mari valori proprii a lui AᵀA, adică a celui mai mare număr λ pentru care AᵀAv = λv cu un vector v ≠ 0; norma Frobenius se scrie cu urma, suma elementelor de pe diagonală: ‖A‖_F² = tr(AᵀA).',
        en: 'A norm measures the size of a vector or of a matrix with a single number. The 2-norm of a vector is computed from the dot product of the vector with itself, which is why the norms come after it. The matrix norm induced by a vector norm is the largest factor by which multiplication by the matrix can lengthen a vector. The spectral norm of A is the square root of the largest eigenvalue of AᵀA, that is, of the largest number λ for which AᵀAv = λv with a vector v ≠ 0; the Frobenius norm is written with the trace, the sum of the diagonal entries: ‖A‖_F² = tr(AᵀA).',
      },
      notiuni: ['norma', 'norma_p', 'norma_matriceala', 'urma'],
      algoritmi: [],
    },
    {
      id: 'zerouri',
      titlu: { ro: 'Matrice cu zerouri în locuri știute', en: 'Matrices with zeros in known places' },
      text: {
        ro: 'Tipurile din primele cinci noțiuni se definesc prin locul zerourilor: de o parte a diagonalei, de amândouă părțile sau departe de ea; la matricea rară, din ultima noțiune, contează doar cât de multe sunt. Un algoritm scris pentru o matrice cu zerouri în locuri știute sare peste operațiile cu ele, deci costă mai puțin. Eliminarea gaussiană, numită la matricele bandă, face zerouri sub diagonală, coloană cu coloană: linia pivotului, elementul la care se împarte, se scade, înmulțită cu un multiplicator, din fiecare linie de sub ea; pivotarea parțială aduce întâi pe locul pivotului, schimbând două linii, elementul cu modulul cel mai mare din coloana lui, de la diagonală în jos. O matrice pătrată A se numește nesingulară dacă are inversă, adică o matrice A⁻¹ cu A A⁻¹ = A⁻¹ A = I, și singulară dacă nu are; determinantul ei este un număr egal cu 0 exact când este singulară.',
        en: 'The types of the first five notions are defined by the place of the zeros: on one side of the diagonal, on both sides or far from it; for the sparse matrix, in the last notion, only how many they are matters. An algorithm written for a matrix with zeros in known places skips the operations with them, so it costs less. Gaussian elimination, named in the notion on banded matrices, makes zeros below the diagonal, column by column: the row of the pivot, the entry it divides by, is subtracted, times a multiplier, from every row below it; partial pivoting first brings in the place of the pivot, by swapping two rows, the entry with the largest absolute value in its column, from the diagonal down. A square matrix A is called nonsingular if it has an inverse, that is, a matrix A⁻¹ with A A⁻¹ = A⁻¹ A = I, and singular if it does not; its determinant is a number equal to 0 exactly when it is singular.',
      },
      notiuni: ['triunghiulara', 'diagonala', 'banda', 'hessenberg', 'tridiagonala', 'matrice_structurata'],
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
        ro: 'Un calculator memorează un număr real cu un număr finit de cifre, deci, de cele mai multe ori, aproximativ. Cât timp rezultatul nu iese din format, eroarea relativă a unei operații este cel mult de ordinul preciziei mașinii, aproximativ 10⁻¹⁶ în dublă precizie. Pentru vectori și matrice eroarea se măsoară cu o normă, de aceea normele vin înainte. Două urmări încheie secțiunea: ordinea adunărilor poate schimba rezultatul, de regulă la ultimele cifre, iar un rezultat nenul cu modulul prea mare sau prea mic iese din format.',
        en: 'A computer stores a real number with a finite number of digits, hence, most of the time, approximately. As long as the result does not fall outside the format, the relative error of one operation is at most of the order of the machine precision, approximately 10⁻¹⁶ in double precision. For vectors and matrices the error is measured with a norm, which is why the norms come before. Two consequences close the section: the order of the additions can change the result, as a rule in the last digits, and a nonzero result whose absolute value is too large or too small falls outside the format.',
      },
      notiuni: ['virgula_mobila', 'eroare_relativa', 'rotunjire', 'precizia_masinii', 'neasociativitate', 'depasire'],
      algoritmi: [],
    },
    {
      id: 'cum-se-judeca-un-algoritm',
      titlu: { ro: 'Cum se judecă un algoritm', en: 'How an algorithm is judged' },
      text: {
        ro: 'Un algoritm se judecă după numărul de operații, după memoria pe care o cere și după cât de mult se adună în el rotunjirile. Regulile de eficiență le micșorează pe primele două fără să schimbe rezultatul din calculul exact; la matricele cu structură, de exemplu, ele cer ca zerourile știute să nu se memoreze și să nu intre în calcule. Produsul AB a două matrice n × n costă, calculat cu produse scalare, 2n³ flopi; algoritmul Strassen îl calculează pe blocuri, adică pe matrice mai mici tăiate din A și din B, cu 7 înmulțiri de blocuri în loc de 8, deci cu mai puține operații când n este mare. Un algoritm este stabil dacă rezultatul calculat este aproape de cel exact sau este rezultatul exact pentru date puțin schimbate; aici se vede la eliminarea gaussiană, unde contează cât de mult cresc elementele matricei.',
        en: 'An algorithm is judged by the number of operations, by the memory it needs and by how much the roundings accumulate in it. The efficiency rules reduce the first two without changing the result of the exact computation; for the matrices with structure, for example, they ask that the known zeros be neither stored nor used in the computations. The product AB of two n × n matrices costs 2n³ flops when it is computed with dot products; the Strassen algorithm computes it on blocks, that is, on smaller matrices cut out of A and B, with 7 multiplications of blocks instead of 8, hence with fewer operations when n is large. An algorithm is stable if the computed result is close to the exact one or is the exact result for slightly changed data; here this is seen on Gaussian elimination, where what counts is how much the entries of the matrix grow.',
      },
      notiuni: ['complexitate', 'memorie', 'reguli_eficienta', 'exponent_inmultire', 'stabilitate'],
      algoritmi: [],
    },
  ],
}

export default capitol
