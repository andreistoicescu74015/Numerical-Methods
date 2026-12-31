// Cursul IV: sistemele cu alt numar de ecuatii decat de necunoscute, rezolvate cu matrice ortogonale.
import type { FisierCapitol } from './_forma'

const capitol: FisierCapitol = {
  curs: 'IV',
  introducere: {
    ro: 'Când un sistem Ax = b are mai multe ecuații decât necunoscute, de regulă niciun x nu le satisface pe toate; se caută atunci x care face reziduul b − Ax cât mai scurt. Când are mai puține ecuații, soluțiile sunt de regulă o infinitate, iar dintre ele se alege cea mai scurtă. Amândouă sunt probleme ale celor mai mici pătrate. Aici se rezolvă cu matrice ortogonale, care aduc matricea la forma triunghiulară fără să schimbe lungimile; de aceea capitolul începe cu reflectorii și cu factorizarea QR, apoi ajunge la problema însăși.',
    en: 'When a system Ax = b has more equations than unknowns, usually no x satisfies all of them; then one looks for the x that makes the residual b − Ax as short as possible. When it has fewer equations, there are usually infinitely many solutions, and the shortest of them is chosen. Both are least squares problems. Here they are solved with orthogonal matrices, which bring the matrix to triangular form without changing lengths; this is why the chapter begins with the reflectors and the QR factorization, and then reaches the problem itself.',
  },
  sectiuni: [
    {
      id: 'reflectori',
      titlu: { ro: 'Reflectori: zerouri fără a schimba lungimi', en: 'Reflectors: zeros without changing lengths' },
      text: {
        ro: 'Un reflector este o matrice ortogonală care poate face zero, dintr-odată, toate componentele unui vector de sub o poziție aleasă. Geometric, el este o oglindire: partea vectorului de pe o direcție își schimbă semnul, iar partea perpendiculară pe ea rămâne pe loc; formulele primei noțiuni sunt cele folosite de algoritmul RFG. Anularea catastrofală, pierderea de cifre la scăderea a două numere apropiate, vine aici pentru că din ea se vede cum se alege semnul din formula reflectorului.',
        en: 'A reflector is an orthogonal matrix that can turn into zero, all at once, all the components of a vector below a chosen position. Geometrically, it is a mirroring: the part of the vector along one direction changes its sign, and the part perpendicular to it stays in place; the formulas of the first notion are the ones used by algorithm RFG. Catastrophic cancellation, the loss of digits when two close numbers are subtracted, comes here because it shows how the sign in the formula of the reflector is chosen.',
      },
      notiuni: ['reflector', 'reflector_oglinda', 'anulare'],
      algoritmi: ['RFG'],
    },
    {
      id: 'factorizarea-qr',
      titlu: { ro: 'Triangularizarea cu matrice ortogonale', en: 'Triangularization with orthogonal matrices' },
      text: {
        ro: 'Câte un reflector pentru fiecare coloană care are elemente sub diagonală aduce matricea la forma superior triunghiulară R, iar produsul reflectorilor, în ordinea în care se aplică, este factorul Q din A = QR. O rotație anulează un singur element, de aceea se folosește la matrice cu structură, ca cele Hessenberg. Când coloanele lui A sunt liniar independente, coloanele lui Q dau baze ortonormale pentru imaginea lui A și pentru complementul ei ortogonal. Factorizarea QL se obține la fel, cu reflectori modificați și cu coloanele luate de la ultima spre prima.',
        en: 'One reflector for each column that has entries below the diagonal brings the matrix to the upper triangular form R, and the product of the reflectors, in the order in which they are applied, is the factor Q of A = QR. A rotation annihilates a single entry, which is why it is used for matrices with structure, such as the Hessenberg ones. When the columns of A are linearly independent, the columns of Q give orthonormal bases for the range of A and for its orthogonal complement. The QL factorization is obtained in the same way, with modified reflectors and with the columns taken from the last to the first.',
      },
      notiuni: ['qr', 'rotatie', 'factorizare_qr', 'baze_qr', 'reflector_modificat', 'factorizare_ql'],
      algoritmi: ['QR'],
    },
    {
      id: 'mai-multe-ecuatii',
      titlu: { ro: 'Mai multe ecuații decât necunoscute', en: 'More equations than unknowns' },
      text: {
        ro: 'Reziduul cel mai scurt este perpendicular pe coloanele lui A: Ax este atunci proiecția ortogonală a lui b pe imaginea lui A. Când coloanele lui A sunt liniar independente, factorizarea QR dă un sistem superior triunghiular din care iese x, cum face algoritmul SQR. O aplicație este aproximarea unor date măsurate printr-o dreaptă sau printr-un polinom.',
        en: 'The shortest residual is perpendicular to the columns of A: Ax is then the orthogonal projection of b onto the range of A. When the columns of A are linearly independent, the QR factorization gives an upper triangular system from which x comes out, as algorithm SQR does. One application is the approximation of measured data by a line or by a polynomial.',
      },
      notiuni: ['cmmp', 'proiectie_cmmp', 'regresie'],
      algoritmi: ['SQR'],
    },
    {
      id: 'mai-putine-ecuatii',
      titlu: { ro: 'Mai puține ecuații decât necunoscute', en: 'Fewer equations than unknowns' },
      text: {
        ro: 'Dintre soluțiile unui sistem subdeterminat, când există, se alege cea de normă minimă, numită soluția normală. Metoda este cea din secțiunile dinainte, aplicată pe linii în loc de coloane: reflectorii se aplică la dreapta și dau factorizarea LQ. Pseudoinversa A⁺ strânge cele două cazuri în aceeași formulă, x* = A⁺b, așa cum inversa dă soluția unui sistem pătrat; de aceea vine după amândouă.',
        en: 'Among the solutions of an underdetermined system, when there are any, the one of minimum norm is chosen, called the normal solution. The method is that of the previous sections, applied to rows instead of columns: the reflectors are applied on the right and give the LQ factorization. The pseudoinverse A⁺ gathers the two cases in the same formula, x* = A⁺b, just as the inverse gives the solution of a square system; this is why it comes after both.',
      },
      notiuni: ['lq', 'solutie_normala', 'pseudoinversa'],
      algoritmi: [],
    },
    {
      id: 'precizia-rezultatului',
      titlu: { ro: 'Cât de precis este rezultatul', en: 'How accurate the result is' },
      text: {
        ro: 'Pentru o matrice dreptunghiulară numărul de condiționare se definește cu pseudoinversa, de aceea secțiunea vine după ea. În norma 2, gramianul AᵀA are numărul de condiționare al lui A ridicat la pătrat, deci formarea lui poate pierde de două ori mai multe cifre decât lucrul direct pe A. Când coloanele lui A sunt liniar independente, procedura Gram-Schmidt dă tot o factorizare QR, dar vectorii calculați pot pierde ortogonalitatea când A este rău condiționată. Stabilitatea inversă încheie secțiunea: ea spune, pentru algoritmii de bază, cât de puțin trebuie schimbate datele ca rezultatul calculat să fie rezultatul exact pentru datele schimbate.',
        en: 'For a rectangular matrix the condition number is defined with the pseudoinverse, which is why the section comes after it. In the 2-norm, the Gramian AᵀA has the condition number of A squared, so forming it can lose twice as many digits as working directly on A. When the columns of A are linearly independent, the Gram-Schmidt procedure also gives a QR factorization, but the computed vectors can lose orthogonality when A is ill conditioned. Backward stability closes the section: it says, for the basic algorithms, how little the data must be changed for the computed result to be the exact result for the changed data.',
      },
      notiuni: ['conditionare_cmmp', 'gramian', 'gram_schmidt', 'stabilitate_inversa'],
      algoritmi: [],
    },
    {
      id: 'orice-rang',
      titlu: { ro: 'Matrice de orice rang', en: 'Matrices of any rank' },
      text: {
        ro: 'Dacă rangul unei matrice A de tip m × n este mai mic decât m și decât n, nici soluția în sensul celor mai mici pătrate nu mai este unică, iar dintre toate se alege cea de normă minimă. Problema combinată cere deodată un reziduu mic și o soluție scurtă și are o singură soluție pentru orice matrice A. Soluția ei satisface (AᵀA + I)x = Aᵀb, adică sistemul normal cu matricea unitate adunată la gramian, de aceea vine după gramian.',
        en: 'If the rank of an m × n matrix A is smaller than both m and n, the least squares solution is no longer unique either, and the one of minimum norm is chosen among all of them. The combined problem asks at the same time for a small residual and a short solution, and has a single solution for every matrix A. Its solution satisfies (AᵀA + I)x = Aᵀb, that is, the normal equations with the identity matrix added to the Gramian, which is why it comes after the Gramian.',
      },
      notiuni: ['cmmp_general', 'problema_combinata'],
      algoritmi: [],
    },
    {
      id: 'masuratori-noi-solutii-rare',
      titlu: { ro: 'Măsurători noi și soluții rare', en: 'New measurements and sparse solutions' },
      text: {
        ro: 'Noțiunile de aici se sprijină pe gramian și pe soluția normală, de aceea încheie capitolul. Când sosește o măsurătoare nouă, iar A are coloanele liniar independente, formula Sherman-Morrison corectează soluția veche fără o nouă factorizare. Când dintre soluțiile unui sistem subdeterminat se cere una rară, cu multe componente nule, se minimizează norma 1 în locul normei 2, ceea ce dă, de regulă, o astfel de soluție. Metoda Kaczmarz cu prag moale, în care pasul se adună într-un al doilea vector, iar pragul se aplică acestuia, ajunge la o soluție de normă 1 minimă când parametrul pragului este destul de mare.',
        en: 'The notions here rest on the Gramian and on the normal solution, which is why they close the chapter. When a new measurement arrives and A has linearly independent columns, the Sherman-Morrison formula corrects the old solution without a new factorization. When a sparse solution, with many zero components, is asked for among those of an underdetermined system, the 1-norm is minimized instead of the 2-norm, which gives, as a rule, such a solution. The Kaczmarz method with soft thresholding, in which the step is added to a second vector and the threshold is applied to that vector, reaches a solution of minimum 1-norm when the parameter of the threshold is large enough.',
      },
      notiuni: ['sherman_morrison', 'solutie_rara', 'prag_moale'],
      algoritmi: [],
    },
  ],
}

export default capitol
