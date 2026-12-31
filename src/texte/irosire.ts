// Textele muncii irosite: rândul cu flopii care au lucrat cu un zero și harta flopilor pe celule.
import type { Text } from '../biblioteca/tipuri'

export const IROSIRE = {
  // {0}: flopii irosiți, {1}: toți
  irositi: { ro: 'Flopi cu un operand zero: {0} din {1}.', en: 'Flops with a zero operand: {0} out of {1}.' },
  // {0}: flopii folositori
  irositiExplicat: {
    ro: 'Înmulțirea cu 0, adunarea sau scăderea lui 0, scăderea din 0 și împărțirea lui 0 au rezultatul știut fără calcul. Un algoritm care le ocolește ar face restul: {0|flop|flopi}.',
    en: 'Multiplying by 0, adding or subtracting 0, subtracting from 0 and dividing 0 have a result known without any computation. An algorithm that avoids them would do the rest: {0|flop|flops}.',
  },
  niciunIrosit: { ro: 'Niciun flop nu a avut un operand zero.', en: 'No flop had a zero operand.' },
  // eticheta unei crestături de pe riglă
  pasIrosit: { ro: 'pas cu flopi care au un operand zero', en: 'step with flops that have a zero operand' },
  // {0}: numele tabloului
  harta: { ro: '{0}: câți flopi a costat fiecare element', en: '{0}: how many flops each entry cost' },
  // {0}: elementul, {1}: flopii lui
  hartaCelula: { ro: '{0}: {1|flop|flopi}', en: '{0}: {1|flop|flops}' },
  // {0}: tabloul, {1}: flopii pe el, {2}: toți
  hartaTotal: { ro: 'Pentru elementele lui {0}: {1|flop|flopi} din {2}.', en: 'For the entries of {0}: {1|flop|flops} out of {2}.' },
  // {0}: flopii care nu cad pe nicio celulă
  hartaRest: {
    ro: 'Pentru numere, tablouri intermediare și algoritmi apelați: {0|flop|flopi}.',
    en: 'For numbers, intermediate arrays and called algorithms: {0|flop|flops}.',
  },
} satisfies Record<string, Text>
