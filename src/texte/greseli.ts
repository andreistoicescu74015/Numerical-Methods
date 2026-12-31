// Textele paginii care strânge greșelile surselor: titlul, introducerea, rândul de sus, cuprinsul și etichetele unei
// intrări. Ce scrie o sursă și ce este corect vin din src/toate-greselile.ts.
import type { Text } from '../biblioteca/tipuri'

export const TEXTE_GRESELI = {
  titlu: { ro: 'Greșelile din materiale', en: 'Mistakes in the course materials' },
  // paranteza cu înțelesul este doar în engleză: citatele sunt aproape toate în română
  introducere: {
    ro: 'Fiecare intrare arată ce scrie sursa sau ce lipsește din ea, apoi ce este corect. La "Scrie", cuvintele ei stau între ghilimele, în limba ei.',
    en: 'Each entry shows what the source says or lacks, then what is correct. Under "Written", its words stand in quotation marks, in its language, with the meaning in brackets where needed.',
  },
  cuprins: { ro: 'Cuprins', en: 'Contents' },

  // rândul de sus: cât timp se vede introducerea, apoi locul în listă; {1}: câte surse au greșeli
  toate: { ro: '{0|greșeală|greșeli} din {1|sursă|surse}', en: '{0|mistake|mistakes} from {1|source|sources}' },
  // {0}: sursa, {1}: numărul intrării, {2}: câte are sursa
  aici: { ro: '{0}, greșeala {1} din {2}', en: '{0}, mistake {1} of {2}' },
  // {0}: algoritmul sau noțiunea, cu numele de mai jos
  intors: { ro: 'te-ai întors de la {0}', en: 'you came back from {0}' },
  // {0}: locul din care s-a deschis pagina, cum îl spune cine o deschide: "GPP, tactul 4"
  inapoi: { ro: 'înapoi la {0}', en: 'back to {0}' },

  // sub numele cărții: o greșeală pe care cartea o are la fel cu un curs sau cu seminarul este scrisă o dată, acolo
  carteaSiAltundeva: {
    ro: 'Unele greșeli ale cărții stau la cursul sau la seminarul care scrie la fel.',
    en: 'Some mistakes of the book stand at the course or the seminar that writes the same.',
  },
  cate: { ro: '{0|greșeală|greșeli}', en: '{0|mistake|mistakes}' },
  scrie: { ro: 'Scrie', en: 'Written' },
  lipseste: { ro: 'Lipsește', en: 'Missing' },
  corect: { ro: 'Corect', en: 'Correct' },

  // locul din aplicație la care se vede o intrare
  seVede: { ro: 'se vede la', en: 'shown at' },
  algoritmul: { ro: 'algoritmul {0}', en: 'algorithm {0}' },
  // titlurile din engleză încep adesea cu "The", de aceea acolo stau între ghilimele
  notiunea: { ro: 'noțiunea {0}', en: 'the notion "{0}"' },
  faraPagina: { ro: 'algoritmul {0}: pagina nu este încă în aplicație', en: 'algorithm {0}: its page is not in the app yet' },
  // o intrare care nu ține de niciun algoritm și de nicio noțiune: la ea, apoi rândul lor din cuprins
  doarAici: { ro: 'apare doar pe această pagină', en: 'appears only on this page' },
  nicaieri: { ro: 'nicăieri în aplicație', en: 'nowhere in the app' },
} satisfies Record<string, Text>
