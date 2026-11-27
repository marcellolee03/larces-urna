import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { lock } from 'proper-lockfile'
import type { Plugin, PreviewServer, ViteDevServer } from 'vite'
import { data } from '../src/data/data'

interface CandidateTotal {
  numero: number
  nome: string
  votos: number
}

interface Tally {
  categorias: { titulo: string; candidatos: CandidateTotal[] }[]
  cedulasProcessadas: string[]
}

async function readTally(filename: string): Promise<Tally> {
  try {
    return JSON.parse(await readFile(filename, 'utf8'))
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      return { categorias: [], cedulasProcessadas: [] }
    }
    throw error
  }
}

async function saveBallot(directory: string, id: string, votes: (number | null)[]) {
  await mkdir(directory, { recursive: true })
  const filename = join(directory, 'resultado.json')
  const temporaryFile = filename + '.tmp'
  const release = await lock(filename, {
    realpath: false,
    retries: { retries: 6, minTimeout: 50, maxTimeout: 500 },
  })
  try {
    const tally = await readTally(filename)
    if (tally.cedulasProcessadas.includes(id)) return

    data.forEach(({ titulo, candidatos }, index) => {
      let category = tally.categorias.find((entry) => entry.titulo === titulo)
      if (!category) {
        category = { titulo, candidatos: [] }
        tally.categorias.push(category)
      }
      for (const [candidateIndex, nome] of candidatos.entries()) {
        const numero = candidateIndex + 1
        let total = category.candidatos.find((entry) => entry.numero === numero && entry.nome === nome)
        if (!total) {
          total = { numero, nome, votos: 0 }
          category.candidatos.push(total)
        }
        if (votes[index] === numero) total.votos++
      }
    })

    tally.cedulasProcessadas.push(id)
    await writeFile(temporaryFile, JSON.stringify(tally, null, 2) + '\n', { flush: true })
    await rename(temporaryFile, filename)
  } finally {
    await release()
  }
}

export function apuracao(): Plugin {
  function register({ config, middlewares }: ViteDevServer | PreviewServer) {
    const directory = join(config.root, 'src/data/apuracao')

    middlewares.use('/api/apuracao', async (request, response) => {
      if (request.method !== 'POST') {
        response.writeHead(405, { Allow: 'POST' }).end()
        return
      }
      if (request.headers['content-type']?.split(';')[0] !== 'application/json') {
        response.writeHead(415).end()
        return
      }

      let ballot: { id?: unknown; votes?: unknown } | null
      try {
        let body = ''
        for await (const chunk of request) {
          body += chunk.toString()
          if (body.length > 8192) {
            response.writeHead(413).end()
            return
          }
        }
        ballot = JSON.parse(body)
      } catch {
        response.writeHead(400).end()
        return
      }

      const { id, votes } = ballot ?? {}
      if (
        typeof id !== 'string' || !/^[a-f0-9]{32}$/.test(id) ||
        !Array.isArray(votes) || data.length === 0 || votes.length !== data.length ||
        !data.every((category, index) => {
          const vote = votes[index]
          return vote === null ||
            (typeof vote === 'number' && Number.isInteger(vote) && vote > 0 && vote <= category.candidatos.length)
        })
      ) {
        response.writeHead(400).end()
        return
      }

      try {
        await saveBallot(directory, id, votes)
        response.writeHead(204).end()
      } catch (error) {
        config.logger.error('Falha ao salvar a apuração.', { error: error instanceof Error ? error : undefined })
        response.writeHead(500).end()
      }
    })
  }

  return {
    name: 'larces-apuracao',
    configureServer: register,
    configurePreviewServer: register,
  }
}
