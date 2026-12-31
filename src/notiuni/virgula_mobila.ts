import type { GrupNotiuni } from './_tipuri'

const grup: GrupNotiuni = {
  id: 'virgula_mobila',
  ordine: 16,
  titlu: { ro: 'Virgulă mobilă și erori', en: 'Floating point and errors' },
  notiuni: [
    {
      id: 'virgula_mobila',
      grup: 'virgula_mobila',
      titlu: { ro: 'Reprezentarea în virgulă mobilă', en: 'Floating point representation' },
      text: {
        ro: 'Calculatorul memorează un număr real cu un număr finit de cifre, deci aproximativ. Un format în virgulă mobilă este dat de trei întregi (β, t, p): baza de numerație β, numărul t de cifre ale mantisei și numărul p de cifre ale exponentului. Numărul memorat este x = f · βᵉ, unde mantisa f poartă semnul și cifrele semnificative, iar exponentul e spune unde stă virgula; mantisa este normalizată, adică prima ei cifră este nenulă. Formatul pe 32 de biți din curs este (2, 24, 8): 1 bit de semn, 8 biți de exponent și 23 de biți de mantisă, pentru că prima cifră, mereu 1, nu se memorează. Cartea cursului dă și formatul pe 64 de biți (dublă precizie), cu t = 53; este formatul numerelor din Python.',
        en: 'A computer stores a real number with a finite number of digits, hence approximately. A floating point format is given by three integers (β, t, p): the base β, the number t of digits of the mantissa and the number p of digits of the exponent. The stored number is x = f · βᵉ, where the mantissa f carries the sign and the significant digits and the exponent e says where the point sits; the mantissa is normalized, that is its first digit is nonzero. The 32-bit format of the course is (2, 24, 8): 1 sign bit, 8 exponent bits and 23 mantissa bits, because the first digit, always 1, is not stored. The course book also gives the 64-bit format (double precision), with t = 53; this is the format of Python numbers.',
      },
      formula: 'x = f \\cdot \\beta^{e}, \\qquad f = \\pm 0.f_1 f_2 \\cdots f_t, \\quad f_1 \\neq 0',
      exemplu: {
        ro: 'Pe 32 de biți slide-ul de la p. 19 scrie x = (−1)ˢ · f · 2^(e − 127), cu f = 1.f_1 f_2 ... f_23 în baza 2. Mantisa este scrisă aici altfel decât în formulă: prima cifră, mereu 1, este scoasă în fața virgulei, iar f_1, ..., f_23 sunt cei 23 de biți memorați. Numărul 0.15625 = 1.25 · 2⁻³ se memorează cu s = 0, f = 1.01 în baza 2 și e = 124.',
        en: 'On 32 bits the slide on p. 19 writes x = (−1)ˢ · f · 2^(e − 127), with f = 1.f_1 f_2 ... f_23 in base 2. The mantissa is written here differently from the formula: the first digit, always 1, is taken out in front of the point, and f_1, ..., f_23 are the 23 stored bits. The number 0.15625 = 1.25 · 2⁻³ is stored with s = 0, f = 1.01 in base 2 and e = 124.',
      },
      sursa: {
        ro: 'Curs I, "Reprezentarea in virgula mobila", p. 17, "Reprezentarea numerelor pe 32 de biti (2, 24, 8)", p. 18, și "Reprezentarea numerelor", p. 19; Cartea cursului, secțiunea 0.1, p. 7',
        en: 'Course I, "Reprezentarea in virgula mobila", p. 17, "Reprezentarea numerelor pe 32 de biti (2, 24, 8)", p. 18, and "Reprezentarea numerelor", p. 19; Course book, section 0.1, p. 7',
      },
      cere: [],
    },
    {
      id: 'eroare_relativa',
      grup: 'virgula_mobila',
      titlu: { ro: 'Eroare absolută și eroare relativă', en: 'Absolute and relative error' },
      text: {
        ro: 'Dacă x̄ este o aproximare a lui x, eroarea absolută este |x − x̄|, iar eroarea relativă este |x − x̄| / |x|, pentru x ≠ 0. Eroarea relativă nu depinde de unitatea de măsură și arată câte cifre semnificative sunt corecte, oricât de mare sau de mic ar fi x. Pentru vectori și matrice modulul se înlocuiește cu o normă; așa sunt scrise marginile de la condiționare și testele de oprire.',
        en: 'If x̄ is an approximation of x, the absolute error is |x − x̄| and the relative error is |x − x̄| / |x|, for x ≠ 0. The relative error does not depend on the unit of measure and shows how many significant digits are correct, however large or small x is. For vectors and matrices the absolute value is replaced by a norm; the bounds on conditioning and the stopping tests are written this way.',
      },
      formula: '|x - \\bar{x}|, \\qquad \\frac{|x - \\bar{x}|}{|x|}',
      exemplu: {
        ro: 'Pentru x = 3.14159 și x̄ = 3.14: eroarea absolută este 0.00159, iar cea relativă ≈ 0.0005; primele trei cifre sunt corecte.',
        en: 'For x = 3.14159 and x̄ = 3.14: the absolute error is 0.00159 and the relative error ≈ 0.0005; the first three digits are correct.',
      },
      sursa: {
        ro: 'Curs I, "Reprezentarea in virgula mobila", p. 17',
        en: 'Course I, "Reprezentarea in virgula mobila", p. 17',
      },
      cere: ['norma'],
    },
    {
      id: 'rotunjire',
      grup: 'virgula_mobila',
      titlu: { ro: 'Rotunjirea, fl(x)', en: 'Rounding, fl(x)' },
      text: {
        ro: 'Un număr real x care nu are reprezentare exactă în format este înlocuit cu un număr din format, notat fl(x); operația se numește rotunjire. Se face în două feluri: prin trunchiere (cartea cursului îi spune rotunjire prin tăiere) se taie cifrele de după a t-a, iar prin rotunjire la cel mai apropiat număr se ia numărul din format cel mai apropiat de x. La fel se întâmplă după fiecare operație: suma, produsul sau câtul exact se rotunjește înainte de a fi memorat. Cartea cursului scrie rezultatul calculat ca rezultatul exact înmulțit cu (1 + ρ), cu |ρ| ≤ μβ^(−t), unde μ este un număr de ordinul unității: eroarea unui pas este mică, dar erorile se pot acumula de-a lungul unui algoritm.',
        en: 'A real number x with no exact representation in the format is replaced by a number of the format, written fl(x); the operation is called rounding. It is done in two ways: truncation (rounding by chopping, in the course book) cuts the digits after the t-th, and rounding to nearest takes the number of the format closest to x. The same happens after every operation: the exact sum, product or quotient is rounded before it is stored. The course book writes the computed result as the exact result times (1 + ρ), with |ρ| ≤ μβ^(−t), where μ is a number of the order of unity: the error of one step is small, but the errors can accumulate along an algorithm.',
      },
      formula: '\\mathit{fl}(x \\;\\mathrm{op}\\; y) = (x \\;\\mathrm{op}\\; y)(1 + \\rho), \\qquad |\\rho| \\le \\mu\\, \\beta^{-t}',
      exemplu: {
        ro: 'Exemplul din cartea cursului, în formatul (10, 3, 1): suma exactă 1.23 + 20.5 = 21.73 are patru cifre; prin tăiere se memorează 21.7.',
        en: 'The example of the course book, in the format (10, 3, 1): the exact sum 1.23 + 20.5 = 21.73 has four digits; with truncation 21.7 is stored.',
      },
      sursa: {
        ro: 'Curs I, "Reprezentarea numerelor", p. 19; Cartea cursului, secțiunea 0.2, p. 7-8',
        en: 'Course I, "Reprezentarea numerelor", p. 19; Course book, section 0.2, p. 7-8',
      },
      cere: ['virgula_mobila'],
    },
    {
      id: 'precizia_masinii',
      grup: 'virgula_mobila',
      titlu: { ro: 'Precizia mașinii (epsilon mașină)', en: 'Machine precision (machine epsilon)' },
      text: {
        ro: 'Precizia mașinii ε arată cât de dese sunt numerele din format în jurul lui 1: este distanța de la 1 la următorul număr din format, β^(−(t−1)), deci depinde doar de numărul de cifre ale mantisei. Pe 32 de biți este 2⁻²³ ≈ 10⁻⁷ (aproximativ 7 cifre zecimale), iar pe 64 de biți 2⁻⁵² ≈ 2.2 · 10⁻¹⁶ (aproximativ 16 cifre). Slide-ul cursului o definește drept cel mai mic număr pentru care fl(1 + ε) > 1, de ordinul β^(−(t−1)); un număr mai mic, adunat la 1, se pierde la rotunjire. La trunchiere acest prag este chiar distanța de mai sus; la rotunjirea la cel mai apropiat număr este puțin peste jumătatea ei. În general, pentru un rezultat calculat nu se poate garanta o eroare relativă sub acest ordin de mărime; de aceea toleranțele testelor de oprire se aleg peste el.',
        en: 'The machine precision ε shows how densely the numbers of the format are spaced around 1: it is the distance from 1 to the next number of the format, β^(−(t−1)), so it depends only on the number of digits of the mantissa. On 32 bits it is 2⁻²³ ≈ 10⁻⁷ (about 7 decimal digits), and on 64 bits 2⁻⁵² ≈ 2.2 · 10⁻¹⁶ (about 16 digits). The slide of the course defines it as the smallest number for which fl(1 + ε) > 1, of the order of β^(−(t−1)); a smaller number, added to 1, is lost in rounding. With truncation this threshold is exactly the distance above; with rounding to nearest it is slightly above half of it. In general, a relative error below this order of magnitude cannot be guaranteed for a computed result; this is why the tolerances of the stopping tests are chosen above it.',
      },
      formula: '\\varepsilon = \\beta^{-(t-1)}, \\qquad \\mathit{fl}(1 + \\varepsilon) > 1',
      exemplu: {
        ro: 'În Python, 1 + 2⁻⁵² este primul număr mai mare decât 1 (2⁻⁵² este numpy.finfo(float).eps), iar 1 + 2⁻⁵³ se rotunjește înapoi la 1; 1 + 0.75 · 2⁻⁵² se rotunjește însă în sus, la 1 + 2⁻⁵².',
        en: 'In Python, 1 + 2⁻⁵² is the first number greater than 1 (2⁻⁵² is numpy.finfo(float).eps), and 1 + 2⁻⁵³ rounds back to 1; 1 + 0.75 · 2⁻⁵², however, rounds up, to 1 + 2⁻⁵².',
      },
      sursa: {
        ro: 'Curs I, "Reprezentarea numerelor", p. 19; Cartea cursului, secțiunea 0.1, p. 7',
        en: 'Course I, "Reprezentarea numerelor", p. 19; Course book, section 0.1, p. 7',
      },
      cere: ['virgula_mobila', 'rotunjire', 'eroare_relativa'],
    },
    {
      id: 'depasire',
      grup: 'virgula_mobila',
      titlu: { ro: 'Depășire și valori speciale', en: 'Overflow, underflow and special values' },
      text: {
        ro: 'Formatul are un cel mai mare și un cel mai mic modul reprezentabil. Când o operație dă un rezultat prea mare în modul apare depășirea superioară (overflow); când dă unul nenul, dar prea mic, apare depășirea inferioară (underflow), iar rezultatul devine de regulă 0. În standardul IEEE depășirea superioară dă valoarea specială Inf (infinit), iar o operație nedefinită, ca 0/0, ∞/∞ sau 0 · ∞, dă NaN ("nu este număr"); orice operație cu NaN dă NaN. Depășirea se evită prin scalare: cartea cursului calculează norma 2 a unui vector împărțind întâi componentele la cea mai mare dintre ele în modul, ca pătratele să nu depășească.',
        en: 'The format has a largest and a smallest representable magnitude. When an operation gives a result too large in magnitude, overflow occurs; when it gives a nonzero result that is too small, underflow occurs and the result usually becomes 0. In the IEEE standard overflow gives the special value Inf (infinity), and an undefined operation such as 0/0, ∞/∞ or 0 · ∞ gives NaN ("not a number"); every operation with NaN gives NaN. Overflow is avoided by scaling: the course book computes the 2-norm of a vector by first dividing the components by the largest of them in absolute value, so that the squares do not overflow.',
      },
      exemplu: {
        ro: 'În Python, 1e308 · 10 dă inf, iar inf − inf dă nan; 0.0/0.0 ridică însă o excepție în Python, iar în NumPy dă nan, cu un avertisment. Pentru x = (3 · 10²⁰⁰, 4 · 10²⁰⁰) pătratele depășesc, deși norma, 5 · 10²⁰⁰, este reprezentabilă; cu scalare, 4 · 10²⁰⁰ · ‖(0.75, 1)‖ = 5 · 10²⁰⁰.',
        en: 'In Python, 1e308 · 10 gives inf, and inf − inf gives nan; 0.0/0.0, however, raises an exception in Python, and in NumPy gives nan, with a warning. For x = (3 · 10²⁰⁰, 4 · 10²⁰⁰) the squares overflow, although the norm, 5 · 10²⁰⁰, is representable; with scaling, 4 · 10²⁰⁰ · ‖(0.75, 1)‖ = 5 · 10²⁰⁰.',
      },
      sursa: {
        ro: 'Curs I, "Reprezentarea numerelor", p. 19; Cartea cursului, secțiunea 0.2, p. 8, și secțiunea 1.2, Algoritmul 1.4 (Nrm2), p. 27',
        en: 'Course I, "Reprezentarea numerelor", p. 19; Course book, section 0.2, p. 8, and section 1.2, Algorithm 1.4 (Nrm2), p. 27',
      },
      cere: ['virgula_mobila', 'norma'],
    },
    {
      id: 'anulare',
      grup: 'virgula_mobila',
      titlu: { ro: 'Anularea catastrofală', en: 'Catastrophic cancellation' },
      text: {
        ro: 'La scăderea a două numere apropiate, cifrele din față, care coincid, se anulează, iar rezultatul rămâne cu puține cifre semnificative. Scăderea însăși nu greșește: ea scoate la iveală erorile de rotunjire pe care cei doi termeni le aveau deja, iar eroarea relativă a rezultatului poate deveni foarte mare. Cartea cursului numește fenomenul anulare catastrofală și cere ca scăderea numerelor apropiate să fie evitată, când se poate, prin schimbarea algoritmului. De aici vine alegerea semnului lui σ la reflectorul Householder: cu σ de același semn cu x_1, u_1 = x_1 + σ este o adunare, nu o scădere.',
        en: 'When two close numbers are subtracted, the leading digits, which coincide, cancel, and the result is left with few significant digits. The subtraction itself is not at fault: it exposes the rounding errors that the two terms already had, and the relative error of the result can become very large. The course book calls this catastrophic cancellation and asks that the subtraction of close numbers be avoided, where possible, by changing the algorithm. This is where the choice of the sign of σ in the Householder reflector comes from: with σ of the same sign as x_1, u_1 = x_1 + σ is an addition, not a subtraction.',
      },
      exemplu: {
        ro: 'Exemplul din cartea cursului, în formatul (10, 3, 1), cu trunchiere: pentru b = 3.34, a = 1.22, c = 2.28, valoarea exactă a lui b² − 4ac este 0.0292, dar b² = 11.1556 și 4ac = 11.1264 devin amândouă 11.1, iar diferența calculată este 0. Cu rotunjire la cel mai apropiat număr, b² devine 11.2 și diferența 0.1, tot fără nicio cifră corectă. Cartea notează că aici cauza erorii este problema însăși, nu algoritmul de calcul.',
        en: 'The example of the course book, in the format (10, 3, 1), with truncation: for b = 3.34, a = 1.22, c = 2.28, the exact value of b² − 4ac is 0.0292, but b² = 11.1556 and 4ac = 11.1264 both become 11.1, and the computed difference is 0. With rounding to nearest, b² becomes 11.2 and the difference 0.1, still with no correct digit. The book notes that here the cause of the error is the problem itself, not the algorithm.',
      },
      sursa: {
        ro: 'Cartea cursului, secțiunea 0.2, Exemplele 0.6-0.8, p. 8-9; Suport seminar, Seminar 3, Problema 3.7, p. 66',
        en: 'Course book, section 0.2, Examples 0.6-0.8, p. 8-9; Seminar notes, Seminar 3, Problem 3.7, p. 66',
      },
      cere: ['rotunjire', 'eroare_relativa', 'reflector'],
    },
    {
      id: 'neasociativitate',
      grup: 'virgula_mobila',
      titlu: { ro: 'Adunarea în virgulă mobilă nu este asociativă', en: 'Floating point addition is not associative' },
      text: {
        ro: 'Pentru numere reale, (a + b) + c = a + (b + c). În virgulă mobilă fiecare adunare se rotunjește, deci cele două paranteze pot da rezultate diferite: ordinea în care se adună termenii unei sume poate schimba ultimele cifre ale rezultatului. Suportul de seminar o arată cu doi algoritmi pentru aceeași sumă, unul care adună de la primul termen la ultimul și unul în ordine inversă, și notează că ordinea de însumare cu eroare minimă este greu de găsit. Urmarea practică: două programe corecte pentru același calcul pot da rezultate care diferă la ultimele cifre.',
        en: 'For real numbers, (a + b) + c = a + (b + c). In floating point every addition is rounded, so the two groupings can give different results: the order in which the terms of a sum are added can change the last digits of the result. The seminar notes show it with two algorithms for the same sum, one adding from the first term to the last and one in reverse order, and remark that the summation order with minimal error is hard to find. The practical consequence: two correct programs for the same computation can give results that differ in the last digits.',
      },
      exemplu: {
        ro: 'În Python, (0.1 + 0.2) + 0.3 dă 0.6000000000000001, iar 0.1 + (0.2 + 0.3) dă 0.6. Cu datele din problema 0.1 a cărții cursului, în baza 10 cu trei cifre: (0.001 + 1) − 1 dă 0, pentru că 1.001 se rotunjește la 1, pe când 0.001 + (1 − 1) dă 0.001.',
        en: 'In Python, (0.1 + 0.2) + 0.3 gives 0.6000000000000001, and 0.1 + (0.2 + 0.3) gives 0.6. With the data of problem 0.1 of the course book, in base 10 with three digits: (0.001 + 1) − 1 gives 0, because 1.001 rounds to 1, while 0.001 + (1 − 1) gives 0.001.',
      },
      sursa: {
        ro: 'Suport seminar, Seminar 1, Problema 1, p. 10; Cartea cursului, secțiunea 0.7, problema 0.1, p. 18',
        en: 'Seminar notes, Seminar 1, Problem 1, p. 10; Course book, section 0.7, problem 0.1, p. 18',
      },
      cere: ['rotunjire', 'precizia_masinii'],
    },
  ],
}

export default grup
