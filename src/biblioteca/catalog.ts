// Capitolele cursului, fiecare cu grupurile lui din meniu, in ordinea in care se afiseaza. O
// inregistrare isi spune capitolul si grupul prin id-urile de aici; un capitol sau un grup nou se
// adauga aici. Un grup tine de un singur capitol.
import type { Capitol, Grup } from './tipuri'

// Un capitol este un curs, cu titlul de pe prima lui pagina; algoritmii luati din cartea cursului
// stau in capitolul care le trateaza tema.
export const CAPITOLE: Capitol[] = [
  {
    id: 'elementare',
    curs: 'II',
    titlu: { ro: 'Algoritmi elementari', en: 'Elementary algorithms' },
    grupuri: [
      { id: 'baza', titlu: { ro: 'Operații de bază', en: 'Basic operations' } },
      { id: 'norme', titlu: { ro: 'Norme de vectori și de matrice', en: 'Vector and matrix norms' } },
      { id: 'triunghiulare', titlu: { ro: 'Matrice triunghiulare', en: 'Triangular matrices' } },
    ],
  },
  {
    id: 'sisteme',
    curs: 'III',
    titlu: { ro: 'Rezolvarea sistemelor de ecuații liniare', en: 'Solving systems of linear equations' },
    grupuri: [
      { id: 'eliminare', titlu: { ro: 'Eliminare gaussiană', en: 'Gaussian elimination' } },
      { id: 'factorizari', titlu: { ro: 'Factorizări LU și Cholesky', en: 'LU and Cholesky factorizations' } },
      { id: 'rezolvare', titlu: { ro: 'Rezolvarea sistemelor liniare', en: 'Solving linear systems' } },
      { id: 'inverse', titlu: { ro: 'Inversa și determinantul', en: 'Inverse and determinant' } },
      { id: 'iterative', titlu: { ro: 'Metode iterative pentru sisteme liniare', en: 'Iterative methods for linear systems' } },
    ],
  },
  {
    id: 'cmmp',
    curs: 'IV',
    titlu: { ro: 'Problema celor mai mici pătrate', en: 'The least squares problem' },
    grupuri: [
      { id: 'ortogonal', titlu: { ro: 'Transformări ortogonale: reflectori și rotații', en: 'Orthogonal transformations: reflectors and rotations' } },
      { id: 'triangularizare', titlu: { ro: 'Triangularizare ortogonală și factorizarea QR', en: 'Orthogonal triangularization and the QR factorization' } },
      { id: 'cmmp', titlu: { ro: 'Rezolvarea problemei celor mai mici pătrate (CMMP)', en: 'Solving the least squares problem' } },
    ],
  },
  {
    id: 'proprii',
    curs: 'V',
    titlu: { ro: 'Valori și vectori proprii', en: 'Eigenvalues and eigenvectors' },
    grupuri: [
      { id: 'putere', titlu: { ro: 'Metoda puterii și metoda puterii inverse', en: 'The power method and the inverse power method' } },
      { id: 'hessenberg', titlu: { ro: 'Reducerea la forma Hessenberg', en: 'Reduction to Hessenberg form' } },
      { id: 'qr_proprii', titlu: { ro: 'Algoritmul QR pentru valori proprii', en: 'The QR algorithm for eigenvalues' } },
      { id: 'simetrice', titlu: { ro: 'Valori proprii ale matricelor simetrice', en: 'Eigenvalues of symmetric matrices' } },
    ],
  },
  {
    id: 'dvs',
    curs: 'VI',
    titlu: { ro: 'Descompunerea valorilor singulare', en: 'Singular value decomposition' },
    grupuri: [
      { id: 'bidiagonal', titlu: { ro: 'Reducerea la forma bidiagonală', en: 'Reduction to bidiagonal form' } },
      { id: 'dvs', titlu: { ro: 'Descompunerea valorilor singulare (DVS)', en: 'Singular value decomposition (SVD)' } },
      { id: 'aplicatii_dvs', titlu: { ro: 'Aplicații ale DVS', en: 'Applications of the SVD' } },
    ],
  },
]

// grupurile tuturor capitolelor, in ordinea din meniu
export const GRUPURI_ALGORITMI: Grup[] = CAPITOLE.flatMap((c) => c.grupuri)
