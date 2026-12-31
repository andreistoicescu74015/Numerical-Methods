// Cursul V: valorile si vectorii proprii, ce se stie despre ele fara calcul, apoi metodele iterative care le
// calculeaza. Algoritmul MPI nu este numit aici: locul lui iese din notiunile fisei lui (index.ts).
import type { FisierCapitol } from './_forma'

const capitol: FisierCapitol = {
  curs: 'V',
  introducere: {
    ro: 'Numărul λ este valoare proprie a matricei pătrate A dacă Av = λv pentru un vector v ≠ 0: pe direcția lui v, înmulțirea cu A este doar o scalare. Capitolul arată întâi ce se știe despre valorile proprii înainte de a le calcula: unde se află, ce transformări nu le schimbă și ce au deosebit matricele simetrice. Pentru matrice de ordin mai mare decât 4 ele se calculează, în general, prin iterații. Metoda puterii și metoda puterii inverse dau câte un vector propriu, iar algoritmul QR dă toate valorile proprii; varianta lui pentru matrice simetrice și trei aplicații încheie capitolul. Noțiunile din prima parte numesc uneori algoritmii din a doua, explicați la locul lor: metoda puterii înmulțește repetat un vector cu matricea, metoda puterii inverse face același lucru cu inversa lui μI − A, unde μ este un număr ales, iar algoritmul QR aplică matricei un șir de transformări ortogonale care îi păstrează valorile proprii.',
    en: 'The number λ is an eigenvalue of the square matrix A if Av = λv for a vector v ≠ 0: along the direction of v, multiplication by A is only a scaling. The chapter first shows what is known about the eigenvalues before computing them: where they lie, which transformations leave them unchanged and what is special about symmetric matrices. For matrices of order larger than 4 they are computed, in general, by iterations. The power method and the inverse power method give one eigenvector at a time, and the QR algorithm gives all the eigenvalues; its variant for symmetric matrices and three applications close the chapter. The notions of the first part sometimes name the algorithms of the second, explained in their place: the power method multiplies a vector repeatedly by the matrix, the inverse power method does the same with the inverse of μI − A, where μ is a chosen number, and the QR algorithm applies to the matrix a sequence of orthogonal transformations that keep its eigenvalues.',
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
        ro: 'Elementele matricei spun în ce parte a planului complex se află valorile proprii, înainte ca ele să fie calculate. Raza spectrală, cel mai mare modul al lor, nu depășește ‖A‖ în nicio normă cu ‖Ax‖ ≤ ‖A‖ ‖x‖, iar discurile Gershgorin, câte unul pentru fiecare linie, le cuprind împreună pe toate. Raza spectrală spune și când puterile Aᵏ tind la 0, adică exact atunci când este sub 1; de aici vine condiția de convergență a metodelor iterative pentru sisteme liniare.',
        en: 'The entries of the matrix tell in which part of the complex plane the eigenvalues lie, before they are computed. The spectral radius, the largest of their absolute values, does not exceed ‖A‖ in any norm with ‖Ax‖ ≤ ‖A‖ ‖x‖, and the Gershgorin discs, one for each row, together contain all of them. The spectral radius also tells when the powers Aᵏ tend to 0, namely exactly when it is below 1; the convergence condition of the iterative methods for linear systems comes from here.',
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
        ro: 'Înmulțirea matricei numai la stânga îi schimbă în general valorile proprii, pe când trecerea de la A la T⁻¹AT, asemănarea, le păstrează. O matrice de ordin n asemenea cu una diagonală, cu T reală sau complexă, se numește diagonalizabilă; una care nu este se numește defectivă și are mai puțin de n vectori proprii liniar independenți. Tot prin asemănare se vede că suma valorilor proprii, numărate cu multiplicitatea lor, este urma matricei, iar produsul lor este determinantul: orice matrice pătrată este asemenea cu una superior triunghiulară, ceea ce se arată mai departe, la forma Schur. Secțiunea se încheie cu două spectre care se află din ceva mai mic: pentru A de tip m × n și B de tip n × m, AB are aceleași valori proprii nenule ca BA, iar I + uvᵀ, de ordin n, are valoarea proprie 1 + vᵀu și, de n − 1 ori, valoarea proprie 1.',
        en: 'Multiplying the matrix only on the left changes its eigenvalues in general, while passing from A to T⁻¹AT, a similarity, keeps them. A matrix of order n similar to a diagonal one, with T real or complex, is called diagonalizable; one that is not is called defective and has fewer than n linearly independent eigenvectors. It is also by similarity that the sum of the eigenvalues, counted with their multiplicity, is seen to be the trace of the matrix, and their product the determinant: every square matrix is similar to an upper triangular one, which is shown further on, at the Schur form. The section closes with two spectra that are found from something smaller: for A of type m × n and B of type n × m, AB has the same nonzero eigenvalues as BA, and I + uvᵀ, of order n, has the eigenvalue 1 + vᵀu and, n − 1 times, the eigenvalue 1.',
      },
      notiuni: ['asemanare', 'diagonalizabila', 'defectiva', 'urma_determinant', 'spectru_produs', 'proprii_unitate_plus_rang1'],
      algoritmi: [],
    },
    {
      id: 'matrice-normale',
      titlu: { ro: 'Matrice simetrice și alte matrice normale', en: 'Symmetric matrices and other normal matrices' },
      text: {
        ro: 'O matrice A de ordin n este normală dacă AᴴA = AAᴴ, ceea ce se întâmplă exact când are n vectori proprii ortogonali doi câte doi, în sensul xᴴy = 0; de aceea orice matrice normală este diagonalizabilă. Matricele reale simetrice au în plus toate valorile proprii reale, cele reale antisimetrice le au pe toate pur imaginare, iar cele ortogonale, normale și ele, le au pe toate de modul 1, ceea ce contează mai departe, la metoda puterii. Teorema spectrală scrie o matrice reală simetrică în forma A = QΛQᵀ, cu Q ortogonală și Λ diagonală, ambele reale; pe ea se sprijină mai departe marginile câtului Rayleigh și algoritmul QR simetric.',
        en: 'A matrix A of order n is normal if AᴴA = AAᴴ, which happens exactly when it has n pairwise orthogonal eigenvectors, in the sense xᴴy = 0; this is why every normal matrix is diagonalizable. The real symmetric matrices also have all their eigenvalues real, the real skew-symmetric ones have all of them purely imaginary, and the orthogonal ones, normal too, have all of them of absolute value 1, which matters further on, at the power method. The spectral theorem writes a real symmetric matrix in the form A = QΛQᵀ, with Q orthogonal and Λ diagonal, both real; the bounds of the Rayleigh quotient and the symmetric QR algorithm rest on it further on.',
      },
      notiuni: ['normala', 'teorema_spectrala', 'antisimetrica'],
      algoritmi: [],
    },
    {
      id: 'cat-rayleigh',
      titlu: { ro: 'Valorile proprii ale unei matrice simetrice ca valori extreme', en: 'The eigenvalues of a symmetric matrix as extreme values' },
      text: {
        ro: 'Câtul Rayleigh al unui vector real x ≠ 0, xᵀAx / xᵀx, este chiar valoarea proprie când x este vector propriu (la un vector complex, ᵀ devine ᴴ), iar la o matrice reală simetrică rămâne mereu între cea mai mică și cea mai mare valoare proprie. Teorema Courant-Fischer descrie cu acest cât toate valorile proprii ale matricei simetrice, de aceea vine după el. Din ea rezultă între ce margini rămân valorile proprii când matricei i se adaugă o linie și o coloană, păstrând simetria, sau când i se adună o perturbație simetrică. Între două matrice simetrice, A ⪯ D înseamnă xᵀAx ≤ xᵀDx pentru orice x; tot cu un cât Rayleigh se arată că, pentru D pozitiv definită, inegalitatea are loc exact când cea mai mare valoare proprie a lui D⁻¹A este cel mult 1.',
        en: 'The Rayleigh quotient of a real vector x ≠ 0, xᵀAx / xᵀx, is the eigenvalue itself when x is an eigenvector (for a complex vector, ᵀ becomes ᴴ), and for a real symmetric matrix it always stays between the smallest and the largest eigenvalue. The Courant-Fischer theorem describes all the eigenvalues of the symmetric matrix with this quotient, which is why it comes after it. From it follow the bounds between which the eigenvalues stay when a row and a column are appended to the matrix, keeping the symmetry, or when a symmetric perturbation is added to it. Between two symmetric matrices, A ⪯ D means xᵀAx ≤ xᵀDx for every x; it is also with a Rayleigh quotient that one shows that, for D positive definite, the inequality holds exactly when the largest eigenvalue of D⁻¹A is at most 1.',
      },
      notiuni: ['cat_rayleigh', 'courant_fischer', 'separare_valori_proprii', 'perturbatii_simetrice', 'inegalitate_matrice'],
      algoritmi: [],
    },
    {
      id: 'forma-schur',
      titlu: { ro: 'Forma spre care se merge: Schur', en: 'The form to aim for: Schur' },
      text: {
        ro: 'Când valoarea proprie este cunoscută, vectorul ei se află dintr-un sistem liniar; de obicei însă nu se cunoaște nici ea. Pentru n > 4 niciun algoritm făcut din operații aritmetice și radicali nu dă exact, într-un număr finit de pași, valorile proprii ale oricărei matrice, deci este nevoie de iterații. Deflația arată spre ce formă să meargă ele: cu un vector propriu cunoscut, valoarea lui se izolează și rămâne o problemă de ordin n − 1. Repetată, ea duce orice matrice pătrată, chiar și una defectivă, prin transformări unitare, la forma Schur, superior triunghiulară, cu valorile proprii pe diagonală; la o matrice reală, transformările pot rămâne ortogonale, iar perechile complexe se păstrează în blocuri 2 × 2 reale.',
        en: 'When the eigenvalue is known, its eigenvector is found from a linear system; usually, however, the eigenvalue is not known either. For n > 4 no algorithm made of arithmetic operations and radicals gives exactly, in a finite number of steps, the eigenvalues of every matrix, so iterations are needed. Deflation shows which form they should aim for: with a known eigenvector, its eigenvalue is isolated and a problem of order n − 1 remains. Repeated, it brings every square matrix, even a defective one, through unitary transformations, to the Schur form, upper triangular, with the eigenvalues on the diagonal; for a real matrix, the transformations can stay orthogonal, and the complex pairs are kept in real 2 × 2 blocks.',
      },
      notiuni: ['vector_din_valoare', 'calcul_iterativ_proprii', 'deflatie', 'forma_schur', 'forma_schur_reala'],
      algoritmi: [],
    },
    {
      id: 'valoarea-dominanta',
      titlu: { ro: 'Valoarea proprie cu cel mai mare modul', en: 'The eigenvalue with the largest absolute value' },
      text: {
        ro: 'O valoare proprie nenulă este dominantă când modulul ei este mai mare decât al tuturor celor diferite de ea. Dacă A are una și vectorii proprii ai lui A formează o bază, înmulțirea repetată cu A, cu normare la fiecare pas, aduce un vector ales aleator, aproape sigur, spre direcția unui vector propriu al valorii dominante: vectorii proprii ai lui A sunt și ai lui Aᵏ, cu valorile proprii λᵏ, deci partea care ține de valoarea dominantă ajunge oricât de mare față de celelalte. Așa lucrează algoritmul MP, iar valoarea proprie se obține apoi din câtul Rayleigh; problema PageRank, care ordonează paginile web după cât de des este vizitată fiecare la o navigare aleatoare, este o aplicație a metodei. O matrice ortogonală cu cel puțin două valori proprii diferite nu are o valoare dominantă, deci pe ea metoda converge numai dacă pornește chiar dintr-un vector propriu; când valoarea dominantă există și a fost găsită, o modificare de rang 1 înlocuiește o apariție a ei cu 0, ca metoda să poată fi reluată pentru următoarea.',
        en: 'A nonzero eigenvalue is dominant when its absolute value is larger than that of all those different from it. If A has one and the eigenvectors of A form a basis, repeated multiplication by A, with a normalization at each step, brings a vector chosen at random, almost surely, towards the direction of an eigenvector of the dominant eigenvalue: the eigenvectors of A are also eigenvectors of Aᵏ, with the eigenvalues λᵏ, so the part that belongs to the dominant eigenvalue becomes arbitrarily large compared with the others. This is how algorithm MP works, and the eigenvalue is then obtained from the Rayleigh quotient; the PageRank problem, which orders the web pages by how often each one is visited in a random navigation, is an application of the method. An orthogonal matrix with at least two different eigenvalues has no dominant eigenvalue, so on it the method converges only if it starts exactly from an eigenvector; when the dominant eigenvalue exists and has been found, a rank-1 modification replaces one occurrence of it with 0, so that the method can be taken up again for the next one.',
      },
      notiuni: ['valoare_dominanta', 'spectru_transformat', 'metoda_puterii', 'stocastica', 'proprii_ortogonala', 'deflatie_rang1'],
      algoritmi: ['MP'],
    },
    {
      id: 'valoarea-cea-mai-apropiata',
      titlu: { ro: 'Valoarea proprie cea mai apropiată de un număr dat', en: 'The eigenvalue closest to a given number' },
      text: {
        ro: 'Dacă μ nu este valoare proprie a lui A, matricele A − μI și (μI − A)⁻¹ au vectorii proprii ai lui A, cu valorile proprii λ − μ și 1/(μ − λ), deci alegerea lui μ, numit deplasare, poate schimba care dintre ele este dominantă. Metoda puterii inverse este metoda puterii aplicată lui (μI − A)⁻¹, dar inversa nu se calculează: la fiecare pas se rezolvă sistemul (μI − A)z = y, iar z se normează. Cu μ constant, metoda caută un vector propriu al valorii proprii a lui A celei mai apropiate de μ, care trebuie să fie una singură. Cu μ egal la fiecare pas cu câtul Rayleigh, ca în algoritmul MPI, valoarea proprie la care se ajunge depinde de pornire și nu este neapărat cea mai apropiată de primul μ, iar convergența la vectorul propriu al unei valori proprii simple este pătratică, sau chiar cubică la o matrice simetrică: aproape de rezultat, numărul de cifre corecte se dublează aproximativ la fiecare pas, iar în cazul simetric se triplează.',
        en: 'If μ is not an eigenvalue of A, the matrices A − μI and (μI − A)⁻¹ have the eigenvectors of A, with the eigenvalues λ − μ and 1/(μ − λ), so the choice of μ, called the shift, can change which of them is dominant. The inverse power method is the power method applied to (μI − A)⁻¹, but the inverse is not computed: at each step the system (μI − A)z = y is solved and z is normalized. With a constant μ, the method looks for an eigenvector of the eigenvalue of A closest to μ, which has to be a single one. With μ equal at each step to the Rayleigh quotient, as in algorithm MPI, the eigenvalue reached depends on the start and is not necessarily the one closest to the first μ, and the convergence to the eigenvector of a simple eigenvalue is quadratic, or even cubic for a symmetric matrix: close to the result, the number of correct digits approximately doubles at each step, and in the symmetric case it triples.',
      },
      notiuni: ['deplasare', 'convergenta_patratica', 'metoda_puterii_inverse'],
      algoritmi: [],
    },
    {
      id: 'algoritmul-qr',
      titlu: { ro: 'Toate valorile proprii: cele două faze și forma Hessenberg', en: 'All the eigenvalues: the two phases and the Hessenberg form' },
      text: {
        ro: 'Algoritmul QR construiește un șir de matrice ortogonal asemenea cu A care, în afara unor cazuri rare, se apropie de o formă Schur a ei; când A este reală și are valori proprii complexe, aceasta este forma Schur reală, cu blocuri 2 × 2 pe diagonală. Prima lui fază aduce matricea, într-un număr finit de operații, la forma superior Hessenberg, cu zerouri sub prima subdiagonală, iar a doua repetă pași QR, în care matricea se factorizează în Q și R, apoi factorii se înmulțesc în ordine inversă; pe forma Hessenberg un astfel de pas costă O(n²) operații în loc de O(n³). Reducerea se face cu reflectori aplicați din ambele părți, ca valorile proprii să rămână aceleași; șase proceduri, trei pentru reflectori și trei pentru rotații, strâng aceste calcule, ca algoritmii să se scrie scurt. Transformările gaussiene fac reducerea la aproximativ jumătate din cost, dar pot face valorile proprii mai sensibile la perturbații.',
        en: 'The QR algorithm builds a sequence of matrices orthogonally similar to A which, apart from some rare cases, approaches a Schur form of it; when A is real and has complex eigenvalues, this is the real Schur form, with 2 × 2 blocks on the diagonal. Its first phase brings the matrix, in a finite number of operations, to upper Hessenberg form, with zeros below the first subdiagonal, and the second one repeats QR steps, in which the matrix is factorized into Q and R, then the factors are multiplied in reverse order; on the Hessenberg form such a step costs O(n²) operations instead of O(n³). The reduction is done with reflectors applied on both sides, so that the eigenvalues stay the same; six procedures, three for reflectors and three for rotations, gather these computations, so that the algorithms can be written briefly. Gaussian transformations do the reduction at approximately half the cost, but they can make the eigenvalues more sensitive to perturbations.',
      },
      notiuni: ['algoritmul_qr', 'proceduri_hr_gr', 'reducere_hessenberg', 'hessenberg_gauss'],
      algoritmi: [],
    },
    {
      id: 'sirul-qr',
      titlu: { ro: 'A doua fază: șirul de pași QR', en: 'The second phase: the sequence of QR steps' },
      text: {
        ro: 'Un pas QR factorizează matricea deplasată, H − μI = QR, și înmulțește factorii în ordine inversă, RQ + μI; valorile proprii rămân aceleași. Când valorile proprii sunt reale, elementele de sub diagonală tind de regulă la 0, pentru că în șir se ascund metoda puterii inverse și metoda puterii, de aceea secțiunea vine după ele. La o matrice Hessenberg, un element de pe prima subdiagonală destul de mic față de vecinii lui de pe diagonală se înlocuiește cu 0, iar problema se desparte în două mai mici. Tot la o matrice Hessenberg, pasul se face pe loc, cu n − 1 rotații.',
        en: 'A QR step factorizes the shifted matrix, H − μI = QR, and multiplies the factors in reverse order, RQ + μI; the eigenvalues stay the same. When the eigenvalues are real, the entries below the diagonal usually tend to 0, because the inverse power method and the power method are hidden in the sequence, which is why the section comes after them. For a Hessenberg matrix, an entry of the first subdiagonal that is small enough compared with its neighbours on the diagonal is replaced with 0, and the problem splits into two smaller ones. Also for a Hessenberg matrix, the step is done in place, with n − 1 rotations.',
      },
      notiuni: ['sir_qr', 'qr_metoda_puterii', 'element_neglijabil', 'pas_qr'],
      algoritmi: [],
    },
    {
      id: 'pasul-dublu',
      titlu: { ro: 'Valori proprii complexe cu calcule reale', en: 'Complex eigenvalues with real computations' },
      text: {
        ro: 'La o matrice reală cu valori proprii complexe ar fi nevoie de deplasări complexe, dar doi pași QR cu deplasări complex conjugate, contopiți într-unul singur, folosesc doar suma s și produsul p ale deplasărilor, care sunt reale. Făcut direct, prin formarea matricei H² − sH + pI, pasul dublu costă O(n³) operații. El se poate face cu O(n²), pentru că prima coloană a transformării le hotărăște, până la semne, pe celelalte: este de ajuns ca ea să fie cea potrivită, dată de vectorul de deplasare, care are cel mult trei componente nenule, iar apoi să se refacă forma Hessenberg. Teorema care spune asta cere ca matricele Hessenberg la care se ajunge să aibă toate elementele de pe prima subdiagonală nenule, de aceea matricele Hessenberg ireductibile vin înaintea ei; rezultatul este, până la semne, cel al pasului direct când matricea de la care se pornește este ireductibilă și cel mult una dintre cele două deplasări este valoare proprie a ei.',
        en: 'For a real matrix with complex eigenvalues, complex shifts would be needed, but two QR steps with complex conjugate shifts, merged into one, use only the sum s and the product p of the shifts, which are real. Done directly, by forming the matrix H² − sH + pI, the double step costs O(n³) operations. It can be done with O(n²), because the first column of the transformation determines the others, up to signs: it is enough that this column be the right one, given by the shift vector, which has at most three nonzero components, and that the Hessenberg form be then restored. The theorem that says so asks that the Hessenberg matrices reached have all the entries of the first subdiagonal nonzero, which is why the irreducible Hessenberg matrices come before it; the result is, up to signs, that of the direct step when the matrix one starts from is irreducible and at most one of the two shifts is an eigenvalue of it.',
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
        ro: 'La o matrice reală simetrică forma Hessenberg la care duc transformările ortogonale este tridiagonală și simetrică, deci se ține în doi vectori, diagonala și subdiagonala, iar un pas QR costă O(n) operații în loc de O(n²). Valorile proprii sunt reale, deci deplasările sunt reale și nu este nevoie de pasul dublu. Cu deplasarea Wilkinson, valoarea proprie a blocului 2 × 2 din colțul dreapta jos cea mai apropiată de ultimul element diagonal, ultimul element de sub diagonală tinde la 0 pentru orice matrice tridiagonală simetrică ireductibilă; cu ultimul element diagonal drept deplasare, șirul poate sta pe loc. Reducerea, șirul și pasul implicit sunt cele din cazul general, în forma lor pentru matrice simetrice, de aceea vin după el.',
        en: 'For a real symmetric matrix the Hessenberg form reached by the orthogonal transformations is tridiagonal and symmetric, so it is kept in two vectors, the diagonal and the subdiagonal, and a QR step costs O(n) operations instead of O(n²). The eigenvalues are real, so the shifts are real and the double step is not needed. With the Wilkinson shift, the eigenvalue of the 2 × 2 block in the lower right corner closest to the last diagonal entry, the last entry below the diagonal tends to 0 for every irreducible symmetric tridiagonal matrix; with the last diagonal entry as the shift, the sequence can stand still. The reduction, the sequence and the implicit step are those of the general case, in their form for symmetric matrices, which is why they come after it.',
      },
      notiuni: ['tridiagonala_simetrica', 'reducere_tridiagonala', 'qr_simetric', 'deplasare_wilkinson', 'pas_qr_simetric'],
      algoritmi: [],
    },
    {
      id: 'aplicatii',
      titlu: { ro: 'Aplicații ale matricelor simetrice', en: 'Applications of symmetric matrices' },
      text: {
        ro: 'Cele trei aplicații se sprijină pe teorema spectrală. Analiza componentelor principale descrie datele cu mai puține numere, cu ajutorul vectorilor proprii ai matricei simetrice XᵀX, unde X are pe linii datele din care s-a scăzut media lor. Matricea lui Laplace a unui graf are pe diagonală numărul de legături ale fiecărui nod, −1 pe locurile perechilor de noduri legate și 0 în rest; la un graf conex, în care din orice nod se poate ajunge în oricare altul, semnele componentelor unui vector propriu al celei mai mici valori proprii nenule a ei împart nodurile în două grupuri, de regulă cu puține legături între ele. Diagonalizarea simultană aduce la forma diagonală două matrice simetrice A și B, dintre care una pozitiv definită, cu aceeași matrice nesingulară T: TᵀAT și TᵀBT sunt diagonale; transformarea este o congruență, nu o asemănare, deci nu păstrează, în general, valorile proprii.',
        en: 'The three applications rest on the spectral theorem. Principal component analysis describes the data with fewer numbers, with the help of the eigenvectors of the symmetric matrix XᵀX, where the rows of X are the data with their mean subtracted. The Laplacian matrix of a graph has on the diagonal the number of links of each node, −1 at the places of the pairs of linked nodes and 0 elsewhere; for a connected graph, in which every node can be reached from every other one, the signs of the components of an eigenvector of its smallest nonzero eigenvalue split the nodes into two groups, as a rule with few links between them. Simultaneous diagonalization brings to diagonal form two symmetric matrices A and B, one of which is positive definite, with the same nonsingular matrix T: TᵀAT and TᵀBT are diagonal; the transformation is a congruence, not a similarity, so it does not keep the eigenvalues in general.',
      },
      notiuni: ['componente_principale', 'laplacian_graf', 'diagonalizare_simultana'],
      algoritmi: [],
    },
  ],
}

export default capitol
