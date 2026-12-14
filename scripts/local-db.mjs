import { DatabaseSync } from 'node:sqlite'
import { readFileSync } from 'node:fs'
export function database() {
  const db = new DatabaseSync(':memory:')
  db.exec(readFileSync('drizzle/0000_valleys.sql', 'utf8'))
  return {
    prepare(q) {
      return {
        bind(...args) {
          return {
            run() {
              const s = db.prepare(q)
              return s.columns().length ? { results: s.all(...args) } : { meta: s.run(...args) }
            },
          }
        },
      }
    },
    batch(list) {
      return list.map((x) => x.run())
    },
  }
}
