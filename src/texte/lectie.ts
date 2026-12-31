// Textele lecției: bara ei, butoanele cu care începe, mesajele la o lecție care nu se poate citi și
// mesajul unui pas care nu se mai poate deschide.
import type { Text } from '../biblioteca/tipuri'

export const LECTIE = {
  // {0}: titlul
  bara: { ro: 'Lecția: {0}', en: 'Lesson: {0}' },
  faraTitlu: { ro: 'fără titlu', en: 'untitled' },
  // {0}: locul în lecție, {1}: câte sunt
  exemplul: { ro: 'exemplul {0} din {1}', en: 'example {0} of {1}' },
  exemple: { ro: 'exemplele lecției', en: 'examples of the lesson' },
  deNou: { ro: 'deschide din nou exemplul, așa cum a fost pregătit', en: 'open the example again, as it was prepared' },
  inapoi: { ro: 'exemplul dinainte', en: 'previous example' },
  inainte: { ro: 'exemplul următor', en: 'next example' },
  adauga: { ro: 'adaugă ce este pe ecran', en: 'add what is on the screen' },
  adaugaAjutor: {
    ro: 'Pune în lecție, după exemplul de acum, algoritmul cu intrările lui, pasul și fila deschisă.',
    en: 'Puts in the lesson, after the current example, the algorithm with its inputs, the step and the open tab.',
  },
  modifica: { ro: 'modifică', en: 'edit' },
  gata: { ro: 'gata', en: 'done' },
  inchide: { ro: 'închide lecția', en: 'close the lesson' },
  titlu: { ro: 'titlul lecției', en: 'title of the lesson' },
  nota: { ro: 'nota exemplului', en: 'note of the example' },
  scoate: { ro: 'scoate exemplul', en: 'remove the example' },
  legatura: { ro: 'copiază legătura', en: 'copy the link' },
  copiata: { ro: 'legătură copiată', en: 'link copied' },
  fisier: { ro: 'salvează lecția', en: 'save the lesson' },
  fisierAjutor: { ro: 'Un fișier mic, pe care îl deschide cine are aplicația.', en: 'A small file, opened by whoever has the app.' },
  aplicatia: { ro: 'salvează aplicația cu lecția', en: 'save the app with the lesson' },
  aplicatiaAjutor: {
    ro: 'Un singur fișier, care merge fără internet și pornește cu lecția.',
    en: 'A single file, which works without internet and starts with the lesson.',
  },
  noua: { ro: 'lecție nouă', en: 'new lesson' },
  nouaAjutor: {
    ro: 'Începe o lecție cu ce este pe ecran: o listă de exemple, fiecare cu o notă, parcurse pe rând.',
    en: 'Starts a lesson with what is on the screen: a list of examples, each with a note, opened one after another.',
  },
  deschide: { ro: 'deschide o lecție', en: 'open a lesson' },
  nuEsteLectie: { ro: 'Nu este o lecție a acestei aplicații.', en: 'This is not a lesson of this app.' },
  altaVersiune: {
    ro: 'Lecția este salvată de o versiune mai nouă a aplicației, iar copia aceasta nu o poate citi.',
    en: 'The lesson was saved by a newer version of the app, and this copy cannot read it.',
  },
  // {0}: algoritmul
  algoritmLipsa: { ro: 'Lecția folosește "{0}", pe care această copie a aplicației nu îl are.', en: 'The lesson uses "{0}", which this copy of the app does not have.' },
  // {0}: pasul, {1}: lungimea urmei pentru care a fost scris, {2}: lungimea ei acum
  altaUrma: {
    ro: 'Pasul {0} a fost ales pe o rulare cu {1|pas|pași}. Rularea de acum are {2|pas|pași}, deci începe de la primul.',
    en: 'Step {0} was chosen on a run with {1|step|steps}. The run now has {2|step|steps}, so it starts from the first one.',
  },
} satisfies Record<string, Text>
