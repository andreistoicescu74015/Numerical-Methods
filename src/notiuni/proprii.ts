import type { GrupNotiuni } from './_tipuri'

const grup: GrupNotiuni = {
  id: 'proprii',
  ordine: 70,
  titlu: { ro: 'Valori proprii', en: 'Eigenvalues' },
  notiuni: [
    {
      id: 'valoare_proprie',
      grup: 'proprii',
      titlu: { ro: 'Valori și vectori proprii', en: 'Eigenvalues and eigenvectors' },
      text: {
        ro: 'v ≠ 0 este vector propriu al lui A cu valoarea proprie λ dacă Av = λv: înmulțirea cu A îl lasă pe aceeași dreaptă, doar îl scalează cu λ (îl întoarce dacă λ < 0, îl anulează dacă λ = 0). O matrice n × n are n valori proprii, posibil complexe sau repetate; pentru matrice simetrice ele sunt reale și există n vectori proprii ortogonali. λ₁ este dominantă dacă |λ₁| > |λ₂| ≥ ... .',
        en: 'v ≠ 0 is an eigenvector of A with eigenvalue λ when Av = λv: multiplying by A keeps it on the same line and only scales it by λ (flips it when λ < 0, annihilates it when λ = 0). An n × n matrix has n eigenvalues, possibly complex or repeated; for symmetric matrices they are real and there are n orthogonal eigenvectors. λ₁ is dominant when |λ₁| > |λ₂| ≥ ... .',
      },
      formula: 'Av = \\lambda v, \\quad v \\neq 0',
    },
    {
      id: 'metoda_puterii',
      grup: 'proprii',
      titlu: { ro: 'Metoda puterii', en: 'The power method' },
      text: {
        ro: 'Ipotezele din curs: A are o valoare proprie dominantă, |λ₁| > |λ₂| ≥ ... ≥ |λₙ|, vectorii ei proprii formează o bază, iar vectorul de pornire y are o componentă pe direcția vectorului propriu dominant (un vector ales aleator o are aproape sigur). Se repetă y ← Ay / ‖Ay‖: componenta pe direcția dominantă crește cel mai repede, așa că y se aliniază cu vectorul propriu dominant, cu rata |λ₂/λ₁| pe iterație. Algoritmul dă vectorul propriu; valoarea proprie se obține apoi din câtul Rayleigh λ = yᵀAy (y având norma 1), pe care cursul îl folosește ca deplasare în metoda puterii inverse (MPI). Oprirea se face când direcția nu se mai schimbă: |1 - |zᵀy|| sub toleranță. Fiecare iterație costă cât un produs matrice-vector, aproximativ 2n² flopi.',
        en: 'The hypotheses of the course: A has a dominant eigenvalue, |λ₁| > |λ₂| ≥ ... ≥ |λₙ|, its eigenvectors form a basis, and the starting vector y has a component along the dominant eigenvector (a vector chosen at random almost surely has one). Repeat y ← Ay / ‖Ay‖: the component along the dominant direction grows fastest, so y lines up with the dominant eigenvector, at rate |λ₂/λ₁| per iteration. The algorithm gives the eigenvector; the eigenvalue is then obtained from the Rayleigh quotient λ = yᵀAy (y having norm 1), which the course uses as the shift in the inverse power method (MPI). You stop when the direction no longer changes: |1 - |zᵀy|| below the tolerance. Each iteration costs one matrix-vector product, about 2n² flops.',
      },
      formula: 'y \\leftarrow \\frac{Ay}{\\|Ay\\|}, \\qquad \\lambda \\approx y^T A y',
    },
  ],
}

export default grup
