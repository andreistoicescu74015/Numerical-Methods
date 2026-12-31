// Greselile surselor al caror `scrie` nu are inca fragmentul gresit citat din sursa: unde se vad, locul din sursa si
// primele 60 de caractere din `scrie`. Lista doar scade: cand o greseala isi primeste citatul, randul ei se sterge, iar
// una noua nu se adauga aici, ci isi are citatul de la inceput. O citeste tests/greseli.test.ts; cand este goala, dispare.
export const FARA_CITAT: string[] = [
  // src/notiuni/notatii.ts
  'noțiunea banda | Cursul I, "Notatii" | O matrice bandă de lățime (p, q) are B(i, j) = 0 pentru oric',
  'noțiunea banda | Cursul I, "Notatii" | O matrice G se numește tridiagonală dacă T(i, j) = 0 pentru ',
  'noțiunea banda | Seminarul 1, secțiunea 1.1.2 | O matrice bandă de lățime (p, q) are B(i, j) = 0 pentru oric',
  'noțiunea banda | Cartea cursului, Teorema 2.9 | În demonstrație, după pasul 1 matricea A este inferior triun',
  'noțiunea pozitiv_definita | Cartea cursului, secțiunea 1.8 | Pentru A = [1 2; 2 1], xᵀAx = x_1² − 4x_1x_2 + x_2².',
  // src/notiuni/structura.ts
  'noțiunea transpusa_conjugata | Cursul V, "Matrici normale - proprietati" | La o matrice hermitică elementele simetrice față de diagonal',
  'noțiunea matrice_structurata | Cursul III, "Aplicatie -soarecele si labirintul" | Matricea sistemului, de ordin 10, este foarte rară.',
  'noțiunea unitate_plus_rang1 | Seminarul 2, Problema 2.7 | Rezolvarea sistemului (I + uvᵀ)x = b necesită aproximativ 4n',
  'noțiunea unitate_plus_rang1 | Seminarul 2, Problema 2.7 | La calculul inversei, după X(i, j) = −αu_i se ia X(j, j) = 1',
  // src/notiuni/virgula_mobila.ts
  'noțiunea virgula_mobila | Cursul I, "Reprezentarea numerelor pe 32 de biti (2, 24, 8)" | Primul bit al exponentului este bitul lui de semn: e = 10000',
  'noțiunea virgula_mobila | Cursul I, "Reprezentarea numerelor pe 32 de biti (2, 24, 8)" | Cea mai mică valoare reprezentată este 2⁻¹²⁶, iar cea mai ma',
  'noțiunea virgula_mobila | Cartea cursului, secțiunea 0.1 | În dublă precizie exponentul are p = 10 biți și un bit supli',
  'noțiunea precizia_masinii | Cursul I, "Reprezentarea numerelor" | Precizia mașinii este cel mai mic ε cu fl(1 + ε) > 1, iar pe',
  // src/notiuni/operatii.ts
  'noțiunea norma_p | Cursul I, "Notatii" | ‖x‖₀, numărul de elemente nenule, este o seminormă.',
  'noțiunea norma_p | Cursul II, "Spatiul vectorial Rⁿ" | O normă este o funcție cu ‖x‖ ≥ 0, ‖αx‖ = |α| ‖x‖ și ‖x + y‖',
  'noțiunea urma | Seminarul 1, Problema 1.1 | A și B sunt din R^(mn×n), iar produsul lor scalar este suma ',
  // src/notiuni/spatii.ts
  'noțiunea independenta_liniara | Cursul II, "Spatiul vectorial Rⁿ" | Vectorii u_1, ..., u_p sunt liniar independenți dacă nu exis',
  'noțiunea imagine_nucleu | Cursul II, "Matrice in R^(m×n)" | Ker A = {x ∈ Rˣ : Ax = 0}.',
  // src/notiuni/sisteme.ts
  'noțiunea pivot | Cursul III, "Rezolvarea sistemelor liniare - exemplu 2" | Soluția exactă are x_2 = 0.999990...',
  'noțiunea conditionare | Cursul III, "Conditionarea sistemelor liniare" | ‖Δx‖/‖x‖ ≤ κ(A)(‖ΔA‖/‖A‖ + ‖Δb‖/‖b‖), fără nicio condiție as',
  'noțiunea conditionare | Cursul III, "Conditionarea sistemelor liniare" | În norma euclidiană, κ(A) = 1 dacă și numai dacă A este orto',
  'noțiunea conditionare | Cartea cursului, secțiunea 2.7 | κ_2(A) = 1 dacă și numai dacă A este ortogonală.',
  'noțiunea conditionare | Cartea cursului, secțiunea 2.7 | În marginea erorii după reziduu, ‖A⁻¹r‖/‖A⁻¹b‖ ≤ ‖A⁻¹‖ ‖r‖/‖',
  'noțiunea determinant | Cartea cursului, Exemplul 2.1 | Pentru T superior triunghiulară, cu 1 pe diagonală și −1 dea',
  'noțiunea lema_banach | Cursul II, "Tema - Banach inversion lemma" | Dacă ‖A⁻¹E‖ < 1, atunci ‖(A + E)⁻¹‖ este cel mult ‖A⁻¹‖ / (1',
  'noțiunea sherman_morrison | Cursul IV, "Cmmp recursiv - filtru Kalman" | Formula Sherman-Morisson.',
  'noțiunea sherman_morrison | Cursul IV, "Cmmp recursiv - filtru Kalman cont." | Din AᵀAz = u rezultă z = (AᵀA)⁻¹Aᵀu.',
  // src/notiuni/factorizari.ts
  'noțiunea factorizare | Cursul III, "Factorizari LU rezultate din eliminarea gaussiana" | L = I_n plus suma după i = 1 : n − 1 a termenilor m_k e_kᵀ.',
  'noțiunea bordare | Cursul III, "Cholesky pentru matrici cu structura - I" | Pentru L inferior triunghiulară cu 1 pe diagonală, ‖L‖ = 1 ș',
  // src/notiuni/iterative.ts
  'noțiunea eroare_iteratie | Cursul III, "Metoda Jacobi" | x* = D⁻¹Nx + D⁻¹b, iar x⁽ᵏ⁺¹⁾ − x* = (D⁻¹N)ᵏ(x⁽⁰⁾ − x*).',
  'noțiunea convergenta_liniara | Cursul III, "Metoda Kaczmarz" | Metoda converge întotdeauna liniar, ‖x⁽ᵏ⁾ − x*‖² ≤ (1 − λ_mi',
  // src/notiuni/ortogonal.ts
  'noțiunea reflector | Cursul IV, "Transformari ortogonale - reflectori" | Cu u_1 = x + ‖x‖e_1, reflectorul dă U_1x = ‖x‖e_1.',
  'noțiunea reflector | Cursul IV, "Transformari ortogonale - reflectori" | Cu x̃ partea x(k : m) a lui x și u_k = x̃ + ‖x̃‖e_k, reflect',
  'noțiunea qr | Cursul IV, "Triangularizare ortogonala - exemplu 2" | Pentru A = [R; C], cu R superior triunghiulară de ordin n, n',
  'noțiunea rotatie | Cartea cursului, secțiunea 3.3 | Triangularizarea cu rotații face de două ori mai multe opera',
  'noțiunea baze_qr | Seminarul 3, secțiunea 3.1 | Că Q′ și Q″ dau baze ortonormale pentru Im A și Ker Aᵀ se de',
  'noțiunea lq | Cursul IV, "Sisteme liniare subdeterminate: m ≤ n" | Factorizarea LQ este A = LV, cu L de tip m × m și V de tip m',
  'noțiunea solutie_normala | Cursul IV, "Rezolvarea problemei CMMP: m ≤ n" | Problema găsirii soluției normale are soluție unică dacă și ',
  'noțiunea solutie_normala | Seminarul 3, Problema 3.11 | Se cere o interpretare geometrică a ecuației aᵀx = γ pentru ',
  'noțiunea pseudoinversa | Cursul I, "Aplicatii - descompunerea valorilor singulare" | Pentru rang întreg pe linii, A⁺ = (AᵀA)⁻¹Aᵀ.',
  'noțiunea pseudoinversa | Cursul IV, "Patru metode de a rezolva cmmp - recapitulare" | A⁺ lasă pe loc orice vector din Im A: A⁺Ax = x.',
  'noțiunea pseudoinversa | Cartea cursului, secțiunea 3.7 | Pentru A monică, I − AA⁺ este proiectorul ortogonal pe compl',
  'noțiunea gramian | Cursul IV, "Legatura intre factorizarea QR si Cholesky" | R′ din factorizarea QR a lui A coincide cu factorul Cholesky',
  'noțiunea gramian | Cursul IV, "Legatura intre factorizarea QR si Cholesky" | AᵀA este rău condiționată, pentru că cere ridicarea la pătra',
  'noțiunea cmmp_general | Cursul IV, "Triangularizarea ortogonala completa" | Pentru descompunerea valorilor singulare trimite la cursul X',
  'noțiunea solutie_rara | Cursul I, "Aplicatie CMMP 4 - reconstructie tomografica" | Minimul lui ‖x‖_α cu Ax = b este o problemă de cele mai mici',
  'noțiunea solutie_rara | Cursul IV, "Aplicatie CMMP - 5" | Minimul lui ‖x‖_α cu Ax = b este o problemă de cele mai mici',
  'noțiunea solutie_rara | Cursul IV, "Compressed sensing cont." | Minimul normei 1 cu restricția Ax = b se numește lasso.',
  'noțiunea problema_combinata | Seminarul 3, Problema 3.12 | f(x) se scrie ca o singură sumă după i = 1 : m, care adună ș',
  // src/notiuni/schur.ts
  'noțiunea forma_schur | Cursul V, "Forma Schur complexa" | Primul pas al demonstrației dă S_1 = QᴴAQ = [λ_1 S_11⁽¹⁾; 0 ',
  'noțiunea forma_schur | Cursul V, "Forma Schur complexa" | Triangularizarea produce matricea S după n pași.',
  'noțiunea forma_schur | Cursul V, "Exemplu - forma Schur reala" | Spectrul blocului [1 √2; √2 1] este {1 + √2, √2 − 1}.',
  'noțiunea forma_schur | Cursul V, "Exemplu - forma Schur reala" | Pentru λ̃_1 = 1 + √2, vectorul propriu normat este x̃_1 = (1',
  'noțiunea forma_schur | Cursul V, "Exemplu - forma Schur reala" | S = Q_2ᵀA_1Q_2 = diag(1, 1 + √2, 1 − √2).',
  // src/notiuni/algoritm_qr.ts
  'noțiunea qr_metoda_puterii | Cursul V, "Algoritm QR cu deplasare explicita" | Alegerea μ_k = h_nn⁽ᵏ⁾ garantează o rată excelentă de conver',
  'noțiunea element_neglijabil | Cursul V, "Algoritm QR pentru matrici reale" | Când se anulează un element subdiagonal neglijabil are loc o',
  'noțiunea pas_dublu | Cursul V, "Strategia pasilor dubli - schema de calcul" | M = Q̂R̂, cu Q̂ = Q_kQ_(k+1) și R̂ = R_kR_(k+1). La fel scri',
  'noțiunea pas_dublu | Cursul V, "Ideea algoritmului QR cu deplasare implicita" | Pasul dublu dă H_(k+2) = Q_kᵀH_kQ_k.',
  'noțiunea pas_dublu_implicit | Cursul V, "Pas dublu QR cu deplasare implicita pentru matrici reale" | Dacă H_k este ireductibilă, rezultatul pasului implicit va f',
  'noțiunea monitorizare_structurala | Cursul V, "Algoritm QR pentru matrici reale" | Pasul QR aplicat lui H_22 schimbă blocul H_12 în H_12Q_12.',
  'noțiunea monitorizare_structurala | Cursul V, "Algoritmul QR simetric pentru matrici reale simetrice" | La algoritmul QR simetric, T_33 de ordin q este diagonală, a',
  'noțiunea bloc_2x2 | Seminarul 4, Problema 4.7 | Vectorii proprii ai matricei simetrice [α γ; γ β] se calcule',
  'noțiunea bloc_2x2 | Seminarul 4, Problema 4.7 | Dacă γ = 0, atunci λ_1 = α și λ_2 = β.',
  // src/notiuni/algoritm_qr_simetric.ts
  'noțiunea deplasare_wilkinson | Cursul V, "Algoritmul QR cu deplasare explicita" | Deplasarea Wilkinson se calculează economic cu α = (f_(n−1) ',
  'noțiunea deplasare_wilkinson | Cursul V, "Algoritmul QR cu deplasare explicita" | Pentru deplasările μ = f_n și Wilkinson, în partea finală a ',
  'noțiunea pas_qr_simetric | Cursul V, "Un pas QR simetric cu deplasare implicita" | Dacă vectorul g are toate elementele nenule, atunci deplasar',
  // src/notiuni/pseudocod.ts
  'noțiunea complexitate | Cursul I, "Complexitatea algoritmilor" | Un algoritm de tip NP are complexitate nepolinomială.',
  'noțiunea complexitate | Cursul I, "Complexitatea algoritmilor" | Căutarea unui număr într-o listă neordonată este un exemplu ',
  'noțiunea blas | Seminarul 1, secțiunea 1.3 | La actualizările de rang k și 2k, matricea simetrică C este ',
  // src/greseli.ts
  'fără loc | Cursul I, "Aplicatia 2 - valorile proprii ale unei matrici" | Pentru o matrice A de ordin 3, (A − λ²I₂)c = 0.',
  'fără loc | Cursul I, "Aplicatia 3 - valorile proprii ale unei matrici cont." | eˣ = 1 + x + x² + ..., de unde e^(At) = I + At + A²t² + ...',
  'fără loc | Cursul I, "Aplicatia 3 - valorile proprii ale unei matrici cont." | Pentru λ = α + jβ, e^(λt) = e^(αt)(cos β + j sin β).',
  'fără loc | Cursul I, "Aplicatia 3 - valorile proprii ale unei matrici cont." | e^(αt) tinde la 0 când t crește dacă și numai dacă α ≤ 0.',
  'fără loc | Cursul IV, "Regresie & Predictie cont." | Populația planetei prezisă pentru 1990 este de 5.32 milioane',
  'fără loc | Cursul IV, "Compressed sensing" | Shanon, Candez.',
  'fără loc | Seminarul 2, Problema 2.5 | Pentru un sistem de ordin 2n, algoritmul GPP necesită ≈ (2n)',
  'fără loc | Seminarul 3, Problema 3.13 | Reflectorul dat de vectorul u este I₂ − 2uuᵀ/‖u‖.',
  'fără loc | Cartea cursului, Problema 1.15 | Produsul C = AB a două matrice bandă, de lățimi p și q, poat',
]
