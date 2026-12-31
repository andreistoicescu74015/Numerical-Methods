// Tipurile notiunilor. Numele incepe cu "_", deci fisierul nu este un grup de notiuni.
import type { Greseala } from '../greseli'
import type { Limba } from '../motor/mesaje'
import type { LocNotiune } from '../surse'

type Text = Record<Limba, string>

export interface Notiune {
  id: string
  grup: string
  titlu: Text
  text: Text
  // Un tabel, aratat sub text: capul si randurile, cu tot atatea celule. Celulele sunt cuvinte, in cele doua limbi, asa
  // incat tabelul se citeste fara legenda; prima celula a unui rand spune despre ce este randul.
  tabel?: { cap: Text[]; randuri: Text[][] }
  // formula KaTeX, afisata sub text si sub tabel
  formula?: string
  exemplu?: Text
  // Demonstratia intreaga, pe pasi, aratata pliata: primul pas spune ce se demonstreaza si cu ce ipoteze. Un
  // motiv de cateva randuri sta in `text`.
  demonstratie?: { text: Text; formula?: string }[]
  // De unde este: locurile din curs, din carte si din seminar, iar pentru ce nu este in ele, din documentatia unei
  // biblioteci sau dintr-un articol, aratate o singura data, sub notiune
  // (src/notiuni/_sursa.ts); textul si exemplul nu le numesc. Un rezultat sau un exemplu care vine din alt loc
  // decat restul textului il numeste in `pentru`. Lista goala: o notiune despre aplicatie, nu despre materie.
  sursa: LocNotiune[]
  // Greselile surselor despre ce spune notiunea. Textul spune doar ce este corect; aici se vede, la cerere,
  // ce scrie sursa. O greseala atinsa de mai multe notiuni sta la una singura.
  greseli?: Greseala[]
  // id-urile notiunilor pe care se sprijina; graful lor nu are cicluri
  cere: string[]
}

// Un grup de notiuni: fisierul src/notiuni/<id>.ts il exporta implicit.
export interface GrupNotiuni {
  // numele fisierului si `grup` al fiecarei notiuni din el
  id: string
  // locul grupului in panoul "Notiuni"
  ordine: number
  titlu: Text
  // notiunile, in ordinea in care se afiseaza
  notiuni: Notiune[]
}
