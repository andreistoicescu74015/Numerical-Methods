// Cursul V: valorile si vectorii proprii, ce se stie despre ele fara calcul, apoi metodele iterative care le
// calculeaza. Algoritmul MPI nu este numit aici: locul lui iese din notiunile fisei lui (index.ts).
import type { FisierCapitol } from './_forma'

const capitol: FisierCapitol = {
  curs: 'V',
  introducere: {
    ro: 'Numărul λ este valoare proprie a lui A dacă Av = λv pentru un vector v ≠ 0: pe direcția lui v, înmulțirea cu A este doar o scalare. Capitolul arată întâi ce se știe despre valorile proprii înainte de a le calcula: unde se află, ce transformări nu le schimbă și ce au deosebit matricele simetrice. Pentru matrice de ordin mai mare decât 4 ele se calculează, în general, prin iterații. Metoda puterii și metoda puterii inverse dau câte un vector propriu, iar algoritmul QR dă toate valorile proprii; varianta lui pentru matrice simetrice și trei aplicații încheie capitolul. Noțiunile din prima parte numesc uneori algoritmii din a doua, explicați la locul lor: metoda puterii înmulțește repetat un vector cu matricea, iar algoritmul QR aplică matricei un șir de transformări ortogonale care îi păstrează valorile proprii.',
    en: 'The number λ is an eigenvalue of A if Av = λv for a vector v ≠ 0: along the direction of v, multiplication by A is only a scaling. The chapter first shows what is known about the eigenvalues before computing them: where they lie, which transformations leave them unchanged and what is special about symmetric matrices. For matrices of order larger than 4 they are computed, in general, by iterations. The power method and the inverse power method give one eigenvector at a time, and the QR algorithm gives all the eigenvalues; its variant for symmetric matrices and three applications close the chapter. The notions of the first part sometimes name the algorithms of the second, explained in their place: the power method multiplies a vector repeatedly by the matrix, and the QR algorithm applies to the matrix a sequence of orthogonal transformations that keep its eigenvalues.',
  },
  sectiuni: [
    {
      id: 'polinomul-caracteristic',
      titlu: { ro: 'Valorile proprii ca rădăcini ale unui polinom', en: 'Eigenvalues as roots of a polynomial' },
      text: {
        ro: 'Numărul λ este valoare proprie exact când matricea λI − A este singulară, adică atunci când determinantul ei este 0. Determinantul este un polinom în λ; rădăcinile lui formează spectrul, iar vectorii pe care λI − A îi duce în 0 formează subspațiul propriu al lui λ. O valoare proprie se numără deci în două feluri: de câte ori este rădăcină și câți vectori proprii liniar independenți are. Al doilea număr nu îl depășește pe primul, dar poate fi mai mic.',
        en: 'The number λ is an eigenvalue exactly when the matrix λI − A is singular, that is, when its determinant is 0. The determinant is a polynomial in λ; its roots make up the spectrum, and the vectors that λI − A takes to 0 make up the eigenspace of λ. An eigenvalue is therefore counted in two ways: how many times it is a root and how many linearly independent eigenvectors it has. The second number does not exceed the first, but it can be smaller.',
      },
      notiuni: ['polinom_caracteristic', 'spectru', 'subspatiu_propriu', 'multiplicitate'],
      algoritmi: [],
    },
    {
      id: 'unde-se-afla',
      titlu: { ro: 'Unde se află valorile proprii', en: 'Where the eigenvalues lie' },
      text: {
        ro: 'Elementele matricei spun în ce parte a planului complex se află valorile proprii, înainte ca ele să fie calculate. Raza spectrală, cel mai mare modul al lor, nu depășește ‖A‖ în nicio normă cu ‖Ax‖ ≤ ‖A‖ ‖x‖, iar discurile Gershgorin, câte unul pentru fiecare linie, le cuprind împreună pe toate. Raza spectrală spune și când puterile Aᵏ tind la 0, adică atunci când este sub 1; de aici vine condiția de convergență a metodelor iterative pentru sisteme liniare.',
        en: 'The entries of the matrix tell in which part of the complex plane the eigenvalues lie, before they are computed. The spectral radius, the largest of their absolute values, does not exceed ‖A‖ in any norm with ‖Ax‖ ≤ ‖A‖ ‖x‖, and the Gershgorin discs, one for each row, contain together all of them. The spectral radius also tells when the powers Aᵏ tend to 0, namely when it is below 1; the convergence condition of the iterative methods for linear systems comes from here.',
      },
      notiuni: ['raza_spectrala', 'gershgorin'],
      algoritmi: [],
    },
    {
      id: 'vectori-complecsi',
      titlu: { ro: 'Vectori proprii complecși și subspații invariante', en: 'Complex eigenvectors and invariant subspaces' },
      text: {
        ro: 'O matrice reală poate avea valori și vectori proprii complecși, iar la aceștia locul transpusei îl ia transpusa conjugată Aᴴ; de aceea ea deschide secțiunea. Un vector propriu la stânga arată, împreună cu cel obișnuit, cât de sensibilă este o valoare proprie simplă la o schimbare mică a matricei. Un subspațiu invariant este unul din care înmulțirea cu A nu scoate niciun vector; pe el se poate lucra cu o matrice mai mică, iar pe această idee se sprijină mai departe deflația.',
        en: 'A real matrix can have complex eigenvalues and eigenvectors, and for these the conjugate transpose Aᴴ takes the place of the transpose; this is why it opens the section. A left eigenvector shows, together with the usual one, how sensitive a simple eigenvalue is to a small change of the matrix. An invariant subspace is one from which multiplication by A takes no vector out; on it one can work with a smaller matrix, and deflation rests on this idea further on.',
      },
      notiuni: ['transpusa_conjugata', 'vector_propriu_stanga', 'subspatiu_invariant'],
      algoritmi: [],
    },
    {
      id: 'asemanare',
      titlu: { ro: 'Transformările care păstrează valorile proprii', en: 'The transformations that keep the eigenvalues' },
      text: {
        ro: 'Înmulțirea matricei numai la stânga îi schimbă în general valorile proprii, pe când trecerea de la A la T⁻¹AT, asemănarea, le păstrează. O matrice asemenea cu una diagonală se numește diagonalizabilă; una care nu este se numește defectivă și are mai puțin de n vectori proprii liniar independenți. Tot prin asemănare se vede că suma valorilor proprii, numărate cu multiplicitatea lor, este urma matricei, iar produsul lor este determinantul. Secțiunea se încheie cu două spectre care se află din ceva mai mic: AB are aceleași valori proprii nenule ca BA, iar I + uvᵀ are valorile proprii 1 și 1 + vᵀu.',
        en: 'Multiplying the matrix only on the left changes its eigenvalues in general, while passing from A to T⁻¹AT, a similarity, keeps them. A matrix similar to a diagonal one is called diagonalizable; one that is not is called defective and has fewer than n linearly independent eigenvectors. It is also by similarity that the sum of the eigenvalues, counted with their multiplicity, is seen to be the trace of the matrix, and their product the determinant. The section closes with two spectra that are found from something smaller: AB has the same nonzero eigenvalues as BA, and I + uvᵀ has the eigenvalues 1 and 1 + vᵀu.',
      },
      notiuni: ['asemanare', 'urma_determinant', 'diagonalizabila', 'defectiva', 'spectru_produs', 'proprii_unitate_plus_rang1'],
      algoritmi: [],
    },
    {
      id: 'matrice-normale',
      titlu: { ro: 'Matrice simetrice și alte matrice normale', en: 'Symmetric matrices and other normal matrices' },
      text: {
        ro: 'O matrice este normală exact când are n vectori proprii ortogonali doi câte doi, deci orice matrice normală este diagonalizabilă. Matricele reale simetrice au în plus toate valorile proprii reale, iar cele reale antisimetrice le au pe toate pur imaginare. Teorema spectrală scrie o matrice simetrică în forma A = QΛQᵀ, cu Q ortogonală și Λ diagonală; pe ea se sprijină mai departe câtul Rayleigh și algoritmul QR simetric.',
        en: 'A matrix is normal exactly when it has n pairwise orthogonal eigenvectors, so every normal matrix is diagonalizable. The real symmetric matrices also have all their eigenvalues real, and the real skew-symmetric ones have all of them purely imaginary. The spectral theorem writes a symmetric matrix in the form A = QΛQᵀ, with Q orthogonal and Λ diagonal; the Rayleigh quotient and the symmetric QR algorithm rest on it further on.',
      },
      notiuni: ['normala', 'teorema_spectrala', 'antisimetrica'],
      algoritmi: [],
    },
    {
      id: 'cat-rayleigh',
      titlu: { ro: 'Valorile proprii ale unei matrice simetrice ca valori extreme', en: 'The eigenvalues of a symmetric matrix as extreme values' },
      text: {
        ro: 'Câtul Rayleigh, xᵀAx / xᵀx, este chiar valoarea proprie când x este vector propriu, iar la o matrice simetrică rămâne mereu între cea mai mică și cea mai mare valoare proprie. Teorema Courant-Fischer descrie cu acest cât toate valorile proprii ale matricei simetrice, de aceea vine după el. Din ea rezultă între ce margini rămân valorile proprii când matricei i se adaugă o linie și o coloană, păstrând simetria, sau când i se adună o perturbație simetrică. Tot cu un cât Rayleigh se arată când două matrice simetrice, dintre care D pozitiv definită, satisfac A ⪯ D.',
        en: 'The Rayleigh quotient, xᵀAx / xᵀx, is the eigenvalue itself when x is an eigenvector, and for a symmetric matrix it always stays between the smallest and the largest eigenvalue. The Courant-Fischer theorem describes all the eigenvalues of the symmetric matrix with this quotient, which is why it comes after it. From it follow the bounds between which the eigenvalues stay when a row and a column are appended to the matrix, keeping the symmetry, or when a symmetric perturbation is added to it. It is also with a Rayleigh quotient that one shows when two symmetric matrices, of which D is positive definite, satisfy A ⪯ D.',
      },
      notiuni: ['cat_rayleigh', 'courant_fischer', 'inegalitate_matrice', 'separare_valori_proprii', 'perturbatii_simetrice'],
      algoritmi: [],
    },
    {
      id: 'forma-schur',
      titlu: { ro: 'Forma spre care se merge: Schur', en: 'The form to aim for: Schur' },
      text: {
        ro: 'Când valoarea proprie este cunoscută, vectorul ei se află dintr-un sistem liniar; de obicei însă nu se cunoaște nici ea. Pentru n > 4 niciun algoritm făcut din operații aritmetice și radicali nu dă exact, într-un număr finit de pași, valorile proprii ale oricărei matrice, deci este nevoie de iterații. Deflația arată spre ce formă să meargă ele: cu un vector propriu cunoscut, valoarea lui se izolează și rămâne o problemă de ordin n − 1. Repetată, ea duce la forma Schur, superior triunghiulară, cu valorile proprii pe diagonală; la o matrice reală, perechile complexe se pot păstra în blocuri 2 × 2 reale.',
        en: 'When the eigenvalue is known, its eigenvector is found from a linear system; usually, however, the eigenvalue is not known either. For n > 4 no algorithm made of arithmetic operations and radicals gives exactly, in a finite number of steps, the eigenvalues of every matrix, so iterations are needed. Deflation shows which form they should aim for: with a known eigenvector, its eigenvalue is isolated and a problem of order n − 1 remains. Repeated, it leads to the Schur form, upper triangular, with the eigenvalues on the diagonal; for a real matrix, the complex pairs can be kept in real 2 × 2 blocks.',
      },
      notiuni: ['vector_din_valoare', 'calcul_iterativ_proprii', 'deflatie', 'forma_schur', 'forma_schur_reala'],
      algoritmi: [],
    },
    {
      id: 'valoarea-dominanta',
      titlu: { ro: 'Valoarea proprie cu cel mai mare modul', en: 'The eigenvalue with the largest absolute value' },
      text: {
        ro: 'O valoare proprie nenulă este dominantă când modulul ei este mai mare decât al tuturor celor diferite de ea. Dacă A are una și vectorii ei proprii formează o bază, înmulțirea repetată cu A aduce direcția unui vector ales aleator, aproape sigur, spre cea a unui vector propriu al valorii dominante; așa lucrează algoritmul MP, iar problema PageRank, care ordonează paginile web după cât de des este vizitată fiecare la o navigare aleatoare, este o aplicație a metodei. O matrice ortogonală cu cel puțin două valori proprii diferite nu are o valoare dominantă, deci pe ea metoda converge numai dacă pornește chiar dintr-un vector propriu. După ce valoarea dominantă a fost găsită, o modificare de rang 1 înlocuiește o apariție a ei cu 0, ca metoda să poată fi reluată pentru următoarea.',
        en: 'A nonzero eigenvalue is dominant when its absolute value is larger than that of all those different from it. If A has one and its eigenvectors form a basis, repeated multiplication by A brings the direction of a vector chosen at random, almost surely, towards that of an eigenvector of the dominant eigenvalue; this is how algorithm MP works, and the PageRank problem, which orders the web pages by how often each one is visited in a random navigation, is an application of the method. An orthogonal matrix with at least two different eigenvalues has no dominant eigenvalue, so on it the method converges only if it starts exactly from an eigenvector. After the dominant eigenvalue has been found, a rank-1 modification replaces one occurrence of it with 0, so that the method can be taken up again for the next one.',
      },
      notiuni: ['valoare_dominanta', 'metoda_puterii', 'stocastica', 'proprii_ortogonala', 'deflatie_rang1'],
      algoritmi: ['MP'],
    },
    {
      id: 'valoarea-cea-mai-apropiata',
      titlu: { ro: 'Valoarea proprie cea mai apropiată de un număr dat', en: 'The eigenvalue closest to a given number' },
      text: {
        ro: 'Dacă μ nu este valoare proprie a lui A, matricele A − μI și (μI − A)⁻¹ au vectorii proprii ai lui A, cu valorile proprii λ − μ și 1/(μ − λ), deci alegerea lui μ poate schimba care dintre ele este dominantă. Metoda puterii inverse este metoda puterii aplicată lui (μI − A)⁻¹: cu μ constant, ea caută valoarea proprie a lui A cea mai apropiată de μ. Cu μ egal la fiecare pas cu câtul Rayleigh, ca în algoritmul MPI, convergența la vectorul propriu al unei valori proprii simple este pătratică: aproape de rezultat, numărul de cifre corecte se dublează aproximativ la fiecare pas.',
        en: 'If μ is not an eigenvalue of A, the matrices A − μI and (μI − A)⁻¹ have the eigenvectors of A, with the eigenvalues λ − μ and 1/(μ − λ), so the choice of μ can change which of them is dominant. The inverse power method is the power method applied to (μI − A)⁻¹: with a constant μ, it looks for the eigenvalue of A closest to μ. With μ equal at each step to the Rayleigh quotient, as in algorithm MPI, the convergence to the eigenvector of a simple eigenvalue is quadratic: close to the result, the number of correct digits approximately doubles at each step.',
      },
      notiuni: ['spectru_transformat', 'deplasare', 'convergenta_patratica', 'metoda_puterii_inverse'],
      algoritmi: [],
    },
    {
      id: 'algoritmul-qr',
      titlu: { ro: 'Toate valorile proprii: cele două faze și forma Hessenberg', en: 'All the eigenvalues: the two phases and the Hessenberg form' },
      text: {
        ro: 'Algoritmul QR construiește un șir de matrice ortogonal asemenea cu A care, în afara unor cazuri rare, se apropie de o formă Schur a ei. Prima lui fază aduce matricea, într-un număr finit de operații, la forma superior Hessenberg, pe care un pas QR costă O(n²) operații în loc de O(n³). Reducerea se face cu reflectori aplicați din ambele părți, ca valorile proprii să rămână aceleași. Transformările gaussiene o fac la jumătate din cost, dar pot face valorile proprii mai sensibile la perturbații.',
        en: 'The QR algorithm builds a sequence of matrices orthogonally similar to A which, apart from some rare cases, approaches a Schur form of it. Its first phase brings the matrix, in a finite number of operations, to upper Hessenberg form, on which a QR step costs O(n²) operations instead of O(n³). The reduction is done with reflectors applied on both sides, so that the eigenvalues stay the same. Gaussian transformations do it at half the cost, but they can make the eigenvalues more sensitive to perturbations.',
      },
      notiuni: ['algoritmul_qr', 'proceduri_hr_gr', 'reducere_hessenberg', 'hessenberg_gauss'],
      algoritmi: [],
    },
    {
      id: 'sirul-qr',
      titlu: { ro: 'A doua fază: șirul de pași QR', en: 'The second phase: the sequence of QR steps' },
      text: {
        ro: 'Un pas QR factorizează matricea deplasată, H − μI = QR, și înmulțește factorii în ordine inversă, RQ + μI; valorile proprii rămân aceleași. Când valorile proprii sunt reale, elementele de sub diagonală tind de regulă la 0, pentru că în șir se ascund metoda puterii inverse și metoda puterii, de aceea secțiunea vine după ele. Un element de sub diagonală destul de mic se înlocuiește cu 0, iar problema se desparte în două mai mici. Pe o matrice Hessenberg pasul se face pe loc, cu n − 1 rotații.',
        en: 'A QR step factorizes the shifted matrix, H − μI = QR, and multiplies the factors in reverse order, RQ + μI; the eigenvalues stay the same. When the eigenvalues are real, the entries below the diagonal usually tend to 0, because the inverse power method and the power method are hidden in the sequence, which is why the section comes after them. An entry below the diagonal that is small enough is replaced with 0, and the problem splits into two smaller ones. On a Hessenberg matrix the step is done in place, with n − 1 rotations.',
      },
      notiuni: ['sir_qr', 'qr_metoda_puterii', 'element_neglijabil', 'pas_qr'],
      algoritmi: [],
    },
    {
      id: 'pasul-dublu',
      titlu: { ro: 'Valori proprii complexe cu calcule reale', en: 'Complex eigenvalues with real computations' },
      text: {
        ro: 'La o matrice reală cu valori proprii complexe ar fi nevoie de deplasări complexe, dar doi pași QR contopiți folosesc doar suma și produsul lor, care sunt reale. Făcut direct, pasul dublu costă O(n³) operații. El se poate face cu O(n²), pentru că prima coloană a transformării le hotărăște, până la semne, pe celelalte: este de ajuns ca ea să fie cea potrivită, iar apoi să se refacă forma Hessenberg. Teorema care spune asta cere ca elementele de pe prima subdiagonală să fie toate nenule, de aceea matricele Hessenberg ireductibile vin înaintea ei.',
        en: 'For a real matrix with complex eigenvalues, complex shifts would be needed, but two QR steps merged into one use only their sum and their product, which are real. Done directly, the double step costs O(n³) operations. It can be done with O(n²), because the first column of the transformation determines the others, up to signs: it is enough that this column be the right one and that the Hessenberg form be then restored. The theorem that says so asks that the entries of the first subdiagonal be all nonzero, which is why the irreducible Hessenberg matrices come before it.',
      },
      notiuni: ['pas_dublu', 'ireductibila', 'q_implicit', 'vector_deplasare', 'pas_dublu_implicit'],
      algoritmi: [],
    },
    {
      id: 'sfarsitul-iteratiilor',
      titlu: { ro: 'Cazurile rare și sfârșitul iterațiilor', en: 'The rare cases and the end of the iterations' },
      text: {
        ro: 'În cazuri rare șirul QR stă pe loc, iar un singur pas cu altă deplasare îl poate scoate din blocaj. La fiecare iterație se caută partea din matrice care este deja terminată, iar pasul QR se face doar pe un bloc din rest. La sfârșit rămân pe diagonală blocuri de ordin 1 și 2: cele de ordin 2 cu valori proprii reale se triangularizează cu o rotație, iar celelalte rămân în forma Schur reală.',
        en: 'In rare cases the QR sequence stands still, and a single step with another shift can take it out of the deadlock. At each iteration the part of the matrix that is already finished is looked for, and the QR step is done only on a block of the rest. At the end, blocks of order 1 and 2 remain on the diagonal: those of order 2 with real eigenvalues are triangularized with a rotation, and the others stay in the real Schur form.',
      },
      notiuni: ['deplasare_exceptionala', 'monitorizare_structurala', 'bloc_2x2'],
      algoritmi: [],
    },
    {
      id: 'qr-simetric',
      titlu: { ro: 'Algoritmul QR pentru matrice simetrice', en: 'The QR algorithm for symmetric matrices' },
      text: {
        ro: 'La o matrice simetrică forma Hessenberg la care duc transformările ortogonale este tridiagonală, deci se ține în doi vectori, iar un pas QR costă O(n) operații în loc de O(n²). Valorile proprii sunt reale, deci deplasările sunt reale și nu este nevoie de pasul dublu. Noțiunile de aici reiau pe rând reducerea, șirul, deplasarea și pasul implicit, în forma lor pentru matrice simetrice, de aceea vin după cazul general.',
        en: 'For a symmetric matrix the Hessenberg form reached by the orthogonal transformations is tridiagonal, so it is kept in two vectors, and a QR step costs O(n) operations instead of O(n²). The eigenvalues are real, so the shifts are real and the double step is not needed. The notions here take up again, in turn, the reduction, the sequence, the shift and the implicit step, in their form for symmetric matrices, which is why they come after the general case.',
      },
      notiuni: ['tridiagonala_simetrica', 'reducere_tridiagonala', 'qr_simetric', 'deplasare_wilkinson', 'pas_qr_simetric'],
      algoritmi: [],
    },
    {
      id: 'aplicatii',
      titlu: { ro: 'Aplicații ale matricelor simetrice', en: 'Applications of symmetric matrices' },
      text: {
        ro: 'Cele trei aplicații se sprijină pe teorema spectrală. Analiza componentelor principale descrie datele cu mai puține numere, cu ajutorul vectorilor proprii ai matricei simetrice XᵀX. La un graf conex, semnele componentelor unui vector propriu al celei mai mici valori proprii nenule a matricei lui Laplace împart nodurile în două grupuri cu puține legături între ele. Diagonalizarea simultană aduce la forma diagonală, cu aceeași transformare, două matrice simetrice, dintre care una pozitiv definită.',
        en: 'The three applications rest on the spectral theorem. Principal component analysis describes the data with fewer numbers, with the help of the eigenvectors of the symmetric matrix XᵀX. For a connected graph, the signs of the components of an eigenvector of the smallest nonzero eigenvalue of the Laplacian matrix split the nodes into two groups with few links between them. Simultaneous diagonalization brings to diagonal form, with the same transformation, two symmetric matrices, one of which is positive definite.',
      },
      notiuni: ['componente_principale', 'laplacian_graf', 'diagonalizare_simultana'],
      algoritmi: [],
    },
  ],
}

export default capitol
