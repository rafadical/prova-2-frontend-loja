import { createJob } from '../../utils/job.js'
import ProductElasticService from '../Services/ProductElasticService.js'

/**
 * Fila sync-elastic. O ÚNICO lugar que escreve no índice do Elasticsearch.
 * Recebe só o id: o Service lê o estado atual no Postgres e espelha no índice (cria, atualiza ou remove).
 * Sem o worker desta fila no ar, a busca não vê produtos novos: é assim que se confere.
 */
export default createJob({
    name: 'SyncElasticJob',
    handle: async ({ id }) => {
        const result = await ProductElasticService.sync(id)
        console.log(`Produto ${id} sincronizado no Elasticsearch: ${result}`)
    }
})
