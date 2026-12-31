import { EXEMPLUL } from './_sursa'
import type { GrupNotiuni } from './_tipuri'

const grup: GrupNotiuni = {
  id: 'aplicatii_dvs',
  ordine: 78,
  titlu: { ro: 'Aplicații ale DVS', en: 'Applications of the SVD' },
  notiuni: [
    {
      id: 'aproximare_rang_k',
      grup: 'aplicatii_dvs',
      titlu: { ro: 'Aproximarea de rang mic', en: 'Low rank approximation' },
      text: {
        ro: 'Fie r rangul lui A și k < r. Trunchierea sumei DVS după primii k termeni dă matricea A_k = σ_1u_1v_1ᵀ + ... + σ_ku_kv_kᵀ, de rang k. Teorema de aproximare spune că nicio matrice de rang k nu este mai aproape de A decât A_k, nici în norma spectrală, nici în norma Frobenius: în norma spectrală eroarea este prima valoare singulară lăsată deoparte, ‖A − A_k‖₂ = σ_(k+1), iar în norma Frobenius este √(σ_(k+1)² + ... + σ_r²). Altfel spus, σ_(k+1) este distanța, în norma spectrală, de la A la mulțimea matricelor de rang k. În norma Frobenius, A_k este singura matrice de rang k cu această eroare dacă σ_k > σ_(k+1); în norma spectrală mai sunt și altele. Din factorii descompunerii, A_k = U(:, 1 : k) Σ(1 : k, 1 : k) V(:, 1 : k)ᵀ. Dacă valorile singulare scad repede, un k mic dă o aproximare bună, care se memorează prin k(m + n + 1) numere în loc de mn. Așa se comprimă, cu pierderi, o imagine, în care fiecare element al lui A este intensitatea unui pixel; se economisește memorie cât timp k(m + n + 1) < mn. Tot așa se citește un tabel de date: la voturile din Senatul Statelor Unite din anii 2001-2002, cu câte o linie de fiecare senator, câte o coloană de fiecare lege și elementele 1 sau −1, aproximarea de rang 2 descrie fiecare senator prin două numere, care au arătat din ce partid este și cât de des votează cu majoritatea. Teorema se numește de obicei Eckart-Young, deși Schmidt a demonstrat-o cu aproximativ 30 de ani mai devreme.',
        en: 'Let r be the rank of A and k < r. Truncating the SVD sum after the first k terms gives the matrix A_k = σ_1u_1v_1ᵀ + ... + σ_ku_kv_kᵀ, of rank k. The approximation theorem says that no matrix of rank k is closer to A than A_k, neither in the spectral norm nor in the Frobenius norm: in the spectral norm the error is the first singular value left out, ‖A − A_k‖₂ = σ_(k+1), and in the Frobenius norm it is √(σ_(k+1)² + ... + σ_r²). In other words, σ_(k+1) is the distance, in the spectral norm, from A to the set of matrices of rank k. In the Frobenius norm, A_k is the only matrix of rank k with this error if σ_k > σ_(k+1); in the spectral norm there are others too. From the factors of the decomposition, A_k = U(:, 1 : k) Σ(1 : k, 1 : k) V(:, 1 : k)ᵀ. If the singular values decrease quickly, a small k gives a good approximation, which is stored as k(m + n + 1) numbers instead of mn. This is how an image, in which every entry of A is the intensity of a pixel, is compressed, with losses; memory is saved as long as k(m + n + 1) < mn. A table of data is read in the same way: for the votes in the Senate of the United States in the years 2001-2002, with one row for each senator, one column for each law and the entries 1 or −1, the approximation of rank 2 describes each senator by two numbers, which showed the party of the senator and how often he or she votes with the majority. The theorem is usually called Eckart-Young, although Schmidt proved it about 30 years earlier.',
      },
      formula: 'A_k = \\sum_{j=1}^{k} \\sigma_j\\, u_j v_j^T, \\quad k < r, \\qquad \\min_{\\mathrm{rang}\\,X = k} \\|A - X\\|_2 = \\|A - A_k\\|_2 = \\sigma_{k+1}, \\qquad \\min_{\\mathrm{rang}\\,X = k} \\|A - X\\|_F = \\|A - A_k\\|_F = \\sqrt{\\sum_{j=k+1}^{r} \\sigma_j^2}',
      exemplu: {
        ro: 'Matricea A = [1.6 0.36 0.48; −1.2 0.48 0.64] are valorile singulare 2 și 1, cu u_1 = (0.8, −0.6) și v_1 = (1, 0, 0). Atunci A_1 = 2u_1v_1ᵀ = [1.6 0 0; −1.2 0 0], iar A − A_1 = [0 0.36 0.48; 0 0.48 0.64] are norma spectrală 1 = σ_2. O imagine de 359 × 371 de pixeli, aproximată cu k = 20, cere 20 · (359 + 371 + 1) = 14620 de numere în loc de 133189, adică 11% din memorie.',
        en: 'The matrix A = [1.6 0.36 0.48; −1.2 0.48 0.64] has the singular values 2 and 1, with u_1 = (0.8, −0.6) and v_1 = (1, 0, 0). Then A_1 = 2u_1v_1ᵀ = [1.6 0 0; −1.2 0 0], and A − A_1 = [0 0.36 0.48; 0 0.48 0.64] has the spectral norm 1 = σ_2. An image of 359 × 371 pixels, approximated with k = 20, takes 20 · (359 + 371 + 1) = 14620 numbers instead of 133189, that is 11% of the memory.',
      },
      demonstratie: [
        {
          text: {
            ro: 'De demonstrat: fie A = UΣVᵀ de tip m × n și de rang r, k < r și A_k suma primilor k termeni σ_ju_jv_jᵀ. Pentru orice matrice X de tip m × n și de rang k, ‖A − X‖₂ ≥ σ_(k+1) și ‖A − X‖_F² ≥ σ_(k+1)² + ... + σ_r², cu egalitate în amândouă pentru X = A_k.',
            en: 'To prove: let A = UΣVᵀ be of type m × n and of rank r, k < r and A_k the sum of the first k terms σ_ju_jv_jᵀ. For every matrix X of type m × n and of rank k, ‖A − X‖₂ ≥ σ_(k+1) and ‖A − X‖_F² ≥ σ_(k+1)² + ... + σ_r², with equality in both for X = A_k.',
          },
        },
        {
          text: {
            ro: 'Egalitatea pentru X = A_k se citește din descompunere: A − A_k este suma termenilor rămași, deci are valorile singulare nenule σ_(k+1), ..., σ_r, iar cele două norme se scriu cu ele.',
            en: 'The equality for X = A_k is read from the decomposition: A − A_k is the sum of the remaining terms, so its nonzero singular values are σ_(k+1), ..., σ_r, and the two norms are written with them.',
          },
          formula: 'A - A_k = \\sum_{j=k+1}^{r} \\sigma_j\\, u_j v_j^T, \\qquad \\|A - A_k\\|_2 = \\sigma_{k+1}, \\qquad \\|A - A_k\\|_F^2 = \\sum_{j=k+1}^{r} \\sigma_j^2',
        },
        {
          text: {
            ro: 'Mai jos se folosește de trei ori o regulă: două subspații S și T ale lui Rⁿ, de dimensiuni a și b, au în comun un subspațiu de dimensiune c ≥ a + b − n. Motivul: o bază a părții comune se completează cu a − c vectori până la o bază a lui S și cu b − c vectori până la o bază a lui T. Cei a + b − c vectori sunt liniar independenți: dacă o combinație a lor este 0, partea ei cu vectorii adăugați pentru T este și în S, deci în partea comună, ceea ce cere ca toți coeficienții să fie 0. În Rⁿ sunt cel mult n vectori liniar independenți, deci a + b − c ≤ n.',
            en: 'A rule is used three times below: two subspaces S and T of Rⁿ, of dimensions a and b, have in common a subspace of dimension c ≥ a + b − n. The reason: a basis of the common part is completed with a − c vectors to a basis of S and with b − c vectors to a basis of T. The a + b − c vectors are linearly independent: if a combination of them is 0, its part with the vectors added for T is in S too, so in the common part, which asks all the coefficients to be 0. In Rⁿ there are at most n linearly independent vectors, so a + b − c ≤ n.',
          },
          formula: '\\dim (S \\cap T) \\ge \\dim S + \\dim T - n',
        },
        {
          text: {
            ro: 'Fie acum X de rang k oarecare. Ker X are dimensiunea n − k, iar subspațiul generat de v_1, ..., v_(k+1) are dimensiunea k + 1. Partea lor comună are deci dimensiunea cel puțin (n − k) + (k + 1) − n = 1 și conține un vector z de normă 1.',
            en: 'Now let X be any matrix of rank k. Ker X has dimension n − k, and the subspace generated by v_1, ..., v_(k+1) has dimension k + 1. Their common part therefore has dimension at least (n − k) + (k + 1) − n = 1 and contains a vector z of norm 1.',
          },
          formula: 'X z = 0, \\qquad z = \\sum_{i=1}^{k+1} (v_i^T z)\\, v_i, \\qquad \\sum_{i=1}^{k+1} (v_i^T z)^2 = 1',
        },
        {
          text: {
            ro: 'Pentru el (A − X)z = Az, iar Az este suma vectorilor σ_i(v_iᵀz)u_i, perpendiculari doi câte doi. Toți σ_i din sumă sunt cel puțin σ_(k+1), deci A − X lungește vectorul z de cel puțin σ_(k+1) ori: prima inegalitate este demonstrată.',
            en: 'For it (A − X)z = Az, and Az is the sum of the vectors σ_i(v_iᵀz)u_i, perpendicular two by two. All the σ_i in the sum are at least σ_(k+1), so A − X stretches the vector z at least σ_(k+1) times: the first inequality is proved.',
          },
          formula: '\\|A - X\\|_2^2 \\ge \\|(A - X) z\\|^2 = \\|A z\\|^2 = \\sum_{i=1}^{k+1} \\sigma_i^2 (v_i^T z)^2 \\ge \\sigma_{k+1}^2',
        },
        {
          text: {
            ro: 'Pentru norma Frobenius se compară, una câte una, valorile singulare ale lui A și cele ale lui B = A − X, notate τ_1, τ_2, ..., tot în ordine descrescătoare. Fie j între 1 și r − k. Se iau trei subspații: Ker X, de dimensiune n − k, cel generat de v_1, ..., v_(j+k), de dimensiune j + k, și cel generat de vectorii singulari la dreapta ai lui B cu indicii j, ..., n, de dimensiune n − j + 1. Primele două au în comun un subspațiu de dimensiune cel puțin j, iar acesta are în comun cu al treilea un subspațiu de dimensiune cel puțin 1, deci un vector z de normă 1.',
            en: 'For the Frobenius norm the singular values of A are compared, one by one, with those of B = A − X, written τ_1, τ_2, ..., in decreasing order too. Let j be between 1 and r − k. Three subspaces are taken: Ker X, of dimension n − k, the one generated by v_1, ..., v_(j+k), of dimension j + k, and the one generated by the right singular vectors of B with the indices j, ..., n, of dimension n − j + 1. The first two have in common a subspace of dimension at least j, and this one has in common with the third a subspace of dimension at least 1, hence a vector z of norm 1.',
          },
          formula: '(n - k) + (j + k) - n = j, \\qquad j + (n - j + 1) - n = 1',
        },
        {
          text: {
            ro: 'Ca mai sus, Az = Bz. Pe al doilea subspațiu A lungește de cel puțin σ_(j+k) ori, iar pe al treilea B lungește de cel mult τ_j ori, deci σ_(j+k) ≤ τ_j. Se ridică la pătrat și se adună după j.',
            en: 'As above, Az = Bz. On the second subspace A stretches at least σ_(j+k) times, and on the third one B stretches at most τ_j times, so σ_(j+k) ≤ τ_j. One squares and adds over j.',
          },
          formula: '\\sigma_{j+k} \\le \\|A z\\| = \\|B z\\| \\le \\tau_j, \\qquad \\|A - X\\|_F^2 \\ge \\sum_{j=1}^{r-k} \\tau_j^2 \\ge \\sum_{j=1}^{r-k} \\sigma_{j+k}^2 = \\sum_{i=k+1}^{r} \\sigma_i^2',
        },
      ],
      greseli: [
        {
          loc: { doc: 'slide', curs: 'VI', titlu: 'Istoric - DVS' },
          scrie: {
            ro: '"Eckhart-Young".',
            en: '"Eckhart-Young".',
          },
          corect: {
            ro: 'Eckart-Young, după Carl Eckart și Gale Young.',
            en: 'Eckart-Young, after Carl Eckart and Gale Young.',
          },
        },
        {
          loc: { doc: 'slide', curs: 'VI', titlu: 'Aplicatia I - compresia imaginilor' },
          scrie: {
            ro: '"B = U(:, 1 : 20) S(1 : 20, 1 : 20) V(:, 1 : 20)". Transpunerea lipsește și la 200 de componente, și în codul Matlab pentru imaginea cu tigrul.',
            en: '"B = U(:, 1 : 20) S(1 : 20, 1 : 20) V(:, 1 : 20)". The transpose is also missing for 200 components and in the Matlab code for the image of the tiger.',
          },
          corect: {
            ro: 'Ultimul factor se transpune: V(:, 1 : 20)ᵀ. Altfel S(1 : 20, 1 : 20) are 20 de coloane, iar V(:, 1 : 20) are 371 de linii, deci produsul nu este definit.',
            en: 'The last factor is transposed: V(:, 1 : 20)ᵀ. Otherwise S(1 : 20, 1 : 20) has 20 columns and V(:, 1 : 20) has 371 rows, so the product is not defined.',
          },
        },
        {
          loc: { doc: 'slide', curs: 'VI', titlu: 'Aplicatia I - compresia imaginilor' },
          scrie: {
            ro: '"Putem recupera o imagine fidela cu doar 200 de componente principale, in loc de 359, cat are imaginea originala (i.e. 50% informatie din imaginea originala)".',
            en: '"Putem recupera o imagine fidela cu doar 200 de componente principale, in loc de 359, cat are imaginea originala (i.e. 50% informatie din imaginea originala)" (a faithful image can be recovered with only 200 principal components instead of the 359 of the original image, i.e. 50% of the information in it).',
          },
          corect: {
            ro: '200 din 359 înseamnă 56% dintre componente, iar memorarea lor cere mai mult loc decât imaginea: 200 · (359 + 371 + 1) = 146200 > 133189. Se economisește memorie doar pentru k ≤ 182.',
            en: '200 of 359 means 56% of the components, and storing them takes more room than the image: 200 · (359 + 371 + 1) = 146200 > 133189. Memory is saved only for k ≤ 182.',
          },
        },
        {
          loc: { doc: 'slide', curs: 'VI', titlu: 'Aplicatia I - compresie Lena' },
          scrie: {
            ro: '"putem recupera o imagine fidela cu doar 30 de componente principale (20% din datele imaginii originale)".',
            en: '"putem recupera o imagine fidela cu doar 30 de componente principale (20% din datele imaginii originale)" (a faithful image can be recovered with only 30 principal components, 20% of the data of the original image).',
          },
          corect: {
            ro: 'Înseamnă 10%: 30 · (600 + 600 + 1) = 36030 din 360000 de numere.',
            en: 'They mean 10%: 30 · (600 + 600 + 1) = 36030 out of 360000 numbers.',
          },
        },
        {
          loc: { doc: 'carte', loc: 'Teorema 5.15' },
          scrie: {
            ro: '"Mai mult A_k este unica matrice de rang k pentru care acest minim este atins".',
            en: '"Mai mult A_k este unica matrice de rang k pentru care acest minim este atins" (moreover, A_k is the only matrix of rank k for which this minimum is reached).',
          },
          corect: {
            ro: 'În norma Frobenius, cea din teoremă, este singura exact când σ_k > σ_(k+1). Pentru A = I_2 și k = 1, și diag(1, 0), și diag(0, 1) au eroarea 1.',
            en: 'In the Frobenius norm, the one of the theorem, it is the only one exactly when σ_k > σ_(k+1). For A = I_2 and k = 1, both diag(1, 0) and diag(0, 1) have the error 1.',
          },
        },
        {
          loc: { doc: 'carte', loc: 'Teorema 5.15' },
          scrie: {
            ro: '"Σ = UAVᴴ".',
            en: '"Σ = UAVᴴ".',
          },
          corect: {
            ro: 'Este Σ = UᴴAV, adică A = UΣVᴴ; altfel A_k nu s-ar scrie cu coloanele lui U și V.',
            en: 'It is Σ = UᴴAV, that is A = UΣVᴴ; otherwise A_k could not be written with the columns of U and V.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'VI', titlu: 'Aplicatiile DVS - rangul numeric' },
        { doc: 'slide', curs: 'VI', titlu: 'Istoric - DVS', pentru: { ro: 'Numele teoremei', en: 'The name of the theorem' } },
        { doc: 'slide', curs: 'VI', titlu: 'Aplicatia I - compresia semnalelor' },
        { doc: 'slide', curs: 'VI', titlu: 'Aplicatia I - compresia imaginilor' },
        { doc: 'slide', curs: 'VI', titlu: 'Aplicatia I - codul Matlab pt. compresie tigru' },
        { doc: 'slide', curs: 'VI', titlu: 'Aplicatia III - votul parlamentarilor' },
        { doc: 'slide', curs: 'I', titlu: 'Aplicatia DVS 1 - descompunerea valorilor singulare' },
        { doc: 'carte', loc: 'Teorema 5.14' },
        { doc: 'carte', loc: 'Teorema 5.15' },
        { doc: 'laborator', nr: 6, loc: 'relația (6.11)' },
        { doc: 'slide', curs: 'VI', titlu: 'DVS', pentru: EXEMPLUL },
      ],
      cere: ['suma_rang1_dvs', 'norme_dvs', 'rang', 'dvs', 'vectori_singulari', 'imagine_nucleu', 'baza'],
    },
    {
      id: 'procent_informatie',
      grup: 'aplicatii_dvs',
      titlu: { ro: 'Procentul cumulat al valorilor singulare', en: 'The cumulative share of the singular values' },
      text: {
        ro: 'Pentru a alege câți termeni se păstrează într-o aproximare de rang mic, se desenează două curbe: valorile singulare, pe scară logaritmică, și raportul dintre suma primelor p valori singulare și suma tuturor, numit procent de informație. Se poate fixa un prag, de exemplu 90%, și se ia cel mai mic p pentru care raportul îl atinge. Raportul este o regulă practică, nu o măsură a erorii: eroarea aproximării A_p, de rang p, în norma Frobenius depinde de pătratele valorilor singulare, ‖A − A_p‖_F² / ‖A‖_F² = (σ_(p+1)² + ... + σ_r²) / (σ_1² + ... + σ_r²). Raportul calculat cu pătratele valorilor singulare este cel puțin cât cel calculat cu valorile singulare, deci același prag se atinge cu cel mult tot atâția termeni. Curba se folosește la compresia imaginilor și la alegerea numărului de componente în analiza componentelor principale (PCA). Acolo, dacă X este matricea datelor, raportul scris cu valorile proprii λ_i = σ_i² ale matricei XᵀX este cel cu pătrate.',
        en: 'To choose how many terms are kept in a low rank approximation, two curves are drawn: the singular values, on a logarithmic scale, and the ratio of the sum of the first p singular values to the sum of all of them, called the percentage of information. A threshold can be fixed, for example 90%, and the smallest p for which the ratio reaches it is taken. The ratio is a rule of thumb, not a measure of the error: the error of the approximation A_p, of rank p, in the Frobenius norm depends on the squares of the singular values, ‖A − A_p‖_F² / ‖A‖_F² = (σ_(p+1)² + ... + σ_r²) / (σ_1² + ... + σ_r²). The ratio computed with the squares of the singular values is at least as large as the one computed with the singular values, so the same threshold is reached with at most as many terms. The curve is used for image compression and for choosing the number of components in principal component analysis (PCA). There, if X is the data matrix, the ratio written with the eigenvalues λ_i = σ_i² of the matrix XᵀX is the one with squares.',
      },
      formula: '\\frac{\\sigma_1 + \\cdots + \\sigma_p}{\\sigma_1 + \\cdots + \\sigma_r}, \\qquad \\frac{\\|A - A_p\\|_F^2}{\\|A\\|_F^2} = \\frac{\\sigma_{p+1}^2 + \\cdots + \\sigma_r^2}{\\sigma_1^2 + \\cdots + \\sigma_r^2}',
      exemplu: {
        ro: 'Pentru valorile singulare 2, 1 și 0.4: primul termen are 2/3.4 = 59% din suma valorilor singulare și 4/5.16 = 78% din suma pătratelor; primii doi termeni au 88%, respectiv 97%. Cu pragul 90%, primul raport cere toți cei 3 termeni, iar cel cu pătrate doar 2.',
        en: 'For the singular values 2, 1 and 0.4: the first term holds 2/3.4 = 59% of the sum of the singular values and 4/5.16 = 78% of the sum of the squares; the first two terms hold 88% and 97%. With the threshold 90%, the first ratio needs all the 3 terms, and the one with squares only 2.',
      },
      sursa: [
        { doc: 'slide', curs: 'VI', titlu: 'Aplicatia I - compresie tigru' },
        { doc: 'slide', curs: 'VI', titlu: 'Aplicatia I - codul Matlab pt. compresie tigru' },
        { doc: 'slide', curs: 'VI', titlu: 'Aplicatia VII - reducerea dimensiunii datelor folosind PCA' },
      ],
      cere: ['aproximare_rang_k', 'norme_dvs', 'suma_rang1_dvs', 'componente_principale'],
    },
    {
      id: 'componente_principale_dvs',
      grup: 'aplicatii_dvs',
      titlu: { ro: 'Analiza componentelor principale cu DVS', en: 'Principal component analysis with the SVD' },
      text: {
        ro: 'Fie X matricea de tip N × n care are pe linii N date, vectori din Rⁿ din care s-a scăzut media lor. Analiza componentelor principale se citește direct din DVS a ei, X = UΣVᵀ: coloanele lui V sunt componentele principale, pentru că sunt vectorii proprii ai lui XᵀX, iar matricea tuturor scorurilor este T = XV = UΣ. Când fiecare dată se descrie doar prin primele r scoruri, cu r mai mic decât rangul lui X, se păstrează primele r coloane ale lui T: T_r = XV_r = U_rΣ_r, de tip N × r, unde U_r și V_r au primele r coloane ale lui U și V, iar Σ_r = diag(σ_1, ..., σ_r). Numărul r se poate alege după procentul cumulat al valorilor singulare. După ce DVS este calculată, se folosește forma U_rΣ_r, care cere câte o înmulțire pentru un element; prin XV_r, un element este un produs scalar de lungime n. Înapoi în Rⁿ, liniile matricei T_rV_rᵀ = XV_rV_rᵀ sunt datele proiectate pe subspațiul generat de v_1, ..., v_r. Ea este aproximarea de rang r a lui X, deci proiectarea pe orice alt subspațiu de dimensiune r pierde cel puțin tot atât din suma pătratelor datelor. Matricea XᵀX nu se formează, deci nu se pierd valorile singulare foarte mici față de σ_1; aici contează doar dacă una dintre ele este printre cele păstrate. Costul depinde de forma lui X: pentru N mult mai mare decât n, calculul prin XᵀX, de ordin n, este mai ieftin decât DVS, iar pentru n mult mai mare decât N, ca la imagini cu mulți pixeli, este mult mai scump. Cu r = 2 datele se pot desena în plan. La 150 de flori de iris din trei specii, descrise prin câte patru măsurători, desenul arată o specie separată de celelalte două.',
        en: 'Let X be the matrix of type N × n whose rows are N data, vectors of Rⁿ from which their mean was subtracted. Principal component analysis is read directly from its SVD, X = UΣVᵀ: the columns of V are the principal components, because they are the eigenvectors of XᵀX, and the matrix of all the scores is T = XV = UΣ. When every datum is described only by its first r scores, with r smaller than the rank of X, the first r columns of T are kept: T_r = XV_r = U_rΣ_r, of type N × r, where U_r and V_r have the first r columns of U and V, and Σ_r = diag(σ_1, ..., σ_r). The number r can be chosen by the cumulative share of the singular values. Once the SVD is computed, the form U_rΣ_r is used, which takes one multiplication for an entry; through XV_r, an entry is a dot product of length n. Back in Rⁿ, the rows of the matrix T_rV_rᵀ = XV_rV_rᵀ are the data projected onto the subspace generated by v_1, ..., v_r. It is the rank r approximation of X, so projecting onto any other subspace of dimension r loses at least as much of the sum of the squares of the data. The matrix XᵀX is not formed, so the singular values that are very small compared with σ_1 are not lost; here this matters only if one of them is among those kept. The cost depends on the shape of X: for N much larger than n, the computation through XᵀX, of order n, is cheaper than the SVD, and for n much larger than N, as for images with many pixels, it is much more expensive. With r = 2 the data can be drawn in the plane. For 150 iris flowers of three species, described by four measurements each, the drawing shows one species separated from the other two.',
      },
      formula: 'X = U \\Sigma V^T, \\qquad T = X V = U \\Sigma, \\qquad T_r = X V_r = U_r \\Sigma_r, \\qquad T_r V_r^T = \\sum_{j=1}^{r} \\sigma_j\\, u_j v_j^T',
      exemplu: {
        ro: 'Datele (2, 2), (−2, −2), (1, −1) și (−1, 1) au media 0 și sunt liniile lui X. Valorile singulare sunt 4 și 2, cu u_1 = (1, −1, 0, 0)/√2, v_1 = (1, 1)/√2, u_2 = (0, 0, 1, −1)/√2 și v_2 = (1, −1)/√2. Cu r = 1, scorurile sunt T_1 = 4u_1 = (2√2, −2√2, 0, 0), aceleași numere ca Xv_1. Înapoi în plan, T_1v_1ᵀ = [2 2; −2 −2; 0 0; 0 0]: primele două date se păstrează exact, celelalte două devin (0, 0), iar eroarea în norma Frobenius este σ_2 = 2.',
        en: 'The data (2, 2), (−2, −2), (1, −1) and (−1, 1) have mean 0 and are the rows of X. The singular values are 4 and 2, with u_1 = (1, −1, 0, 0)/√2, v_1 = (1, 1)/√2, u_2 = (0, 0, 1, −1)/√2 and v_2 = (1, −1)/√2. With r = 1, the scores are T_1 = 4u_1 = (2√2, −2√2, 0, 0), the same numbers as Xv_1. Back in the plane, T_1v_1ᵀ = [2 2; −2 −2; 0 0; 0 0]: the first two data are kept exactly, the other two become (0, 0), and the error in the Frobenius norm is σ_2 = 2.',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'VI', titlu: 'Aplicatia VII - reducerea dimensiunii datelor folosind PCA' },
          scrie: {
            ro: '"Se poate utiliza si descompunerea valorilor proprii pentru matricea de covarianta XᵀX - acelasi rezultat", "(dar mai costisitor - trebuie calculat XᵀX)", fără nicio condiție pe N și n.',
            en: '"Se poate utiliza si descompunerea valorilor proprii pentru matricea de covarianta XᵀX - acelasi rezultat", "(dar mai costisitor - trebuie calculat XᵀX)" (the eigenvalue decomposition of the covariance matrix XᵀX can be used too, with the same result, but it is more expensive, since XᵀX has to be computed), with no condition on N and n.',
          },
          corect: {
            ro: 'Este adevărat când n este mult mai mare decât N, ca la imagini, unde n este numărul de pixeli, iar XᵀX este de ordin n. Când N este mult mai mare decât n este invers: pentru 150 de flori cu câte 4 măsurători, valorile singulare și V cer ≈ 3900 de flopi prin XᵀX, din care ≈ 3000 pentru formarea ei, și ≈ 8700 prin DVS, fără U. Scorurile XV_r costă apoi la fel pe amândouă căile.',
            en: 'It is true when n is much larger than N, as for images, where n is the number of pixels and XᵀX is of order n. When N is much larger than n it is the other way round: for 150 flowers with 4 measurements each, the singular values and V take ≈ 3900 flops through XᵀX, of which ≈ 3000 for forming it, and ≈ 8700 through the SVD, without U. The scores XV_r then cost the same both ways.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'VI', titlu: 'Aplicatia VII - reducerea dimensiunii datelor folosind PCA' },
        { doc: 'slide', curs: 'V', titlu: 'Reducerea dimensiuni datelor via PCA' },
      ],
      cere: ['componente_principale', 'valori_proprii_dvs', 'aproximare_rang_k', 'procent_informatie', 'gramian_dvs', 'dvs'],
    },
    {
      id: 'rang_numeric',
      grup: 'aplicatii_dvs',
      titlu: { ro: 'Rangul numeric', en: 'The numerical rank' },
      text: {
        ro: 'În calculul cu rotunjire valorile singulare calculate ies, aproape întotdeauna, toate nenule, deci rangul obișnuit nu mai spune nimic: o perturbație oricât de mică poate face dintr-o matrice de rang r una de rang maxim. Rangul numeric pentru o toleranță ε, notat r̃ = rang(A, ε), este cel mai mic rang al unei matrice aflate la distanță cel mult ε de A, în norma spectrală. Din teorema de aproximare, el se citește direct din valorile singulare: este numărul celor strict mai mari decât ε, adică σ_r̃ > ε ≥ σ_(r̃+1). Toleranța se alege după date: dacă matricea vine din măsurători cu un nivel cunoscut al erorilor, ε nu are sens sub acel nivel; dacă matricea se consideră exactă, se ia ε ≈ ε_M ‖A‖, cu ε_M precizia mașinii. Un salt mare între două valori singulare consecutive arată limpede rangul numeric; dacă valorile scad treptat, rezultatul depinde mult de ε.',
        en: 'In computation with rounding the computed singular values come out, almost always, all nonzero, so the ordinary rank says nothing any more: a perturbation however small can turn a matrix of rank r into one of full rank. The numerical rank for a tolerance ε, written r̃ = rang(A, ε), is the smallest rank of a matrix at distance at most ε from A, in the spectral norm. By the approximation theorem, it is read directly from the singular values: it is the number of those strictly larger than ε, that is σ_r̃ > ε ≥ σ_(r̃+1). The tolerance is chosen by the data: if the matrix comes from measurements with a known level of errors, ε makes no sense below that level; if the matrix is taken as exact, ε ≈ ε_M ‖A‖ is used, with ε_M the machine precision. A large gap between two consecutive singular values shows the numerical rank clearly; if the values decrease gradually, the result depends strongly on ε.',
      },
      formula: '\\tilde{r} = \\mathrm{rang}(A, \\epsilon) = \\min_{\\|A - X\\|_2 \\le \\epsilon} \\mathrm{rang}\\,X, \\qquad \\sigma_1 \\ge \\cdots \\ge \\sigma_{\\tilde{r}} > \\epsilon \\ge \\sigma_{\\tilde{r}+1} \\ge \\cdots \\ge \\sigma_{\\min(m, n)}',
      exemplu: {
        ro: 'O matrice A de tip 100 × 30 are valorile singulare 10, 7, 2, 0.5, 0.01, ..., 0.0001. Pentru ε = 0.1 rangul numeric este 4, deși toate cele 30 de valori singulare sunt nenule; pentru ε = 0.5 este 3, pentru că valoarea 0.5 nu este strict mai mare decât toleranța. Dacă A descrie un model y = Ax cu ‖x‖ ≤ 1, măsurat cu un zgomot de normă 0.1, ea se poate înlocui cu aproximarea ei de rang 4: termenii lăsați deoparte schimbă y cu un vector de normă cel mult 0.01.',
        en: 'A matrix A of type 100 × 30 has the singular values 10, 7, 2, 0.5, 0.01, ..., 0.0001. For ε = 0.1 the numerical rank is 4, although all the 30 singular values are nonzero; for ε = 0.5 it is 3, because the value 0.5 is not strictly larger than the tolerance. If A describes a model y = Ax with ‖x‖ ≤ 1, measured with a noise of norm 0.1, it can be replaced by its approximation of rank 4: the terms left out change y by a vector of norm at most 0.01.',
      },
      greseli: [
        {
          loc: { doc: 'laborator', nr: 6, loc: 'secțiunea 6.1.2' },
          scrie: {
            ro: '"valorile proprii calculate σ̂_i vor fi toate nenule".',
            en: '"valorile proprii calculate σ̂_i vor fi toate nenule" (the computed eigenvalues σ̂_i will all be nonzero).',
          },
          corect: {
            ro: 'Este vorba de valorile singulare calculate σ̂_i.',
            en: 'This is about the computed singular values σ̂_i.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'VI', titlu: 'Aplicatiile DVS - rangul numeric' },
        { doc: 'slide', curs: 'VI', titlu: 'Aplicatia IV - simplificare model/ comutativitate matrici' },
        { doc: 'slide', curs: 'I', titlu: 'Aplicatia DVS 2 - descompunerea valorilor singulare' },
        { doc: 'carte', loc: 'Definiția 5.6' },
        { doc: 'carte', loc: 'Corolarul 5.3' },
        { doc: 'carte', loc: 'Algoritmul 5.6' },
        { doc: 'seminar', nr: 5, loc: 'secțiunea 5.1' },
        { doc: 'seminar', nr: 5, loc: 'Problema 5.6' },
        { doc: 'laborator', nr: 6, loc: 'secțiunea 6.1.2' },
        { doc: 'slide', curs: 'VI', titlu: 'Aplicatia IV - simplificare model/ comutativitate matrici', pentru: EXEMPLUL },
      ],
      cere: ['rang', 'dvs', 'aproximare_rang_k', 'perturbatii_singulare', 'rotunjire', 'precizia_masinii'],
    },
    {
      id: 'cmmp_dvs',
      grup: 'aplicatii_dvs',
      titlu: { ro: 'Problema generală a celor mai mici pătrate prin DVS', en: 'The general least squares problem through the SVD' },
      text: {
        ro: 'Pentru o matrice A de orice formă și de orice rang r, DVS dă direct pseudosoluția normală a sistemului Ax = b, adică vectorul de normă minimă dintre cei care fac reziduul ‖b − Ax‖ minim: x* = A⁺b = (u_1ᵀb/σ_1) v_1 + ... + (u_rᵀb/σ_r) v_r. Motivul: în coordonatele d = Uᵀb și y = Vᵀx normele nu se schimbă, iar problema se desparte pe componente. Reziduul minim are norma ‖d″‖, unde d″ sunt componentele lui b pe direcțiile u_(r+1), ..., u_m. În calcul, r este rangul numeric: un termen cu σ_j foarte mic ar înmulți erorile din b cu 1/σ_j. Costul este cel al algoritmului DVS cu acumularea lui U și V; pentru sistemele de rang maxim, triangularizarea ortogonală costă mult mai puțin.',
        en: 'For a matrix A of any shape and any rank r, the SVD gives directly the normal pseudosolution of the system Ax = b, that is the vector of minimal norm among those that make the residual ‖b − Ax‖ minimal: x* = A⁺b = (u_1ᵀb/σ_1) v_1 + ... + (u_rᵀb/σ_r) v_r. The reason: in the coordinates d = Uᵀb and y = Vᵀx the norms do not change, and the problem splits by components. The minimal residual has the norm ‖d″‖, where d″ holds the components of b along the directions u_(r+1), ..., u_m. In computation, r is the numerical rank: a term with a very small σ_j would multiply the errors of b by 1/σ_j. The cost is that of the SVD algorithm with the accumulation of U and V; for systems of full rank, orthogonal triangularization costs much less.',
      },
      formula: "x^* = A^+ b = \\sum_{j=1}^{r} \\frac{u_j^T b}{\\sigma_j}\\, v_j, \\qquad \\|b - A x^*\\| = \\|d''\\|, \\quad d = U^T b = \\begin{bmatrix} d' \\\\ d'' \\end{bmatrix}",
      exemplu: {
        ro: 'Pentru A = [1 1; 1 1] și b = (2, 0): σ_1 = 2, u_1 = v_1 = (1, 1)/√2 și u_1ᵀb = √2, deci x* = (√2/2) v_1 = (1/2, 1/2). Reziduul minim este b − Ax* = (1, −1), de normă √2 = |u_2ᵀb|, cu u_2 = (1, −1)/√2.',
        en: 'For A = [1 1; 1 1] and b = (2, 0): σ_1 = 2, u_1 = v_1 = (1, 1)/√2 and u_1ᵀb = √2, hence x* = (√2/2) v_1 = (1/2, 1/2). The minimal residual is b − Ax* = (1, −1), of norm √2 = |u_2ᵀb|, with u_2 = (1, −1)/√2.',
      },
      demonstratie: [
        {
          text: {
            ro: 'De demonstrat: fie A = UΣVᵀ de tip m × n și de rang r și b din Rᵐ. Dintre vectorii x care fac ‖b − Ax‖ minimă, unul singur are norma minimă, iar el este x* = (u_1ᵀb/σ_1) v_1 + ... + (u_rᵀb/σ_r) v_r.',
            en: 'To prove: let A = UΣVᵀ be of type m × n and of rank r, and b in Rᵐ. Among the vectors x that make ‖b − Ax‖ minimal, exactly one has the minimal norm, and it is x* = (u_1ᵀb/σ_1) v_1 + ... + (u_rᵀb/σ_r) v_r.',
          },
        },
        {
          text: {
            ro: 'Fie d = Uᵀb și y = Vᵀx. Matricele U și V sunt ortogonale, deci păstrează normele: ‖y‖ = ‖x‖, iar reziduul are aceeași normă în coordonatele noi.',
            en: 'Let d = Uᵀb and y = Vᵀx. The matrices U and V are orthogonal, so they keep the norms: ‖y‖ = ‖x‖, and the residual has the same norm in the new coordinates.',
          },
          formula: '\\|b - Ax\\| = \\|U^T (b - U \\Sigma V^T x)\\| = \\|d - \\Sigma y\\|',
        },
        {
          text: {
            ro: 'Se despart primele r componente de celelalte: d = (d′, d″) și y = (y′, y″). În Σ este nenul numai blocul Σ_1 = diag(σ_1, ..., σ_r).',
            en: 'The first r components are separated from the others: d = (d′, d″) and y = (y′, y″). In Σ only the block Σ_1 = diag(σ_1, ..., σ_r) is nonzero.',
          },
          formula: "\\|b - Ax\\|^2 = \\|d' - \\Sigma_1 y'\\|^2 + \\|d''\\|^2",
        },
        {
          text: {
            ro: 'Al doilea termen nu depinde de x, iar primul se anulează numai pentru y′ = Σ_1⁻¹d′. Reziduul minim are deci norma ‖d″‖, iar y″ rămâne oarecare: de aici vin toate soluțiile problemei.',
            en: 'The second term does not depend on x, and the first vanishes only for y′ = Σ_1⁻¹d′. So the minimal residual has the norm ‖d″‖, and y″ stays arbitrary: this is where all the solutions of the problem come from.',
          },
          formula: "\\min_x \\|b - Ax\\| = \\|d''\\|",
        },
        {
          text: {
            ro: 'Dintre ele, cea de normă minimă are y″ = 0, pentru că ‖x‖² = ‖y′‖² + ‖y″‖². Înapoi în coordonatele inițiale, x* = Vy este suma din formula noțiunii; ea este unică și egală cu A⁺b.',
            en: 'Among them, the one of minimal norm has y″ = 0, because ‖x‖² = ‖y′‖² + ‖y″‖². Back in the initial coordinates, x* = Vy is the sum in the formula of the notion; it is unique and equal to A⁺b.',
          },
          formula: "x^* = V \\begin{bmatrix} \\Sigma_1^{-1} d' \\\\ 0 \\end{bmatrix} = \\sum_{j=1}^{r} \\frac{u_j^T b}{\\sigma_j}\\, v_j",
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'VI', titlu: 'Aplicatiile DVS - problema generala CMMP' },
        { doc: 'carte', loc: 'Propoziția 5.7' },
        { doc: 'carte', loc: 'Algoritmul 5.7' },
        { doc: 'seminar', nr: 5, loc: 'secțiunea 5.1' },
        { doc: 'laborator', nr: 6, loc: 'Teorema 6.3' },
      ],
      cere: ['cmmp_general', 'pseudoinversa_dvs', 'vectori_singulari', 'rang_numeric', 'solutie_normala', 'cmmp', 'dvs'],
    },
    {
      id: 'cmmp_regularizat',
      grup: 'aplicatii_dvs',
      titlu: { ro: 'Cele mai mici pătrate cu penalizarea normei soluției', en: 'Least squares with a penalty on the norm of the solution' },
      text: {
        ro: 'Problema cere minimul funcției ‖b − Ax‖² + α‖x‖², cu α > 0 dat: pe lângă reziduu se penalizează și mărimea soluției. Pentru orice matrice A și orice α > 0 minimul este unic. Cu DVS, x_α = V_1(Σ_1² + αI)⁻¹Σ_1U_1ᵀb, unde U_1 și V_1 sunt primele r = rang A coloane ale lui U și V, iar Σ_1 = diag(σ_1, ..., σ_r): în suma care dă pseudosoluția normală, fiecare factor 1/σ_i se înlocuiește cu σ_i/(σ_i² + α). Pentru valorile singulare mari față de √α factorul rămâne aproape 1/σ_i; pentru cele mici devine aproape σ_i/α, deci termenii care ar amplifica erorile sunt micșorați, nu tăiați ca la rangul numeric. Când α scade spre 0, x_α tinde la pseudosoluția normală A⁺b. Aceeași soluție satisface (AᵀA + αI)x = Aᵀb, sistemul normal cu α adăugat pe diagonală; pentru α = 1 este problema combinată. Procedeul se numește regularizare.',
        en: 'The problem asks for the minimum of the function ‖b − Ax‖² + α‖x‖², with a given α > 0: besides the residual, the size of the solution is penalized too. For every matrix A and every α > 0 the minimum is unique. With the SVD, x_α = V_1(Σ_1² + αI)⁻¹Σ_1U_1ᵀb, where U_1 and V_1 are the first r = rang A columns of U and V, and Σ_1 = diag(σ_1, ..., σ_r): in the sum that gives the normal pseudosolution, every factor 1/σ_i is replaced by σ_i/(σ_i² + α). For the singular values that are large compared with √α the factor stays close to 1/σ_i; for the small ones it becomes close to σ_i/α, so the terms that would amplify the errors are made smaller, not cut off as with the numerical rank. When α decreases toward 0, x_α tends to the normal pseudosolution A⁺b. The same solution satisfies (AᵀA + αI)x = Aᵀb, the normal equations with α added on the diagonal; for α = 1 it is the combined problem. The procedure is called regularization.',
      },
      formula: 'x_\\alpha = \\arg\\min_x \\bigl( \\|b - Ax\\|^2 + \\alpha \\|x\\|^2 \\bigr) = \\sum_{i=1}^{r} \\frac{\\sigma_i}{\\sigma_i^2 + \\alpha}\\, (u_i^T b)\\, v_i, \\qquad \\lim_{\\alpha \\to 0} x_\\alpha = A^+ b',
      exemplu: {
        ro: 'Pentru A = [1; 1] și b = (2, 4): σ_1 = √2 și x_α = 6/(2 + α). Pentru α = 1, x = 2, soluția problemei combinate; pentru α = 0.1, x ≈ 2.857; când α tinde la 0, x tinde la 3 = A⁺b, media celor două valori.',
        en: 'For A = [1; 1] and b = (2, 4): σ_1 = √2 and x_α = 6/(2 + α). For α = 1, x = 2, the solution of the combined problem; for α = 0.1, x ≈ 2.857; as α tends to 0, x tends to 3 = A⁺b, the mean of the two values.',
      },
      sursa: [
        { doc: 'seminar', nr: 5, loc: 'Problema 5.13' },
        { doc: 'seminar', nr: 3, loc: 'Problema 3.12', pentru: { ro: 'Cazul α = 1', en: 'The case α = 1' } },
      ],
      cere: ['cmmp_dvs', 'pseudoinversa_dvs', 'problema_combinata', 'rang_numeric', 'gramian'],
    },
    {
      id: 'cmmp_restrictii',
      grup: 'aplicatii_dvs',
      titlu: { ro: 'Cele mai mici pătrate cu restricții', en: 'Least squares with constraints' },
      text: {
        ro: 'Uneori soluția în sensul celor mai mici pătrate se caută doar într-o mulțime S: se cere minimul normei ‖b − Ax‖ pentru x din S. Cu DVS se rezolvă două cazuri. Primul are restricții liniare, Cx = d, cu C de tip p × n, p < n, cu liniile liniar independente. Toți vectorii care le satisfac sunt x = C⁺d + V_2z, unde V_2 are ultimele n − p coloane ale matricei V din DVS a lui C, o bază a lui Ker C, iar z este un vector oarecare cu n − p componente. Rămâne o problemă fără restricții și cu mai puține necunoscute: minimul normei ‖(b − AC⁺d) − AV_2z‖. Soluția este unică exact când Ker A și Ker C au în comun doar vectorul nul. C⁺d și o bază a lui Ker C se pot lua și din factorizarea QR a lui Cᵀ, cu mai puține operații. Al doilea caz limitează mărimea soluției: ‖x‖ ≤ γ, cu γ > 0. Dacă ‖A⁺b‖ ≤ γ, A⁺b este o soluție. Dacă nu, soluția este vectorul x_λ care minimizează ‖b − Ax‖² + λ‖x‖², pentru singurul λ > 0 cu ‖x_λ‖ = γ. Motivul: orice x are ‖b − Ax‖² + λ‖x‖² ≥ ‖b − Ax_λ‖² + λγ², deci, dacă ‖x‖ ≤ γ, reziduul lui x nu este mai scurt decât al lui x_λ. DVS a lui A dă ecuația lui λ: ‖x_λ‖² este suma pătratelor numerelor σ_j(u_jᵀb)/(σ_j² + λ), j = 1 : r, cu r rangul lui A. Când λ crește de la 0, suma scade continuu de la ‖A⁺b‖² spre 0, deci este γ² pentru un singur λ; el se află iterativ, cu DVS calculată o singură dată. La fel se tratează restricția ‖Cx − d‖ ≤ γ, unde C este acum orice matrice cu n coloane. Când coloanele ei sunt liniar independente și există x cu ‖Cx − d‖ < γ, vectorii x care satisfac restricția umplu un elipsoid. Dacă niciun minim fără restricții nu o satisface, dar există x cu ‖Cx − d‖ < γ, orice soluție verifică (AᵀA + λCᵀC)x = Aᵀb + λCᵀd, cu un λ > 0, și ‖Cx − d‖ = γ.',
        en: 'Sometimes the least squares solution is looked for only in a set S: the minimum of the norm ‖b − Ax‖ is asked for over the x in S. The SVD solves two cases. The first has linear constraints, Cx = d, with C of type p × n, p < n, with linearly independent rows. All the vectors that satisfy them are x = C⁺d + V_2z, where V_2 has the last n − p columns of the matrix V from the SVD of C, a basis of Ker C, and z is any vector with n − p components. A problem without constraints and with fewer unknowns remains: the minimum of the norm ‖(b − AC⁺d) − AV_2z‖. The solution is unique exactly when Ker A and Ker C have only the zero vector in common. C⁺d and a basis of Ker C can also be taken from the QR factorization of Cᵀ, with fewer operations. The second case limits the size of the solution: ‖x‖ ≤ γ, with γ > 0. If ‖A⁺b‖ ≤ γ, A⁺b is a solution. If not, the solution is the vector x_λ that minimizes ‖b − Ax‖² + λ‖x‖², for the only λ > 0 with ‖x_λ‖ = γ. The reason: every x has ‖b − Ax‖² + λ‖x‖² ≥ ‖b − Ax_λ‖² + λγ², so, if ‖x‖ ≤ γ, the residual of x is not shorter than that of x_λ. The SVD of A gives the equation of λ: ‖x_λ‖² is the sum of the squares of the numbers σ_j(u_jᵀb)/(σ_j² + λ), j = 1 : r, with r the rank of A. As λ increases from 0, the sum decreases continuously from ‖A⁺b‖² toward 0, so it is γ² for a single λ; this one is found iteratively, with the SVD computed only once. The constraint ‖Cx − d‖ ≤ γ, where C is now any matrix with n columns, is treated in the same way. When its columns are linearly independent and there are x with ‖Cx − d‖ < γ, the vectors x that satisfy the constraint fill an ellipsoid. If no minimum without constraints satisfies it, but there are x with ‖Cx − d‖ < γ, every solution satisfies (AᵀA + λCᵀC)x = Aᵀb + λCᵀd, with some λ > 0, and ‖Cx − d‖ = γ.',
      },
      formula: '\\min_{Cx = d} \\|b - Ax\\|: \\quad x^* = C^+ d + V_2\\, (A V_2)^+ (b - A C^+ d), \\qquad \\min_{\\|x\\| \\le \\gamma} \\|b - Ax\\|: \\quad x^* = x_\\lambda, \\quad \\sum_{j=1}^{r} \\Bigl( \\frac{\\sigma_j\\, u_j^T b}{\\sigma_j^2 + \\lambda} \\Bigr)^2 = \\gamma^2 \\quad (\\|A^+ b\\| > \\gamma)',
      exemplu: {
        ro: 'Fie A = diag(2, 1) și b = (10, 6); fără restricții, x = (5, 6) și reziduul este 0. Cu restricția x_1 + x_2 = 6, C = [1 1] și d = 6: C⁺d = (3, 3), V_2 = (1, −1)/√2 și z = √2, deci x = (4, 2), cu reziduul (2, 4). Cu restricția ‖x‖ ≤ 5: ‖(5, 6)‖ ≈ 7.81 este prea mare, iar x_λ = (20/(4 + λ), 6/(1 + λ)) are norma 5 pentru λ = 1, deci x = (4, 3), cu reziduul (2, 3), de normă ≈ 3.61. Scurtarea lui (5, 6) până la norma 5 dă (3.20, 3.84), cu un reziduu mai lung, de normă ≈ 4.20.',
        en: 'Let A = diag(2, 1) and b = (10, 6); without constraints, x = (5, 6) and the residual is 0. With the constraint x_1 + x_2 = 6, C = [1 1] and d = 6: C⁺d = (3, 3), V_2 = (1, −1)/√2 and z = √2, so x = (4, 2), with the residual (2, 4). With the constraint ‖x‖ ≤ 5: ‖(5, 6)‖ ≈ 7.81 is too large, and x_λ = (20/(4 + λ), 6/(1 + λ)) has norm 5 for λ = 1, so x = (4, 3), with the residual (2, 3), of norm ≈ 3.61. Shortening (5, 6) to norm 5 gives (3.20, 3.84), with a longer residual, of norm ≈ 4.20.',
      },
      greseli: [
        {
          loc: { doc: 'carte', loc: 'secțiunea 5.6.4' },
          scrie: {
            ro: '"Pentru date reale mulțimea X este un (hiper)elipsoid în Rⁿ", cu X = {x : ‖Bx − d‖ ≤ γ} și B oarecare; mai departe, "compactul Y", aceeași mulțime în alte coordonate.',
            en: '"Pentru date reale mulțimea X este un (hiper)elipsoid în Rⁿ" (for real data the set X is a (hyper)ellipsoid in Rⁿ), with X = {x : ‖Bx − d‖ ≤ γ} and any B; further on, "compactul Y" (the compact set Y), the same set in other coordinates.',
          },
          corect: {
            ro: 'Este un elipsoid doar când coloanele lui B sunt liniar independente și există x cu ‖Bx − d‖ < γ. Altfel poate fi nemărginită: pentru B = [1 0; 0 0], d = 0 și γ = 1 este fâșia |x_1| ≤ 1 din plan. Minimul căutat există și atunci, pentru că Ker A și Ker B sunt presupuse a avea în comun doar vectorul nul.',
            en: 'It is an ellipsoid only when the columns of B are linearly independent and there are x with ‖Bx − d‖ < γ. Otherwise it can be unbounded: for B = [1 0; 0 0], d = 0 and γ = 1 it is the strip |x_1| ≤ 1 of the plane. The minimum sought exists then too, because Ker A and Ker B are assumed to have only the zero vector in common.',
          },
        },
        {
          loc: { doc: 'carte', loc: 'relațiile (5.172)-(5.173)' },
          scrie: {
            ro: '"y_i = d̃_i/c_i, i = n − r_B + 1 : n", apoi "y_i = b̃_i/s_i, i = 1 : n − r_B".',
            en: '"y_i = d̃_i/c_i, i = n − r_B + 1 : n", then "y_i = b̃_i/s_i, i = 1 : n − r_B".',
          },
          corect: {
            ro: 'Restricția este ‖Bx − d‖ ≤ γ, iar UᵀAW = C și VᵀBW = S au pe diagonală c_i și s_i; y = W⁻¹x, b̃ = Uᵀb, d̃ = Vᵀd, iar r_A și r_B sunt rangurile lui A și B. Restricția cere s_iy_i = d̃_i, iar reziduul c_iy_i = b̃_i, deci numitorii sunt schimbați între ei: y_i = d̃_i/s_i, respectiv y_i = b̃_i/c_i, ca în relația (5.175). Aceleași notații țin până la relația (5.190).',
            en: 'The constraint is ‖Bx − d‖ ≤ γ, and UᵀAW = C and VᵀBW = S have c_i and s_i on the diagonal; y = W⁻¹x, b̃ = Uᵀb, d̃ = Vᵀd, and r_A and r_B are the ranks of A and B. The constraint asks for s_iy_i = d̃_i, and the residual for c_iy_i = b̃_i, so the denominators are swapped: y_i = d̃_i/s_i and y_i = b̃_i/c_i, in this order, as in relation (5.175). The same notation holds up to relation (5.190).',
          },
        },
        {
          loc: { doc: 'carte', loc: 'relația (5.175)' },
          scrie: {
            ro: 'Reziduul Cy* − b̃ are componentele "σ_(n−r_B+1)d̃_(n−r_B+1)", ..., "σ_(r_A)d̃_(r_A)", "b̃_(r_A+1)", ..., "b̃_m".',
            en: 'The residual Cy* − b̃ has the components "σ_(n−r_B+1)d̃_(n−r_B+1)", ..., "σ_(r_A)d̃_(r_A)", "b̃_(r_A+1)", ..., "b̃_m".',
          },
          corect: {
            ro: 'Primelor le lipsește termenul −b̃_i, iar celorlalte semnul minus: din Cy* − b̃ ies σ_id̃_i − b̃_i, cu σ_i = c_i/s_i, pentru i = n − r_B + 1 : r_A, și −b̃_i pentru i = r_A + 1 : m, unde c_i = 0.',
            en: 'The first ones lack the term −b̃_i, and the others the minus sign: Cy* − b̃ gives σ_id̃_i − b̃_i, with σ_i = c_i/s_i, for i = n − r_B + 1 : r_A, and −b̃_i for i = r_A + 1 : m, where c_i = 0.',
          },
        },
        {
          loc: { doc: 'carte', loc: 'relația (5.176)' },
          scrie: {
            ro: '"x* = W⁻¹y*".',
            en: '"x* = W⁻¹y*".',
          },
          corect: {
            ro: 'Este x* = Wy*, pentru că y = W⁻¹x; Algoritmul 5.10 are forma corectă.',
            en: 'It is x* = Wy*, because y = W⁻¹x; Algorithm 5.10 has the correct form.',
          },
        },
        {
          loc: { doc: 'carte', loc: 'relația (5.182)' },
          scrie: {
            ro: '"Σ_(i=n−r_B:r_A) |s_ib̃_i/c_i − d̃_i|²", al doilea termen al lui ν. La fel în Algoritmul 5.10.',
            en: '"Σ_(i=n−r_B:r_A) |s_ib̃_i/c_i − d̃_i|²", the second term of ν. The same in Algorithm 5.10.',
          },
          corect: {
            ro: 'Suma începe de la i = n − r_B + 1; altfel |d̃_i|² pentru i = n − r_B, unde s_i = 0, se adună de două ori.',
            en: 'The sum starts at i = n − r_B + 1; otherwise |d̃_i|² for i = n − r_B, where s_i = 0, is added twice.',
          },
        },
        {
          loc: { doc: 'carte', loc: 'relația (5.188)' },
          scrie: {
            ro: '"(CᵀC + λSᵀS) y = Sᵀb̃ + λSᵀd̃".',
            en: '"(CᵀC + λSᵀS) y = Sᵀb̃ + λSᵀd̃".',
          },
          corect: {
            ro: 'Primul termen din dreapta este Cᵀb̃: el vine din derivata lui ‖Cy − b̃‖², unde C este forma diagonală a lui A, nu matricea unei restricții.',
            en: 'The first term on the right is Cᵀb̃: it comes from the derivative of ‖Cy − b̃‖², where C is the diagonal form of A, not the matrix of a constraint.',
          },
        },
        {
          loc: { doc: 'carte', loc: 'relația (5.189)' },
          scrie: {
            ro: '"(c_ib̃_i + λs_ib̃_i)/(c_i² + λs_i²)". La fel în Algoritmul 5.10.',
            en: '"(c_ib̃_i + λs_ib̃_i)/(c_i² + λs_i²)". The same in Algorithm 5.10.',
          },
          corect: {
            ro: 'Al doilea termen al numărătorului este λs_id̃_i, din λSᵀd̃.',
            en: 'The second term of the numerator is λs_id̃_i, from λSᵀd̃.',
          },
        },
        {
          loc: { doc: 'carte', loc: 'relația (5.190)' },
          scrie: {
            ro: '"η(λ) = φ(y(λ)) − γ²".',
            en: '"η(λ) = φ(y(λ)) − γ²".',
          },
          corect: {
            ro: 'Este ψ(y(λ)) − γ²: ecuația cere ca ψ(y) = ‖Sy − d̃‖² să fie γ², pe când φ este pătratul reziduului. Suma scrisă după semnul egal este a lui ψ.',
            en: 'It is ψ(y(λ)) − γ²: the equation asks for ψ(y) = ‖Sy − d̃‖² to be γ², while φ is the square of the residual. The sum written after the equality sign is that of ψ.',
          },
        },
        {
          loc: { doc: 'carte', loc: 'relațiile (5.199)-(5.200)' },
          scrie: {
            ro: '"‖y‖² = Σ_(i=r_A+1:m) |b̃_i|²/σ_i² ≤ γ²".',
            en: '"‖y‖² = Σ_(i=r_A+1:m) |b̃_i|²/σ_i² ≤ γ²".',
          },
          corect: {
            ro: 'Aici A = UΣVᵀ, y = Vᵀx și b̃ = Uᵀb. Suma este după i = 1 : r_A, indicii valorilor singulare nenule, pentru că y_i = b̃_i/σ_i doar pentru ei; celelalte componente ale lui y sunt 0.',
            en: 'Here A = UΣVᵀ, y = Vᵀx and b̃ = Uᵀb. The sum runs over i = 1 : r_A, the indices of the nonzero singular values, because y_i = b̃_i/σ_i only for them; the other components of y are 0.',
          },
        },
        {
          loc: { doc: 'carte', loc: 'Algoritmul 5.11' },
          scrie: {
            ro: '"Dacă ρ ≥ γ² atunci" se ia vectorul y* "definit în (5.198)", din care iese x* = Vy* = A⁺b.',
            en: '"Dacă ρ ≥ γ² atunci" (if ρ ≥ γ² then) the vector y* taken is the one "definit în (5.198)" (defined in (5.198)), which gives x* = Vy* = A⁺b.',
          },
          corect: {
            ro: 'Condiția este ρ ≤ γ²: ρ este ‖A⁺b‖², iar A⁺b este soluția doar când satisface restricția. Pentru A = [2 0; 0 1; 0 0], b = (10, 6, 0) și γ = 5, ρ = 61 > 25, iar soluția este (4, 3), nu A⁺b = (5, 6).',
            en: 'The condition is ρ ≤ γ²: ρ is ‖A⁺b‖², and A⁺b is the solution only when it satisfies the constraint. For A = [2 0; 0 1; 0 0], b = (10, 6, 0) and γ = 5, ρ = 61 > 25, and the solution is (4, 3), not A⁺b = (5, 6).',
          },
        },
        {
          loc: { doc: 'carte', loc: 'Algoritmul 5.11' },
          scrie: {
            ro: 'Apelul lui este "x = CMMP_RPI(A, b, B, d, γ, tol)".',
            en: 'Its call is "x = CMMP_RPI(A, b, B, d, γ, tol)".',
          },
          corect: {
            ro: 'Acesta este apelul Algoritmului 5.10. Algoritmul 5.11 se numește CMMP_RPB, iar restricția lui, ‖x‖ ≤ γ, nu are nici B, nici d: x = CMMP_RPB(A, b, γ, tol).',
            en: 'This is the call of Algorithm 5.10. Algorithm 5.11 is named CMMP_RPB, and its constraint, ‖x‖ ≤ γ, has neither B nor d: x = CMMP_RPB(A, b, γ, tol).',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'VI', titlu: 'Aplicatiile DVS - alte probleme CMMP' },
        { doc: 'carte', loc: 'secțiunea 5.6.4' },
        { doc: 'carte', loc: 'Algoritmul 5.9' },
        { doc: 'carte', loc: 'Algoritmul 5.11' },
      ],
      cere: ['cmmp_dvs', 'cmmp_regularizat', 'pseudoinversa_dvs', 'subspatii_dvs', 'imagine_nucleu', 'baze_qr', 'monica_epica'],
    },
    {
      id: 'cmmp_totala',
      grup: 'aplicatii_dvs',
      titlu: { ro: 'Cele mai mici pătrate totale (CMMPT)', en: 'Total least squares' },
      text: {
        ro: 'În problema obișnuită a celor mai mici pătrate se presupune că doar b are erori: se caută cea mai mică perturbație r pentru care sistemul Ax = b + r are soluție. Problema celor mai mici pătrate totală (CMMPT) admite erori și în A, matrice de tip m × n cu m > n: se caută E și r pentru care (A + E)x = b + r are soluție, iar matricea [E r], formată din E și din coloana r, are norma Frobenius minimă. Matricea [A b] + [E r] are atunci în nucleu vectorul (x, −1), deci rangul ei este cel mult n; de aceea se ia DVS a lui [A b] și se renunță la ultimul termen. Perturbația este [E r] = −σ_(n+1)u_(n+1)v_(n+1)ᵀ, de normă σ_(n+1), iar soluția x = −v′/ν, unde v′ sunt primele n componente ale lui v_(n+1), iar ν ultima. Dacă σ_n(A) > σ_(n+1)([A b]), soluția există și este unică; altfel minimul poate să nu fie atins. O problemă înrudită este potrivirea unei drepte αξ + βη + γ = 0 la m puncte (ξ_i, η_i) când ambele coordonate au erori. Cu M, matricea care are liniile (ξ_i, η_i, 1), și cu z = (α, β, γ), se minimizează ‖Mz‖ cu condiția ‖z‖ = 1; minimul, σ_3(M), se atinge pentru al treilea vector singular la dreapta al lui M. Se minimizează astfel suma pătratelor valorilor αξ_i + βη_i + γ; pentru suma pătratelor distanțelor de la puncte la dreaptă, normarea este α² + β² = 1.',
        en: 'In the ordinary least squares problem only b is assumed to carry errors: one looks for the smallest perturbation r for which the system Ax = b + r has a solution. The total least squares problem (abbreviated CMMPT, after its Romanian name) admits errors in A too, a matrix of type m × n with m > n: one looks for E and r for which (A + E)x = b + r has a solution and the matrix [E r], made of E and of the column r, has minimal Frobenius norm. The matrix [A b] + [E r] then has the vector (x, −1) in its null space, so its rank is at most n; this is why the SVD of [A b] is taken and its last term is dropped. The perturbation is [E r] = −σ_(n+1)u_(n+1)v_(n+1)ᵀ, of norm σ_(n+1), and the solution is x = −v′/ν, where v′ holds the first n components of v_(n+1) and ν is the last one. If σ_n(A) > σ_(n+1)([A b]), the solution exists and is unique; otherwise the minimum may not be reached. A related problem is the fitting of a line αξ + βη + γ = 0 to m points (ξ_i, η_i) when both coordinates carry errors. With M, the matrix whose rows are (ξ_i, η_i, 1), and with z = (α, β, γ), ‖Mz‖ is minimized under the condition ‖z‖ = 1; the minimum, σ_3(M), is reached at the third right singular vector of M. What is minimized this way is the sum of the squares of the values αξ_i + βη_i + γ; for the sum of the squared distances from the points to the line, the normalization is α² + β² = 1.',
      },
      formula: "\\min_{E,\\, r} \\bigl\\| [\\, E \\;\\; r \\,] \\bigr\\|_F = \\sigma_{n+1}([\\, A \\;\\; b \\,]), \\quad v_{n+1} = \\begin{bmatrix} v' \\\\ \\nu \\end{bmatrix}, \\quad x = -\\frac{1}{\\nu}\\, v' \\qquad \\bigl(\\sigma_n(A) > \\sigma_{n+1}([\\, A \\;\\; b \\,])\\bigr), \\qquad \\min_{\\|z\\| = 1} \\|Mz\\| = \\sigma_3(M)",
      exemplu: {
        ro: 'Pentru A = [1; 2] și b = (2, 1), matricea [A b] = [1 2; 2 1] are valorile singulare 3 și 1, iar v_2 = (1, −1)/√2, deci x = 1. Perturbația este [E r] = [0.5 −0.5; −0.5 0.5], cu norma Frobenius 1 = σ_2: sistemul devine 1.5x = 1.5, de două ori. Cele mai mici pătrate obișnuite dau x = 4/5. Pentru A = [1; 0] și b = (0, 2) condiția nu este îndeplinită, σ_1(A) = σ_2([A b]) = 1: v_2 = (1, 0) are ultima componentă 0, iar perturbația de normă 1 dă sistemul 0 · x = 2, fără soluție. Pentru punctele (0, 0), (1, 1) și (2, 2): M = [0 0 1; 1 1 1; 2 2 1] are σ_3 = 0 și v_3 = (1, −1, 0)/√2, adică dreapta ξ − η = 0, pe care stau toate cele trei puncte.',
        en: 'For A = [1; 2] and b = (2, 1), the matrix [A b] = [1 2; 2 1] has the singular values 3 and 1, and v_2 = (1, −1)/√2, hence x = 1. The perturbation is [E r] = [0.5 −0.5; −0.5 0.5], with the Frobenius norm 1 = σ_2: the system becomes 1.5x = 1.5, twice. Ordinary least squares gives x = 4/5. For A = [1; 0] and b = (0, 2) the condition does not hold, σ_1(A) = σ_2([A b]) = 1: v_2 = (1, 0) has the last component 0, and the perturbation of norm 1 gives the system 0 · x = 2, without a solution. For the points (0, 0), (1, 1) and (2, 2): M = [0 0 1; 1 1 1; 2 2 1] has σ_3 = 0 and v_3 = (1, −1, 0)/√2, that is the line ξ − η = 0, on which all the three points lie.',
      },
      greseli: [
        {
          loc: { doc: 'carte', loc: 'secțiunea 5.6.3' },
          scrie: {
            ro: '"vectorul b ∈ Cⁿ".',
            en: '"vectorul b ∈ Cⁿ" (the vector b ∈ Cⁿ).',
          },
          corect: {
            ro: 'b este din Cᵐ, ca Ax.',
            en: 'b is in Cᵐ, like Ax.',
          },
        },
        {
          loc: { doc: 'carte', loc: 'relația (5.134)' },
          scrie: {
            ro: '"λ* = 2(Ax − b)/(xᵀD̃⁻²x + d_(n+1)⁻²)".',
            en: '"λ* = 2(Ax − b)/(xᵀD̃⁻²x + d_(n+1)⁻²)".',
          },
          corect: {
            ro: 'Lipsește factorul C², unde C = diag(c_i) are ponderile liniilor: λ* = 2C²(Ax − b)/(xᵀD̃⁻²x + d_(n+1)⁻²). Fără el, legătura (A + E)x = b + r nu este satisfăcută când C ≠ I.',
            en: 'The factor C² is missing, where C = diag(c_i) holds the weights of the rows: λ* = 2C²(Ax − b)/(xᵀD̃⁻²x + d_(n+1)⁻²). Without it, the constraint (A + E)x = b + r is not satisfied when C ≠ I.',
          },
        },
        {
          loc: { doc: 'carte', loc: 'relația (5.136)' },
          scrie: {
            ro: '"f(x) = (1/4) Σ_(i=1:m) c_i⁻²(a_iᵀx − b_i)² / (Σ_(i=1:n) x_i²d_i⁻² + d_(n+1)⁻²)".',
            en: '"f(x) = (1/4) Σ_(i=1:m) c_i⁻²(a_iᵀx − b_i)² / (Σ_(i=1:n) x_i²d_i⁻² + d_(n+1)⁻²)".',
          },
          corect: {
            ro: 'Factorul 1/4 nu trebuie, iar ponderile sunt c_i²: f(x) = Σ_(i=1:m) c_i²(a_iᵀx − b_i)² / (Σ_(i=1:n) x_i²d_i⁻² + d_(n+1)⁻²). Pentru A = [1; 2], b = (2, 1), x = 1 și ponderi 1, ea este 1 = σ_2², iar cu 1/4 ar ieși sub minim.',
            en: 'The factor 1/4 should not be there, and the weights are c_i²: f(x) = Σ_(i=1:m) c_i²(a_iᵀx − b_i)² / (Σ_(i=1:n) x_i²d_i⁻² + d_(n+1)⁻²). For A = [1; 2], b = (2, 1), x = 1 and weights 1, it is 1 = σ_2², while with 1/4 it would be below the minimum.',
          },
        },
        {
          loc: { doc: 'carte', loc: 'relația (5.149)' },
          scrie: {
            ro: '"F* = −U_2Σ_2[V_21; V_22]ᴴ".',
            en: '"F* = −U_2Σ_2[V_21; V_22]ᴴ".',
          },
          corect: {
            ro: 'F* = −U_2Σ_2[V_12; V_22]ᴴ: lui Σ_2 îi corespund ultimele coloane ale lui V, adică blocurile V_12 și V_22.',
            en: 'F* = −U_2Σ_2[V_12; V_22]ᴴ: the last columns of V correspond to Σ_2, that is the blocks V_12 and V_22.',
          },
        },
        {
          loc: { doc: 'laborator', nr: 6, loc: 'secțiunea 6.2.2' },
          scrie: {
            ro: '"Dreapta albastră, obținută cu CMMPT, minimizează suma pătratelor distanțelor până la eșantioane, în sensul propriu de distanță de la o dreaptă la un punct".',
            en: '"Dreapta albastră, obținută cu CMMPT, minimizează suma pătratelor distanțelor până la eșantioane, în sensul propriu de distanță de la o dreaptă la un punct" (the blue line, obtained with CMMPT, minimizes the sum of the squared distances to the samples, in the proper sense of the distance from a line to a point).',
          },
          corect: {
            ro: 'Cu normarea α² + β² + γ² = 1 se minimizează suma pătratelor valorilor αξ_i + βη_i + γ. Distanțele cer α² + β² = 1: pentru (10, 0), (11, 2), (12, 1), (13, 3) dreapta obținută are suma 1.164, iar cea mai mică posibilă este 1.',
            en: 'With the normalization α² + β² + γ² = 1, what is minimized is the sum of the squares of the values αξ_i + βη_i + γ. The distances need α² + β² = 1: for (10, 0), (11, 2), (12, 1), (13, 3) the line obtained has the sum 1.164, while the smallest possible is 1.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'VI', titlu: 'Aplicatiile DVS - alte probleme CMMP' },
        { doc: 'carte', loc: 'secțiunea 5.6.3' },
        { doc: 'carte', loc: 'Teorema 5.16' },
        { doc: 'carte', loc: 'Algoritmul 5.8' },
        { doc: 'laborator', nr: 6, loc: 'secțiunea 6.2.2', pentru: { ro: 'Potrivirea unei drepte la puncte', en: 'Fitting a line to points' } },
      ],
      cere: ['cmmp', 'regresie', 'aproximare_rang_k', 'geometrie_dvs', 'vectori_singulari', 'norme_dvs'],
    },
    {
      id: 'completare_matrice',
      grup: 'aplicatii_dvs',
      titlu: { ro: 'Completarea de matrice', en: 'Matrix completion' },
      text: {
        ro: 'Se dă o matrice A din care se cunosc doar elementele de pe pozițiile unei mulțimi S; se caută o matrice X care are aceleași valori pe pozițiile din S și rangul cât mai mic. Fără presupunerea de rang mic, elementele lipsă ar putea fi oricare; cu ea, se pot recupera doar în anumite condiții: pentru [1 ?; ? 1] și rangul 1, orice pereche de numere cu produsul 1 este bună. O cale de rezolvare înlocuiește rangul cu norma nucleară, ceea ce dă o problemă convexă. A doua fixează rangul r, scrie X = UVᵀ, cu U și V de câte r coloane, și rezolvă pe rând câte o problemă de cele mai mici pătrate în U și în V, în care se penalizează și normele lor; valorile cunoscute sunt atunci doar aproximate. A treia, tot iterativă și cu rangul r fixat, pornește cu 0 pe pozițiile lipsă; la fiecare pas se calculează DVS a lui X, se formează aproximarea ei de rang r, Y_r = U_rΣ_rV_rᵀ, și se copiază din Y_r în X doar elementele de pe pozițiile lipsă, a căror mulțime este S̄. Iterația se oprește când ‖P_S(X) − P_S(Y_r)‖_F < ε, unde P_S păstrează elementele de pe pozițiile din S și pune 0 în rest. Această normă nu crește de la un pas la altul, dar poate rămâne peste ε, de exemplu când r este prea mic pentru valorile cunoscute.',
        en: 'A matrix A is given of which only the entries in the positions of a set S are known; one looks for a matrix X that has the same values in the positions of S and a rank as small as possible. Without the low rank assumption, the missing entries could be anything; with it, they can be recovered only under certain conditions: for [1 ?; ? 1] and rank 1, any pair of numbers with product 1 will do. One way of solving the problem replaces the rank with the nuclear norm, which gives a convex problem. The second fixes the rank r, writes X = UVᵀ, with U and V of r columns each, and solves in turn a least squares problem in U and in V, in which their norms are penalized too; the known values are then only approximated. The third, also iterative and with the rank r fixed, starts with 0 in the missing positions; at every step the SVD of X is computed, its rank r approximation Y_r = U_rΣ_rV_rᵀ is formed, and only the entries in the missing positions, whose set is S̄, are copied from Y_r into X. The iteration stops when ‖P_S(X) − P_S(Y_r)‖_F < ε, where P_S keeps the entries in the positions of S and puts 0 elsewhere. This norm does not increase from one step to the next, but it can stay above ε, for example when r is too small for the known values.',
      },
      formula: 'X_{ij} = A_{ij} \\;\\; ((i, j) \\in S), \\qquad [U, \\Sigma, V] = \\mathrm{svd}(X), \\quad Y_r = U_r \\Sigma_r V_r^T, \\quad P_{\\bar{S}}(X) \\leftarrow P_{\\bar{S}}(Y_r)',
      exemplu: {
        ro: 'Pentru A = [2 1; 1 ?] și r = 1: pornind cu 0 în locul elementului lipsă, după 1, 2, 3 și 10 pași el este 0.354, 0.450, 0.483 și 0.49999; valoarea pentru care matricea are rangul 1 este 0.5. Viteza depinde de matrice: pentru [1 2; 2 ?], cu valoarea căutată 4, după 10 pași elementul este abia 2.87.',
        en: 'For A = [2 1; 1 ?] and r = 1: starting with 0 in place of the missing entry, after 1, 2, 3 and 10 steps it is 0.354, 0.450, 0.483 and 0.49999; the value for which the matrix has rank 1 is 0.5. The speed depends on the matrix: for [1 2; 2 ?], where the value sought is 4, after 10 steps the entry is only 2.87.',
      },
      sursa: [
        { doc: 'slide', curs: 'VI', titlu: 'Aplicatia II: matrix completion' },
        { doc: 'slide', curs: 'VI', titlu: 'Aplicatia II: matrix completion cu aplicare in recuperarea de imagine' },
        { doc: 'slide', curs: 'I', titlu: 'Aplicatia DVS 3: matrix completion' },
        { doc: 'slide', curs: 'IV', titlu: 'Matrix completion' },
        { doc: 'slide', curs: 'IV', titlu: 'Matrix completion cont.' },
      ],
      cere: ['aproximare_rang_k', 'norma_nucleara', 'rang', 'dvs', 'metode_iterative', 'criteriu_oprire', 'cmmp'],
    },
  ],
}

export default grup
