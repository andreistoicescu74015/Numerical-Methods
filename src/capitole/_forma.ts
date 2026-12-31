// Forma unui capitol: teoria unui curs, citita de la inceput la sfarsit. Numele fisierului incepe cu "_", deci nu
// este un capitol.
import type { Text } from '../biblioteca/tipuri'
import type { Sursa } from '../surse'

export type Curs = Extract<Sursa, { doc: 'slide' }>['curs']

export interface SectiuneCapitol {
  // cheia din adresa, unica in capitol
  id: string
  titlu: Text
  // Doua pana la patru propozitii: despre ce este sectiunea si de ce vine aici. O propozitie se sprijina pe o
  // notiune; un cuvant care se explica abia mai tarziu primeste aici intelesul lui pe scurt.
  text: Text
  // Id-urile notiunilor, in ordinea citirii: fiecare vine dupa cele din `cere` care sunt in acelasi capitol. Textul
  // notiunilor nu sta aici, deci pagina poate monta doar sectiunea deschisa.
  notiuni: string[]
  // Id-urile algoritmilor in care se vad notiunile sectiunii. Un algoritm al cursului pe care nu il numeste nicio
  // sectiune este asezat prin calcul (index.ts).
  algoritmi: string[]
}

// Ce scrie un fisier din dosarul acesta.
export interface FisierCapitol {
  // cursul, care este si numele fisierului
  curs: Curs
  // doar la cursul I, care nu are algoritmi, deci nici loc in catalogul lor; la celelalte titlul vine de acolo
  titlu?: Text
  // ce problema se rezolva si in ce ordine se citeste capitolul
  introducere: Text
  sectiuni: SectiuneCapitol[]
}

export interface Capitolul extends FisierCapitol {
  titlu: Text
}
