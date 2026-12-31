// Greselile surselor al caror `scrie` nu are inca fragmentul gresit citat din sursa: unde se vad, locul din sursa si
// primele 60 de caractere din `scrie`. Lista doar scade: cand o greseala isi primeste citatul, randul ei se sterge, iar
// una noua nu se adauga aici, ci isi are citatul de la inceput. O citeste tests/greseli.test.ts; cand este goala, dispare.
export const FARA_CITAT: string[] = [
  // src/notiuni/operatii.ts
  'noțiunea norma_p | Cursul I, "Notatii" | ‖x‖₀, numărul de elemente nenule, este o seminormă.',
  // src/notiuni/ortogonal.ts
  'noțiunea lq | Cursul IV, "Sisteme liniare subdeterminate: m ≤ n" | Factorizarea LQ este A = LV, cu L de tip m × m și V de tip m',
]
