// Tipurile notiunilor. Numele incepe cu "_", deci fisierul nu este un grup de notiuni.
import type { Limba } from '../motor/mesaje'

type Text = Record<Limba, string>

export interface Notiune {
  id: string
  grup: string
  titlu: Text
  text: Text
  // formula KaTeX, afisata sub text
  formula?: string
  exemplu?: Text
  // unde este notiunea: cursul si slide-ul, locul din cartea cursului sau din suportul de seminar
  sursa: Text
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
