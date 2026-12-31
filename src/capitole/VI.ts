// Cursul VI: descompunerea valorilor singulare, ce se citeste din ea, cum se calculeaza si la ce foloseste.
import type { FisierCapitol } from './_forma'

const capitol: FisierCapitol = {
  curs: 'VI',
  introducere: {
    ro: 'Orice matrice reală A, de orice formă și de orice rang, se scrie A = UΣVᵀ, cu U și V ortogonale și cu Σ care are 0 în afara diagonalei și, pe diagonală, numere mai mari sau egale cu 0, în ordine descrescătoare: valorile singulare. Capitolul arată întâi ce se citește din această descompunere, numită pe scurt DVS: legătura cu valorile proprii, normele, numărul de condiționare, pseudoinversa și baze pentru subspațiile legate de A. Urmează algoritmul care o calculează, în două etape, și cât de precis este rezultatul. Aplicațiile încheie capitolul: aproximarea unei matrice cu una de rang mai mic, prin care se comprimă imagini și se reduc date, și cele mai mici pătrate pentru matrice de orice rang. Primele noțiuni numesc uneori algoritmul DVS, explicat la locul lui: el înmulțește matricea la stânga și la dreapta cu matrice ortogonale, până când elementele din afara diagonalei devin neglijabile.',
    en: 'Every real matrix A, of any shape and of any rank, is written A = UΣVᵀ, with U and V orthogonal and with Σ having 0 off the diagonal and, on the diagonal, numbers greater than or equal to 0, in decreasing order: the singular values. The chapter first shows what is read from this decomposition, called the SVD for short: the link with the eigenvalues, the norms, the condition number, the pseudoinverse and bases for the subspaces attached to A. Next comes the algorithm that computes it, in two stages, and how accurate the result is. The applications close the chapter: the approximation of a matrix by one of lower rank, by which images are compressed and data are reduced, and least squares for matrices of any rank. The first notions sometimes name the SVD algorithm, explained in its place: it multiplies the matrix on the left and on the right by orthogonal matrices, until the entries off the diagonal become negligible.',
  },
  sectiuni: [
    {
      id: 'descompunerea',
      titlu: { ro: 'Descompunerea și ce face ea cu un vector', en: 'The decomposition and what it does to a vector' },
      text: {
        ro: 'În A = UΣVᵀ, coloanele u_j ale lui U și v_j ale lui V se numesc vectori singulari, iar A duce fiecare v_j care are o valoare singulară σ_j în σ_j u_j. Înmulțirea cu A se face deci în trei pași: Vᵀ și U păstrează lungimile, iar Σ înmulțește coordonatele cu valorile singulare, renunțând la unele sau adăugând zerouri când A nu este pătrată; de aceea imaginile vectorilor de normă cel mult 1 umplu un elipsoid din Im A. Desfăcută pe termeni, aceeași descompunere scrie o matrice nenulă de rang r ca o sumă de r matrice de rang 1, σ_i u_i v_iᵀ, cu cei mai mari σ_i la început. Când matricea are chiar rangul 1, deci forma uvᵀ, descompunerea se află direct, cu doi reflectori.',
        en: 'In A = UΣVᵀ, the columns u_j of U and v_j of V are called singular vectors, and A takes every v_j that has a singular value σ_j to σ_j u_j. Multiplication by A is therefore done in three steps: Vᵀ and U keep the lengths, and Σ multiplies the coordinates by the singular values, dropping some or adding zeros when A is not square; this is why the images of the vectors of norm at most 1 fill an ellipsoid in Im A. Written term by term, the same decomposition gives a nonzero matrix of rank r as a sum of r matrices of rank 1, σ_i u_i v_iᵀ, with the largest σ_i first. When the matrix has rank 1 itself, hence the form uvᵀ, the decomposition is found directly, with two reflectors.',
      },
      notiuni: ['dvs', 'vectori_singulari', 'geometrie_dvs', 'suma_rang1_dvs', 'matrice_rang1_dvs'],
      algoritmi: [],
    },
    {
      id: 'legatura-cu-valorile-proprii',
      titlu: { ro: 'Legătura cu valorile proprii', en: 'The link with the eigenvalues' },
      text: {
        ro: 'Valorile singulare nenule ale lui A sunt radicalii valorilor proprii nenule ale lui AᵀA, iar coloanele lui V sunt vectori proprii ai lui AᵀA. La o matrice reală simetrică valorile singulare sunt modulele valorilor proprii, iar dacă matricea este și pozitiv semidefinită, se poate lua U = V, deci o descompunere spectrală ordonată descrescător este și DVS. De aici se calculează radicalul unei matrice simetrice pozitiv semidefinite, singura matrice de același fel al cărei pătrat este matricea dată; cu el se obțin, de exemplu, vectori aleatori cu o covarianță dată. Două matrice reale simetrice comută, adică AB = BA, exact când au o bază ortonormală comună de vectori proprii, cum au o matrice simetrică pozitiv semidefinită și radicalul ei.',
        en: 'The nonzero singular values of A are the square roots of the nonzero eigenvalues of AᵀA, and the columns of V are eigenvectors of AᵀA. For a real symmetric matrix the singular values are the absolute values of the eigenvalues, and if the matrix is also positive semidefinite, one can take U = V, so a spectral decomposition in decreasing order is an SVD as well. From here one computes the square root of a symmetric positive semidefinite matrix, the only matrix of the same kind whose square is the given matrix; it gives, for example, random vectors with a given covariance. Two real symmetric matrices commute, that is, AB = BA, exactly when they have a common orthonormal basis of eigenvectors, as a symmetric positive semidefinite matrix and its square root do.',
      },
      notiuni: ['valori_proprii_dvs', 'simetrica_dvs', 'radical_matrice', 'comutativitate_simetrice'],
      algoritmi: [],
    },
    {
      id: 'marimi-din-valorile-singulare',
      titlu: { ro: 'Mărimi care se citesc din valorile singulare', en: 'Quantities read from the singular values' },
      text: {
        ro: 'Înmulțirea la stânga și la dreapta cu matrice ortogonale nu schimbă nici valorile singulare, nici norma spectrală, nici norma Frobenius, iar aceste norme se scriu cu valorile singulare: prima este σ_1, a doua este radicalul sumei pătratelor lor. Suma valorilor singulare, norma nucleară, se poate pune în locul rangului când se caută o matrice de rang mic cu restricții liniare, de exemplu cu unele elemente date: ea este o funcție convexă, la care orice minim local este și global, pe când rangul nu este convex; matricea găsită nu are însă întotdeauna rangul cel mai mic. Pentru o matrice nesingulară A de ordin n, numărul de condiționare în norma 2 este σ_1/σ_n, iar σ_n, minimul raportului ‖Ax‖/‖x‖, este și distanța, în norma spectrală, de la A la cea mai apropiată matrice singulară.',
        en: 'Multiplication on the left and on the right by orthogonal matrices changes neither the singular values, nor the spectral norm, nor the Frobenius norm, and these norms are written with the singular values: the first is σ_1, the second is the square root of the sum of their squares. The sum of the singular values, the nuclear norm, can be put in the place of the rank when a matrix of low rank is looked for under linear constraints, for example with some of its entries given: it is a convex function, for which every local minimum is also a global one, while the rank is not convex; the matrix found, however, does not always have the smallest rank. For a nonsingular matrix A of order n, the condition number in the 2-norm is σ_1/σ_n, and σ_n, the minimum of the ratio ‖Ax‖/‖x‖, is also the distance, in the spectral norm, from A to the closest singular matrix.',
      },
      notiuni: ['echivalenta_ortogonala', 'norme_dvs', 'norma_nucleara', 'conditionare_dvs'],
      algoritmi: [],
    },
    {
      id: 'pseudoinversa-si-subspatii',
      titlu: { ro: 'Pseudoinversa și subspațiile unei matrice', en: 'The pseudoinverse and the subspaces of a matrix' },
      text: {
        ro: 'Formulele pseudoinversei cu (AᵀA)⁻¹ și cu (AAᵀ)⁻¹ cer coloane, respectiv linii, liniar independente. În cazul general, pseudoinversa lui A este singura matrice A⁺ cu AA⁺A = A, A⁺AA⁺ = A⁺ și cu AA⁺ și A⁺A simetrice, iar DVS o dă direct: A⁺ = VΣ⁺Uᵀ, unde Σ⁺, de tip n × m pentru A de tip m × n, are pe diagonală inversele valorilor singulare nenule și 0 în rest. Dacă r este rangul lui A, primele r coloane ale lui U și ale lui V formează baze ortonormale pentru Im A și Im Aᵀ, iar celelalte coloane, pentru Ker Aᵀ și Ker A; cu ele se scriu proiectorii ortogonali pe aceste subspații.',
        en: 'The formulas of the pseudoinverse with (AᵀA)⁻¹ and with (AAᵀ)⁻¹ ask for linearly independent columns and rows, in this order. In the general case, the pseudoinverse of A is the only matrix A⁺ with AA⁺A = A, A⁺AA⁺ = A⁺ and with AA⁺ and A⁺A symmetric, and the SVD gives it directly: A⁺ = VΣ⁺Uᵀ, where Σ⁺, of type n × m for A of type m × n, has on the diagonal the inverses of the nonzero singular values and 0 elsewhere. If r is the rank of A, the first r columns of U and of V form orthonormal bases for Im A and Im Aᵀ, and the other columns, for Ker Aᵀ and Ker A; the orthogonal projectors onto these subspaces are written with them.',
      },
      notiuni: ['pseudoinversa_dvs', 'subspatii_dvs'],
      algoritmi: [],
    },
    {
      id: 'forma-bidiagonala',
      titlu: { ro: 'Prima etapă a calculului: forma bidiagonală', en: 'The first stage of the computation: the bidiagonal form' },
      text: {
        ro: 'În calculul cu rotunjire valorile singulare mici față de σ_1 se pot pierde dacă se formează AᵀA, de aceea algoritmul DVS aplică transformări ortogonale direct lui A. O matrice superior bidiagonală are elemente nenule doar pe diagonală și imediat deasupra ei; algoritmul aduce întâi matricea la această formă, apoi, prin iterații, face elementele de deasupra diagonalei să tindă la 0, iar produsele transformărilor de la stânga și de la dreapta dau matricele U și V. Pentru A de tip m × n, cu m ≥ n, prima etapă cere un număr fix de reflectori, aplicați pe rând la stânga și la dreapta, și ≈ 4mn² − 4n³/3 flopi dacă U și V nu se formează; când m < n, se lucrează pe Aᵀ, iar la sfârșit U și V își schimbă locurile. La o matrice superior triunghiulară sau la una tridiagonală reflectorii ar strica zerourile pe care ea le are deja, de aceea se folosesc rotații, unele modificate: o rotație modificată anulează prima componentă a unei perechi, pe când una obișnuită o anulează pe a doua.',
        en: 'In rounded arithmetic the singular values that are small compared with σ_1 can be lost if AᵀA is formed, which is why the SVD algorithm applies orthogonal transformations directly to A. An upper bidiagonal matrix has nonzero entries only on the diagonal and right above it; the algorithm first brings the matrix to this form, then, by iterations, makes the entries above the diagonal tend to 0, and the products of the transformations on the left and on the right give the matrices U and V. For A of type m × n, with m ≥ n, the first stage takes a fixed number of reflectors, applied in turn on the left and on the right, and ≈ 4mn² − 4n³/3 flops if U and V are not formed; when m < n, the work is done on Aᵀ, and at the end U and V change places. For an upper triangular or a tridiagonal matrix the reflectors would destroy the zeros it already has, which is why rotations are used, some of them modified: a modified rotation annihilates the first component of a pair, while an ordinary one annihilates the second.',
      },
      notiuni: ['gramian_dvs', 'bidiagonala', 'algoritm_dvs', 'bidiagonalizare', 'rotatie_modificata', 'bidiagonalizare_structura'],
      algoritmi: [],
    },
    {
      id: 'pasul-dvs',
      titlu: { ro: 'A doua etapă: un pas DVS', en: 'The second stage: one SVD step' },
      text: {
        ro: 'Dacă J este matricea superior bidiagonală, T = JᵀJ este tridiagonală și simetrică, iar valorile ei proprii sunt pătratele valorilor singulare ale lui J; pe ea ar lucra algoritmul QR simetric dacă s-ar forma AᵀA. Când T este ireductibilă, adică are toate elementele de lângă diagonală nenule, un pas DVS face, până la semne, același lucru ca un pas QR simetric pe T, fără să o formeze: din câteva elemente ale ei calculează deplasarea Wilkinson și prima rotație. Rotația, aplicată lui J la dreapta, strică forma bidiagonală într-un singur loc, iar un șir de rotații, la stânga și la dreapta, o reface; matricea nouă are aceleași valori singulare ca J. Prin repetarea pasului elementele de deasupra diagonalei tind la 0, de regulă ultimul cel mai repede, pentru că deplasarea se ia din colțul din dreapta jos al lui T.',
        en: 'If J is the upper bidiagonal matrix, T = JᵀJ is tridiagonal and symmetric, and its eigenvalues are the squares of the singular values of J; the symmetric QR algorithm would work on it if AᵀA were formed. When T is irreducible, that is, when all its entries next to the diagonal are nonzero, an SVD step does, up to signs, the same thing as a symmetric QR step on T, without forming it: from a few of its entries it computes the Wilkinson shift and the first rotation. The rotation, applied to J on the right, breaks the bidiagonal form in a single place, and a sequence of rotations, on the left and on the right, restores it; the new matrix has the same singular values as J. As the step is repeated, the entries above the diagonal tend to 0, as a rule the last one the fastest, because the shift is taken from the bottom right corner of T.',
      },
      notiuni: ['tridiagonala_jtj', 'deplasare_dvs', 'pas_dvs', 'refacere_bidiagonala'],
      algoritmi: [],
    },
    {
      id: 'sfarsitul-calculului',
      titlu: { ro: 'Blocuri, semne și ordine: sfârșitul calculului', en: 'Blocks, signs and order: the end of the computation' },
      text: {
        ro: 'Un element de deasupra diagonalei destul de mic față de vecinii lui de pe diagonală se înlocuiește cu 0, iar matricea bidiagonală se desparte în două mai mici; pasul DVS se face doar pe un bloc fără astfel de zerouri. Dacă pe diagonala blocului apare un 0 în altă parte decât pe ultimul loc, T = JᵀJ nu mai este ireductibilă și pasul nu se poate face; un șir de rotații modificate anulează atunci linia în care se află acel 0 și desparte astfel matricea. Valorile singulare ale unui bloc 2 × 2 se calculează direct, cu o formulă. La sfârșit, elementele diagonalei pot fi negative și neordonate: semnul se corectează schimbând semnul unei coloane a lui V, iar la ordonare coloanele lui U și ale lui V se mută la fel ca valorile.',
        en: 'An entry above the diagonal that is small enough compared with its neighbours on the diagonal is replaced with 0, and the bidiagonal matrix splits into two smaller ones; the SVD step is done only on a block without such zeros. If a 0 appears on the diagonal of the block in another place than the last one, T = JᵀJ is no longer irreducible and the step cannot be done; a sequence of modified rotations then annihilates the row in which that 0 stands and thus splits the matrix. The singular values of a 2 × 2 block are computed directly, with a formula. At the end, the entries of the diagonal can be negative and unordered: the sign is corrected by changing the sign of a column of V, and at the ordering the columns of U and of V are moved in the same way as the values.',
      },
      notiuni: ['bloc_ireductibil_dvs', 'zero_diagonal_dvs', 'dvs_2x2', 'ordonare_dvs'],
      algoritmi: [],
    },
    {
      id: 'precizia-valorilor-singulare',
      titlu: { ro: 'Cât de precise sunt valorile singulare', en: 'How accurate the singular values are' },
      text: {
        ro: 'Ca și valorile proprii ale unei matrice reale simetrice, valorile singulare se descriu prin minime și maxime luate pe subspații, aici ale raportului ‖Ax‖/‖x‖. O perturbație E a matricei schimbă fiecare valoare singulară cu cel mult ‖E‖₂; vectorii singulari se pot schimba însă mult când două valori singulare sunt apropiate. Algoritmul DVS înmulțește matricea doar cu matrice ortogonale, care nu amplifică rotunjirile, și pune 0 în locul elementelor neglijabile față de o toleranță; când toleranța este de ordinul preciziei mașinii ε_M, eroarea fiecărei valori singulare calculate este cel mult σ_1 ε_M înmulțit cu un polinom de grad mic în m și n. Valorile singulare mari ies atunci cu eroare relativă mică, iar cele de mărimea lui σ_1 ε_M nu se pot deosebi de 0.',
        en: 'Like the eigenvalues of a real symmetric matrix, the singular values are described by minima and maxima taken over subspaces, here of the ratio ‖Ax‖/‖x‖. A perturbation E of the matrix changes each singular value by at most ‖E‖₂; the singular vectors, however, can change a lot when two singular values are close. The SVD algorithm multiplies the matrix only by orthogonal matrices, which do not amplify the roundings, and puts 0 in place of the entries that are negligible for a tolerance; when the tolerance is of the order of the machine precision ε_M, the error of each computed singular value is at most σ_1 ε_M times a polynomial of low degree in m and n. The large singular values then come out with a small relative error, and those of the size of σ_1 ε_M cannot be told from 0.',
      },
      notiuni: ['minimax_singulare', 'perturbatii_singulare', 'stabilitate_dvs'],
      algoritmi: [],
    },
    {
      id: 'rang-mai-mic',
      titlu: { ro: 'Aproximarea cu o matrice de rang mai mic', en: 'Approximation by a matrix of lower rank' },
      text: {
        ro: 'Pentru o matrice A de rang r și k < r, suma primilor k termeni σ_i u_i v_iᵀ are rangul k, iar nicio matrice de rang k nu este mai aproape de A decât ea, nici în norma spectrală, nici în norma Frobenius; eroarea în norma spectrală este σ_(k+1). Așa se comprimă o imagine: în locul celor mn elemente se păstrează doar k termeni, adică k(m + n + 1) numere. Numărul k se poate alege după partea pe care o au primele k valori singulare din suma tuturor; eroarea în norma Frobenius depinde însă de pătratele celor lăsate deoparte. În calculul cu rotunjire rangul se înlocuiește cu rangul numeric, numărul valorilor singulare mai mari decât o toleranță.',
        en: 'For a matrix A of rank r and k < r, the sum of the first k terms σ_i u_i v_iᵀ has rank k, and no matrix of rank k is closer to A than it is, neither in the spectral norm nor in the Frobenius norm; the error in the spectral norm is σ_(k+1). This is how an image is compressed: in place of the mn entries only k terms are kept, that is, k(m + n + 1) numbers. The number k can be chosen by the share that the first k singular values have in the sum of all of them; the error in the Frobenius norm, however, depends on the squares of those left out. In rounded arithmetic the rank is replaced by the numerical rank, the number of singular values larger than a tolerance.',
      },
      notiuni: ['aproximare_rang_k', 'procent_informatie', 'rang_numeric'],
      algoritmi: [],
    },
    {
      id: 'date-si-elemente-lipsa',
      titlu: { ro: 'Date descrise prin mai puține numere și elemente lipsă', en: 'Data described by fewer numbers and missing entries' },
      text: {
        ro: 'Dacă o matrice X are pe linii date din care s-a scăzut media, primele r coloane ale lui UΣ din DVS a ei sunt scorurile din analiza componentelor principale: fiecare dată se descrie prin r numere, fără să se formeze XᵀX. Cu două scoruri datele se pot desena, iar un grup al lor se poate vedea separat de celelalte, de exemplu una dintre speciile unor flori măsurate. La completarea de matrice se cunosc doar unele elemente și se caută o matrice de rang mic care le are; una dintre metode repetă aproximarea de rang mic și ia din ea elementele lipsă.',
        en: 'If a matrix X has on its rows data from which the mean was subtracted, the first r columns of UΣ from its SVD are the scores of principal component analysis: every datum is described by r numbers, without forming XᵀX. With two scores the data can be drawn, and a group of them can be seen apart from the others, for example one of the species of some measured flowers. In matrix completion only some entries are known and a matrix of low rank that has them is looked for; one of the methods repeats the low rank approximation and takes the missing entries from it.',
      },
      notiuni: ['componente_principale_dvs', 'completare_matrice'],
      algoritmi: [],
    },
    {
      id: 'cele-mai-mici-patrate',
      titlu: { ro: 'Cele mai mici pătrate pentru matrice de orice rang', en: 'Least squares for matrices of any rank' },
      text: {
        ro: 'Pentru orice matrice A, dintre vectorii x care fac reziduul b − Ax cel mai scurt, cel de normă minimă este x* = A⁺b, o sumă cu câte un termen pentru fiecare valoare singulară nenulă. Un termen cu σ_j foarte mic ar amplifica erorile din b: el se lasă deoparte, după rangul numeric, sau se micșorează, minimizând ‖b − Ax‖² + α‖x‖² cu α > 0; termenii cu σ_j mare față de √α se schimbă atunci puțin. Când x trebuie să satisfacă și restricții Cx = d, DVS a lui C dă toți vectorii care le satisfac, iar printre ei problema este din nou una fără restricții. Problema celor mai mici pătrate totală admite erori și în A, de tip m × n cu m > n: caută cea mai mică perturbație [E r], în norma Frobenius, pentru care sistemul (A + E)x = b + r are soluție, iar când σ_n(A) > σ_(n+1)([A b]), soluția este unică și se citește din ultimul vector singular la dreapta al matricei [A b].',
        en: 'For every matrix A, among the vectors x that make the residual b − Ax the shortest, the one of minimum norm is x* = A⁺b, a sum with one term for each nonzero singular value. A term with a very small σ_j would amplify the errors in b: it is left out, by the numerical rank, or reduced, by minimizing ‖b − Ax‖² + α‖x‖² with α > 0; the terms with σ_j large compared with √α then change little. When x must also satisfy constraints Cx = d, the SVD of C gives all the vectors that satisfy them, and among these the problem is again one without constraints. The total least squares problem allows errors in A too, of type m × n with m > n: it looks for the smallest perturbation [E r], in the Frobenius norm, for which the system (A + E)x = b + r has a solution, and when σ_n(A) > σ_(n+1)([A b]), the solution is unique and is read from the last right singular vector of the matrix [A b].',
      },
      notiuni: ['cmmp_dvs', 'cmmp_regularizat', 'cmmp_restrictii', 'cmmp_totala'],
      algoritmi: [],
    },
  ],
}

export default capitol
