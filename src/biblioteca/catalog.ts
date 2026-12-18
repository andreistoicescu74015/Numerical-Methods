// Capitolele cursului si grupurile din meniu, in ordinea in care se afiseaza. O inregistrare isi
// spune capitolul si grupul prin id-urile de aici; un capitol sau un grup nou se adauga aici.
import type { Capitol, Grup } from './tipuri'

// un capitol este un curs; algoritmii luati din cartea cursului stau in capitolul care le trateaza tema
export const CAPITOLE: Capitol[] = [
  { id: 'elementare', curs: 'II', titlu: { ro: 'Algoritmi elementari', en: 'Elementary algorithms' } },
  { id: 'sisteme', curs: 'III', titlu: { ro: 'Sisteme de ecuații liniare', en: 'Systems of linear equations' } },
  { id: 'cmmp', curs: 'IV', titlu: { ro: 'Problema celor mai mici pătrate', en: 'The least squares problem' } },
  { id: 'proprii', curs: 'V', titlu: { ro: 'Valori și vectori proprii', en: 'Eigenvalues and eigenvectors' } },
]

export const GRUPURI_ALGORITMI: Grup[] = [
  { id: 'baza', titlu: { ro: 'Operații de bază', en: 'Basic operations' } },
  { id: 'directe', titlu: { ro: 'Sisteme liniare, metode directe', en: 'Linear systems, direct methods' } },
  { id: 'structura', titlu: { ro: 'Matrice bandă (cu structură)', en: 'Banded (structured) matrices' } },
  { id: 'iterative', titlu: { ro: 'Sisteme liniare, metode iterative', en: 'Linear systems, iterative methods' } },
  { id: 'ortogonal', titlu: { ro: 'Transformări ortogonale și CMMP', en: 'Orthogonal transformations and least squares' } },
  { id: 'proprii', titlu: { ro: 'Valori proprii', en: 'Eigenvalues' } },
]
