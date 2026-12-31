// Cursul II: produsele cu matrice, spatiul Rn, solutiile unui sistem, sistemele triunghiulare si valorile proprii.
import type { FisierCapitol } from './_forma'

const capitol: FisierCapitol = {
  curs: 'II',
  introducere: {
    ro: 'Aici încep algoritmii: întâi cum se citește un pseudocod, apoi produsele cu matrice, din care se construiesc algoritmii mai mari. Urmează ce spune o matrice A despre sistemul Ax = b, care strânge mai multe ecuații într-o singură relație: ce vectori se pot scrie ca Ax, când are A inversă și câte soluții are sistemul. La sfârșit vin sistemele triunghiulare, care se rezolvă cu o necunoscută pe rând, și valorile proprii.',
    en: 'The algorithms begin here: first how a pseudocode is read, then the products with matrices, from which larger algorithms are built. Next comes what a matrix A says about the system Ax = b, which gathers several equations into a single relation: which vectors can be written as Ax, when A has an inverse and how many solutions the system has. At the end come the triangular systems, which are solved one unknown at a time, and the eigenvalues.',
  },
  sectiuni: [
    {
      id: 'pseudocod',
      titlu: { ro: 'Cum se citește un algoritm', en: 'How to read an algorithm' },
      text: {
        ro: 'Fiecare algoritm al aplicației este scris în pseudocod și se poate urmări pas cu pas. Înaintea primului trebuie știut ce înseamnă un interval ca i = 1 : n, ce face o atribuire x ← e și ce arată culorile din animație. Pivotul, numit la culori, este elementul la care se împarte.',
        en: 'Every algorithm of the application is written in pseudocode and can be followed step by step. Before the first one, it must be known what a range such as i = 1 : n means, what an assignment x ← e does and what the colours of the animation show. The pivot, named at the colours, is the entry the algorithm divides by.',
      },
      notiuni: ['indici', 'pseudocod', 'culori'],
      algoritmi: [],
    },
    {
      id: 'produse',
      titlu: { ro: 'Produsul cu un vector și produsul a două matrice', en: 'The product with a vector and the product of two matrices' },
      text: {
        ro: 'Amândouă produsele sunt făcute din produse scalare: linia i a lui A cu vectorul x, respectiv linia i a lui A cu coloana j a lui B. Produsul Ax vine primul, pentru că AB înseamnă A înmulțită pe rând cu fiecare coloană a lui B. Cu Ax se scriu mai departe combinațiile liniare, imaginea unei matrice, sistemele și valorile proprii.',
        en: 'Both products are made of dot products: row i of A with the vector x, respectively row i of A with column j of B. The product Ax comes first, because AB means A multiplied in turn by each column of B. Linear combinations, the range of a matrix, systems and eigenvalues are written with Ax further on.',
      },
      notiuni: ['matvec', 'matmul'],
      algoritmi: ['matvec', 'matmul'],
    },
    {
      id: 'baze',
      titlu: { ro: 'Lungimi, unghiuri drepte și baze', en: 'Lengths, right angles and bases' },
      text: {
        ro: 'O bază descrie un subspațiu întreg al lui Rⁿ prin câțiva vectori: fiecare vector al subspațiului este o combinație liniară a lor, într-un singur fel. De aceea combinația liniară și independența liniară vin înaintea ei. Când vectorii bazei au norma 1 și sunt perpendiculari doi câte doi, coeficienții se citesc direct, ca produse scalare. Teorema lui Pitagora deschide secțiunea: ea arată cum se citește perpendicularitatea din lungimi.',
        en: 'A basis describes a whole subspace of Rⁿ by a few vectors: every vector of the subspace is a linear combination of them, in a single way. This is why the linear combination and linear independence come before it. When the vectors of the basis have norm 1 and are pairwise perpendicular, the coefficients are read directly, as dot products. The Pythagorean theorem opens the section: it shows how perpendicularity is read from lengths.',
      },
      notiuni: ['pitagora', 'combinatie_liniara', 'independenta_liniara', 'baza', 'ortonormali', 'complement_ortogonal'],
      algoritmi: [],
    },
    {
      id: 'imagine-rang',
      titlu: { ro: 'Ce vectori poate da o matrice', en: 'Which vectors a matrix can give' },
      text: {
        ro: 'Vectorii de forma Ax formează un subspațiu, imaginea lui A, iar vectorii pe care A îi duce în 0 formează nucleul. Din ele se citește dacă sistemul Ax = b are soluție și dacă ea este unică. O matrice pătrată este nesingulară când are inversă, adică atunci când soluția există și este unică pentru orice b; rangul, adică dimensiunea imaginii, dă răspunsul și la o matrice dreptunghiulară. Proiectorul încheie secțiunea: el duce orice vector într-un subspațiu dat.',
        en: 'The vectors of the form Ax make up a subspace, the range of A, and the vectors that A takes to 0 make up the null space. From them one reads whether the system Ax = b has a solution and whether it is unique. A square matrix is nonsingular when it has an inverse, that is, when the solution exists and is unique for every b; the rank, that is, the dimension of the range, gives the answer for a rectangular matrix as well. The projector closes the section: it takes every vector into a given subspace.',
      },
      notiuni: ['imagine_nucleu', 'identitate', 'nesingulara', 'rang', 'monica_epica', 'proiector'],
      algoritmi: [],
    },
    {
      id: 'alte-forme-ale-produsului',
      titlu: { ro: 'Alte forme ale produsului a două matrice', en: 'Other forms of the product of two matrices' },
      text: {
        ro: 'Produsul AB se poate face și pe blocuri, sau ca o sumă de produse exterioare xyᵀ; un produs exterior de vectori nenuli are rangul 1, de aceea secțiunea vine după rang. La două matrice triunghiulare în sume rămân doar termenii fără zerouri știute. La matrice oarecare buclele se pot scrie în altă ordine, cu același număr de flopi, iar operațiile din interiorul lor poartă numele din pachetul BLAS. Determinantul, numit la blocuri, este un număr asociat unei matrice pătrate, egal cu 0 exact când matricea este singulară.',
        en: 'The product AB can also be done on blocks, or as a sum of outer products xyᵀ; an outer product of nonzero vectors has rank 1, which is why the section comes after the rank. For two triangular matrices the sums keep only the terms without known zeros. For general matrices the loops can be written in another order, with the same number of flops, and the operations inside them bear the names of the BLAS package. The determinant, named at the blocks, is a number attached to a square matrix, equal to 0 exactly when the matrix is singular.',
      },
      notiuni: ['produs_triunghiulare', 'bloc', 'produs_exterior', 'blas', 'ordinea_buclelor'],
      algoritmi: [],
    },
    {
      id: 'produs-aproximat',
      titlu: { ro: 'Un produs calculat aproximativ', en: 'A product computed approximately' },
      text: {
        ro: 'Suma de produse exterioare care dă AB se poate aproxima cu media câtorva termeni ai ei, aleși la întâmplare și împărțiți fiecare la probabilitatea lui. Prima noțiune arată că media unei astfel de aproximări este chiar AB. A doua arată cum se aleg probabilitățile ca media pătratului distanței până la AB să fie cea mai mică.',
        en: 'The sum of outer products that gives AB can be approximated by the mean of a few of its terms, chosen at random and each divided by its probability. The first notion shows that the mean of such an approximation is AB itself. The second shows how to choose the probabilities so that the mean of the squared distance to AB is the smallest.',
      },
      notiuni: ['estimator_nedeplasat', 'importance_sampling'],
      algoritmi: [],
    },
    {
      id: 'solutiile-unui-sistem',
      titlu: { ro: 'Câte soluții are un sistem', en: 'How many solutions a system has' },
      text: {
        ro: 'Un sistem liniar Ax = b cere vectorul x pe care A îl duce în b. Secțiunea începe cu sistemul pătrat, apoi trece la cele cu mai multe ecuații decât necunoscute, care de regulă nu au nicio soluție, și la cele cu mai puține, care de regulă au o infinitate. Răspunsul exact, pentru orice A și b, se dă cu imaginea, nucleul și rangul, de aceea secțiunea vine după ele.',
        en: 'A linear system Ax = b asks for the vector x that A takes to b. The section begins with the square system, then goes on to those with more equations than unknowns, which usually have no solution, and to those with fewer, which usually have infinitely many. The exact answer, for any A and b, is given with the range, the null space and the rank, which is why the section comes after them.',
      },
      notiuni: ['sistem_liniar', 'sub_supradeterminat', 'existenta_unicitate'],
      algoritmi: [],
    },
    {
      id: 'sisteme-triunghiulare',
      titlu: { ro: 'Sisteme triunghiulare', en: 'Triangular systems' },
      text: {
        ro: 'Un sistem cu matrice triunghiulară se rezolvă cu o necunoscută pe rând: una dintre ecuații are o singură necunoscută, iar fiecare ecuație luată după ea aduce una nouă. LTRIS merge de sus în jos, UTRIS de jos în sus, iar UTRISb face ca UTRIS, dar se oprește la marginea benzii. Metodele directe pentru un sistem oarecare îl aduc la unul sau la două sisteme de acest fel.',
        en: 'A system with a triangular matrix is solved one unknown at a time: one of the equations has a single unknown, and each equation taken after it brings a new one. LTRIS goes from top to bottom, UTRIS from bottom to top, and UTRISb does the same as UTRIS but stops at the edge of the band. The direct methods for a general system bring it to one or two systems of this kind.',
      },
      notiuni: ['substitutie'],
      algoritmi: ['LTRIS', 'UTRIS', 'UTRISb'],
    },
    {
      id: 'inverse',
      titlu: { ro: 'Inversa unei matrice triunghiulare și a uneia perturbate', en: 'The inverse of a triangular matrix and of a perturbed one' },
      text: {
        ro: 'Coloana j a inversei lui L este soluția sistemului Lx = e_j, deci inversa unei matrice triunghiulare se calculează prin substituții. Lema lui Banach dă o condiție sub care o matrice inversabilă rămâne inversabilă după ce i se adună o perturbație și o margine pentru norma inversei noi.',
        en: 'Column j of the inverse of L is the solution of the system Lx = e_j, so the inverse of a triangular matrix is computed by substitutions. The Banach lemma gives a condition under which an invertible matrix stays invertible after a perturbation is added to it, and a bound for the norm of the new inverse.',
      },
      notiuni: ['inversa_triunghiulara', 'lema_banach'],
      algoritmi: [],
    },
    {
      id: 'valori-proprii',
      titlu: { ro: 'Direcțiile pe care o matrice le păstrează', en: 'The directions a matrix keeps' },
      text: {
        ro: 'Un vector propriu este un vector nenul pe care înmulțirea cu A îl lasă pe aceeași dreaptă, iar valoarea proprie este factorul cu care îl scalează. La o matrice superior triunghiulară valorile proprii se citesc de pe diagonală, iar vectorii proprii ies prin substituție înapoi, de aceea secțiunea vine după sistemele triunghiulare. La metodele iterative pentru sisteme, de forma x ← Bx + c, valorile proprii ale lui B spun dacă șirul calculat se apropie de soluție din orice pornire.',
        en: 'An eigenvector is a nonzero vector that multiplication by A leaves on the same line, and the eigenvalue is the factor by which it is scaled. For an upper triangular matrix the eigenvalues are read from the diagonal, and the eigenvectors come out by back substitution, which is why the section comes after the triangular systems. For the iterative methods for systems, of the form x ← Bx + c, the eigenvalues of B tell whether the computed sequence approaches the solution from any start.',
      },
      notiuni: ['valoare_proprie', 'proprii_triunghiulara'],
      algoritmi: [],
    },
  ],
}

export default capitol
