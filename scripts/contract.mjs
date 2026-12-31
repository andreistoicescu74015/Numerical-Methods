// Scrie src/contract-tabel.json, tabelul "algoritm pe tip de matrice" pe care îl citește src/contract.ts: pentru fiecare
// algoritm care primește matricea problemei și fiecare tip din meniu, câte rulări dau rezultatul promis. Se rulează după o schimbare
// a unei fișe, a unei naturi sau a interpretorului; tests/contract.test.ts spune când a rămas în urmă.
//   node scripts/contract.mjs
import { writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { createServer } from 'vite'

const OPTIUNI = { samanta: 7, ordin: 4, rulate: { direct: 400, iterativ: 100 } }
const radacina = resolve(import.meta.dirname, '..')

const server = await createServer({
  root: radacina,
  configFile: false,
  cacheDir: join(tmpdir(), 'vite-contract'),
  server: { middlewareMode: true, hmr: false, ws: false },
  appType: 'custom',
  optimizeDeps: { noDiscovery: true, include: [] },
  logLevel: 'error',
})
try {
  const { primesteMatricea, sumaCelulelor, verdict } = await server.ssrLoadModule('/src/contract.ts')
  const { BIBLIOTECA } = await server.ssrLoadModule('/src/biblioteca/index.ts')
  const { STRUCTURI } = await server.ssrLoadModule('/src/natura.ts')
  const { samanta, ordin, rulate } = OPTIUNI
  const celule = {}
  for (const alg of BIBLIOTECA.filter(primesteMatricea)) {
    const start = performance.now()
    celule[alg.id] = Object.fromEntries(
      STRUCTURI.map((tip) => {
        // ce este garantat iese din fișe și din naturi, deci în fișier rămân doar numerele
        const { fel, temei: _, ...masura } = verdict(alg, tip, { rulate: rulate[alg.fel], samanta, ordin })
        return [tip, fel === 'nuPorneste' ? { fel, ...masura } : masura]
      }),
    )
    console.log(alg.id.padEnd(9), `${((performance.now() - start) / 1000).toFixed(1)} s`)
  }
  // o celulă pe rând, ca o schimbare să se vadă în diff
  const randuri = Object.entries(celule).map(([id, rand]) => `    ${JSON.stringify(id)}: {\n${Object.entries(rand).map(([tip, c]) => `      ${JSON.stringify(tip)}: ${JSON.stringify(c)}`).join(',\n')}\n    }`)
  writeFileSync(join(radacina, 'src/contract-tabel.json'), `{\n  "optiuni": ${JSON.stringify(OPTIUNI)},\n  "suma": "${sumaCelulelor(celule)}",\n  "celule": {\n${randuri.join(',\n')}\n  }\n}\n`)
} finally {
  await server.close()
}
