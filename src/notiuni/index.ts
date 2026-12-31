// Notiunile de care are nevoie un incepator ca sa urmareasca algoritmii, pe scurt: ce spun
// slide-urile cursului din anul curent, cartea cursului si suportul de seminar. Campul `sursa` al
// fiecarei notiuni spune locul; unde un enunt vine din carte si nu din slide-uri, textul o spune.
// Fiecare grup sta in fisierul lui, src/notiuni/<grup>.ts, cu titlul, locul lui in panou si
// notiunile lui in ordine; aici se aduna.
import type { GrupNotiuni, Notiune } from './_tipuri'

export type { Notiune }

// Fiecare fisier din acest dosar exporta implicit un grup. Cele cu numele inceput cu "_" nu sunt grupuri.
const fisiere = import.meta.glob<GrupNotiuni>(['./*.ts', '!./_*.ts', '!./index.ts'], { eager: true, import: 'default' })

// Grupurile, in ordinea din panou. Un fisier al carui nume nu este id-ul grupului sau o notiune
// care isi spune alt grup decat cel al fisierului opresc incarcarea: altfel notiunea ar ajunge
// tacut sub alt titlu sau ar lipsi.
function aduna(): GrupNotiuni[] {
  const rez: GrupNotiuni[] = []
  for (const [cale, g] of Object.entries(fisiere)) {
    if (cale !== `./${g.id}.ts`) throw new Error(`${cale}: grupul are id-ul "${g.id}"`)
    for (const n of g.notiuni) if (n.grup !== g.id) throw new Error(`${cale}: notiunea "${n.id}" are grupul "${n.grup}"`)
    rez.push(g)
  }
  return rez.sort((a, b) => a.ordine - b.ordine || (a.id < b.id ? -1 : 1))
}

const grupuri = aduna()

export const GRUPURI: { id: string; titlu: GrupNotiuni['titlu'] }[] = grupuri.map(({ id, titlu }) => ({ id, titlu }))

export const NOTIUNI: Notiune[] = grupuri.flatMap((g) => g.notiuni)

const dupaId = new Map(NOTIUNI.map((n) => [n.id, n]))
// acelasi id in doua locuri: una dintre notiuni ar ascunde-o pe cealalta
if (dupaId.size !== NOTIUNI.length) throw new Error(`id-uri repetate in notiuni: ${NOTIUNI.map((n) => n.id).filter((id, k, toate) => toate.indexOf(id) !== k).join(', ')}`)

export const notiune = (id: string): Notiune | undefined => dupaId.get(id)
