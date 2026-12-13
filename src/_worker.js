import { Command } from 'commander'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import loadJobs from './utils/loadJobs.js'
import rabbit from './database/connections/rabbit.js'
import { sleep } from './utils/sleep.js'
import app from './bootstrap/app.js'

/** .env e relacionamentos dos Models */
app()

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const program = new Command()

program
    .name('worker')
    .description('Worker RabbitMQ')
    .option('--queue <queue>', 'Nome da fila RabbitMQ')
    .parse(process.argv)

const options = program.opts()
const queue = options.queue || 'default'

const jobsPath = path.join(__dirname, 'app', 'Jobs')
const jobs = await loadJobs(jobsPath)

if (Object.keys(jobs).length === 0) {
    console.warn('Atenção: nenhum job registrado em app/Jobs')
}

process.on('SIGINT', async () => {
    console.log('\nEncerrando worker...')
    await rabbit.close()
    process.exit(0)
})

process.on('SIGTERM', async () => {
    console.log('\nEncerrando worker...')
    await rabbit.close()
    process.exit(0)
})

await rabbit.connect()

console.log(`Worker iniciado. Aguardando mensagens na fila: ${queue}`)

const MAX_ATTEMPTS = 5
const RETRY_SECONDS = 5

await rabbit.consume(queue, async (msg) => {
    const data = parseMessage(msg)

    if (!data) {
        return
    }

    if (!jobs[data.job]) {
        console.error(`Job não encontrado: ${data.job}`)
        return
    }

    try {
        await jobs[data.job](data.payload)
        console.log(`Job executado: ${data.job}`)
    } catch (error) {
        // Falhou (ex.: o Elasticsearch ainda subindo): volta para a fila com mais uma tentativa, até MAX_ATTEMPTS
        const attempt = (data.attempt ?? 1) + 1
        console.error(`Erro ao executar ${data.job} (tentativa ${attempt - 1}/${MAX_ATTEMPTS}): ${error.message}`)

        if (attempt > MAX_ATTEMPTS) {
            return
        }

        await sleep(RETRY_SECONDS)
        await rabbit.publish(queue, { ...data, attempt })
    }
})

function parseMessage(msg) {
    try {
        return JSON.parse(msg.content.toString())
    } catch (error) {
        console.error('Falha ao ler mensagem:', error)
        return null
    }
}
