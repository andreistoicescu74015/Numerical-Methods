// Textele paginii unui tip de matrice: numele operațiilor, răspunsul uneia și condițiile scrise pe rândul ei
// (src/tipuri/_raspuns.ts).
import type { Text } from '../biblioteca/tipuri'
import type { OperatieTip } from '../tipuri/_forma'

// Numele lung stă pe rândul operației, cel scurt în rândul de legături. Afirmațiile, noțiunile și fișele spun la fel.
export const NUME_OPERATII: Record<OperatieTip, { lung: Text; scurt: Text }> = {
  transpusa: { lung: { ro: 'Transpusa', en: 'Transpose' }, scurt: { ro: 'Transpusa', en: 'Transpose' } },
  suma: { lung: { ro: 'Suma', en: 'Sum' }, scurt: { ro: 'Suma', en: 'Sum' } },
  produs: { lung: { ro: 'Produsul', en: 'Product' }, scurt: { ro: 'Produsul', en: 'Product' } },
  inversa: { lung: { ro: 'Inversa', en: 'Inverse' }, scurt: { ro: 'Inversa', en: 'Inverse' } },
  G: { lung: { ro: 'Eliminarea fără pivotare (G)', en: 'Elimination without pivoting (G)' }, scurt: { ro: 'G', en: 'G' } },
  GPP: { lung: { ro: 'Eliminarea cu pivotare parțială (GPP)', en: 'Elimination with partial pivoting (GPP)' }, scurt: { ro: 'GPP', en: 'GPP' } },
  ldlt: { lung: { ro: 'Factorizarea LDLᵀ', en: 'LDLᵀ factorization' }, scurt: { ro: 'LDLᵀ', en: 'LDLᵀ' } },
  cholesky: { lung: { ro: 'Factorizarea Cholesky', en: 'Cholesky factorization' }, scurt: { ro: 'Cholesky', en: 'Cholesky' } },
  qr: { lung: { ro: 'Factorizarea QR', en: 'QR factorization' }, scurt: { ro: 'QR', en: 'QR' } },
  pasQR: { lung: { ro: 'Un pas QR', en: 'A QR step' }, scurt: { ro: 'Un pas QR', en: 'A QR step' } },
}

export const TEXTE_TIPURI = {
  // Ce înseamnă cele trei răspunsuri, spus o singură dată, deasupra rândurilor: "nu se păstrează" nu înseamnă "niciodată".
  raspunsurile: {
    ro: '"Se păstrează" înseamnă că rezultatul are tipul pentru orice matrice a tipului care îndeplinește condițiile de pe rând; "nu se păstrează", că există o astfel de matrice pentru care rezultatul nu îl mai are; "depinde", că rândul spune când se păstrează sau când nu. La o factorizare, rezultatul înseamnă toți factorii, în afară de permutarea P.',
    en: '"Is kept" means that the result has the type for every matrix of the type that meets the conditions on the row; "is not kept", that there is such a matrix for which the result no longer has it; "depends", that the row says when it is kept or when it is not. For a factorization, the result means all the factors except the permutation P.',
  },

  // răspunsurile; cheia este cea din `RaspunsOperatie`
  pastreaza: { ro: 'se păstrează', en: 'is kept' },
  // o inferior triunghiulară devine superior triunghiulară, sau invers
  trece: { ro: 'trece în felul celălalt', en: 'changes to the other kind' },
  nuPastreaza: { ro: 'nu se păstrează', en: 'is not kept' },
  depinde: { ro: 'depinde', en: 'depends' },
  // o operație despre care pagina are doar o propoziție
  faraEnunt: { ro: 'fără enunț', en: 'no statement' },
  // când niciun enunț nu este despre felul ales; {0}: felurile despre care sunt
  doarDespre: { ro: 'enunțuri doar despre: {0}', en: 'statements only about: {0}' },

  // o condiție fără care operația nu se poate face, apoi una a enunțurilor
  cere: { ro: 'când se poate face: {0}', en: 'when it can be done: {0}' },
  pentru: { ro: 'pentru {0}', en: 'for {0}' },
  sePoateOpri: { ro: 'se poate opri', en: 'can stop' },

  // un caz în care tipul se păstrează sau nu
  daca: { ro: 'dacă {0}', en: 'if {0}' },
  // {0}: produsele sau suma, "TD și DT"; {1}: litera celeilalte matrice; {2}: ce este ea
  la: { ro: 'la {0}, cu {1} {2}', en: 'for {0}, with {1} {2}' },
  este: { ro: 'este {0}', en: 'is {0}' },
  are: { ro: 'are {0}', en: 'has {0}' },
  fiecareDintre: { ro: 'fiecare dintre {0} și {1}', en: 'each of {0} and {1}' },
  // {2}: felurile, "inferior sau superior"
  acelasiFel: { ro: '{0} și {1} sunt de același fel, {2}', en: '{0} and {1} are of the same kind, {2}' },
  fiecare: { ro: '{0} și {1}, fiecare {2}', en: '{0} and {1}, each {2}' },
  // Cum numește verificarea o matrice care nu este A din intrări: o copie, una generată sau una scrisă pe loc. Capul casetei
  // spune care dintre ele este.
  matricea: { ro: 'Matricea', en: 'The matrix' },

  si: { ro: ' și ', en: ' and ' },
  sau: { ro: ' sau ', en: ' or ' },
} satisfies Record<string, Text>
